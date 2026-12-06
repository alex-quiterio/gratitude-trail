import { sendNotification, setVapidDetails } from "web-push";
import { sql } from "@/server/db";

const TTL_SECONDS = 24 * 60 * 60; // how long a push relay holds a message for an offline device
const SEND_TIMEOUT_MS = 10_000;
const RETRY_DELAYS_MS = [400, 1500]; // waits before the 2nd and 3rd attempt

export type PushKeys = { p256dh: string; auth: string };
export type PushTarget = { endpoint: string; keys: PushKeys };

export type PushPayload = { title: string; body: string; token: string };

export type FanoutResult = { sent: number; failed: number; pruned: number };

// Configured on first use, not at import, so a missing key is reported when a
// push is attempted and the app still builds and boots without the keys.
let vapidReady: boolean | undefined;

function ensureVapid(): boolean {
  if (vapidReady !== undefined) return vapidReady;
  const subject = process.env.VAPID_SUBJECT;
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!subject || !publicKey || !privateKey) {
    console.error("[push] VAPID env vars missing — push notifications are off", {
      VAPID_SUBJECT: !!subject,
      NEXT_PUBLIC_VAPID_PUBLIC_KEY: !!publicKey,
      VAPID_PRIVATE_KEY: !!privateKey,
    });
    return (vapidReady = false);
  }
  try {
    setVapidDetails(subject, publicKey, privateKey);
    return (vapidReady = true);
  } catch (err) {
    console.error("[push] VAPID details rejected — push notifications are off", err);
    return (vapidReady = false);
  }
}

// Narrow untrusted JSON to a usable subscription, or null.
export function parsePushTarget(value: unknown): PushTarget | null {
  if (!value || typeof value !== "object") return null;
  const { endpoint, keys } = value as { endpoint?: unknown; keys?: Partial<PushKeys> | null };
  if (typeof endpoint !== "string" || !/^https:\/\//.test(endpoint)) return null;
  if (!keys || typeof keys.p256dh !== "string" || typeof keys.auth !== "string") return null;
  if (!keys.p256dh || !keys.auth) return null;
  return { endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } };
}

// Subscribe a browser to a card. A browser has one endpoint for the whole
// site, so the same endpoint appears once per card it follows.
export async function saveSubscription(cardId: string, target: PushTarget): Promise<void> {
  const { endpoint, keys } = target;

  const refreshed = await sql`
    update push_subscriptions
    set p256dh = ${keys.p256dh}, auth = ${keys.auth}, updated_at = now()
    where card_id = ${cardId} and endpoint = ${endpoint}
    returning id
  `;
  if (refreshed.length > 0) return;

  const inserted = await sql`
    insert into push_subscriptions (card_id, endpoint, p256dh, auth)
    values (${cardId}, ${endpoint}, ${keys.p256dh}, ${keys.auth})
    on conflict do nothing
    returning id
  `;
  if (inserted.length > 0) return;

  // Nothing inserted. Either a concurrent request saved the same row, or the
  // database predates migration 0004 and still allows an endpoint only once.
  // In that case keep the old behaviour: move the subscription to this card.
  const exists = await sql`
    select 1 from push_subscriptions where card_id = ${cardId} and endpoint = ${endpoint}
  `;
  if (exists.length > 0) return;
  console.warn("[push] endpoint is unique per table — run migration 0004 to follow several cards");
  await sql`
    update push_subscriptions
    set card_id = ${cardId}, p256dh = ${keys.p256dh}, auth = ${keys.auth}, updated_at = now()
    where endpoint = ${endpoint}
  `;
}

export async function removeSubscription(cardId: string, endpoint: string): Promise<void> {
  await sql`delete from push_subscriptions where card_id = ${cardId} and endpoint = ${endpoint}`;
}

// The browser replaced its subscription (`pushsubscriptionchange`): point every
// card that followed the old endpoint at the new one.
export async function replaceEndpoint(oldEndpoint: string, target: PushTarget): Promise<number> {
  const { endpoint, keys } = target;
  const moved = await sql`
    update push_subscriptions as old
    set endpoint = ${endpoint}, p256dh = ${keys.p256dh}, auth = ${keys.auth}, updated_at = now()
    where old.endpoint = ${oldEndpoint}
      and not exists (
        select 1 from push_subscriptions as fresh
        where fresh.card_id = old.card_id and fresh.endpoint = ${endpoint}
      )
    returning old.id
  `;
  await sql`delete from push_subscriptions where endpoint = ${oldEndpoint}`;
  return moved.length;
}

const statusOf = (err: unknown) => (err as { statusCode?: number }).statusCode;

// Gone for good: the browser unsubscribed or the subscription expired.
const isDead = (status?: number) => status === 404 || status === 410;

// Worth another try: no response at all, rate limited, or the relay is down.
const isTransient = (status?: number) => status === undefined || status === 429 || status >= 500;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type SendOutcome = "sent" | "dead" | "failed";

async function sendWithRetry(target: PushTarget, body: string, topic: string): Promise<SendOutcome> {
  for (let attempt = 0; ; attempt++) {
    try {
      await sendNotification(target, body, {
        TTL: TTL_SECONDS,
        urgency: "high", // a person is waiting on this: wake a dozing phone
        topic, // a newer message for the same card replaces one still queued
        timeout: SEND_TIMEOUT_MS,
      });
      return "sent";
    } catch (err) {
      const status = statusOf(err);
      if (isDead(status)) return "dead";
      const delay = RETRY_DELAYS_MS[attempt];
      if (!isTransient(status) || delay === undefined) {
        console.error(
          `[push] send failed endpoint=${target.endpoint.slice(0, 48)}… status=${status ?? "none"} attempts=${attempt + 1}`,
          err,
        );
        return "failed";
      }
      await sleep(delay);
    }
  }
}

// Push topics are limited to 32 URL-safe base64 characters.
const topicFor = (token: string) => token.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 32) || "card";

// Notify every browser following a card. Never throws: delivery problems are
// logged and counted, and subscriptions the relay reports as gone are removed.
export async function notifyCardSubscribers(
  cardId: string,
  payload: PushPayload,
): Promise<FanoutResult> {
  const result: FanoutResult = { sent: 0, failed: 0, pruned: 0 };
  try {
    if (!ensureVapid()) return result;

    const rows = await sql<{ endpoint: string; p256dh: string; auth: string }[]>`
      select endpoint, p256dh, auth
      from push_subscriptions
      where card_id = ${cardId}
    `;
    if (rows.length === 0) return result;

    const body = JSON.stringify(payload);
    const topic = topicFor(payload.token);
    const dead: string[] = [];

    await Promise.all(
      rows.map(async (row) => {
        const outcome = await sendWithRetry(
          { endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } },
          body,
          topic,
        );
        if (outcome === "sent") result.sent++;
        else if (outcome === "dead") dead.push(row.endpoint);
        else result.failed++;
      }),
    );

    if (dead.length > 0) {
      // A dead endpoint is dead for every card that follows it.
      await sql`delete from push_subscriptions where endpoint = any(${dead})`;
      result.pruned = dead.length;
    }
  } catch (err) {
    console.error(`[push] fan-out failed card=${cardId}`, err);
  }
  console.log(
    `[push] card=${cardId} sent=${result.sent} failed=${result.failed} pruned=${result.pruned}`,
  );
  return result;
}
