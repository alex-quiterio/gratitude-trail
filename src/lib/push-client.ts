// Browser side of web push: register the service worker, subscribe, and keep
// the server's copy of the subscription in step with the browser's.

const FLAG_PREFIX = "gt_push_";
const SW_READY_TIMEOUT_MS = 10_000;

export type PushSupport = "supported" | "needs-install" | "unsupported";

export function pushSupport(): PushSupport {
  if ("serviceWorker" in navigator && "PushManager" in window && "Notification" in window) {
    return "supported";
  }
  // iOS only exposes push to a site that was added to the Home Screen.
  const ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  return ios ? "needs-install" : "unsupported";
}

export const wantsPush = (token: string) => localStorage.getItem(FLAG_PREFIX + token) !== null;

function vapidKey(): Uint8Array<ArrayBuffer> {
  const base64Url = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  if (!base64Url) throw new Error("NEXT_PUBLIC_VAPID_PUBLIC_KEY is not set");
  const padding = "=".repeat((4 - (base64Url.length % 4)) % 4);
  const raw = atob((base64Url + padding).replace(/-/g, "+").replace(/_/g, "/"));
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

function sameKey(a: ArrayBuffer | null, b: Uint8Array): boolean {
  if (!a || a.byteLength !== b.byteLength) return false;
  const bytes = new Uint8Array(a);
  return bytes.every((byte, i) => byte === b[i]);
}

// `serviceWorker.ready` never settles if registration failed, so register
// here too (it is idempotent) and give up after a while.
async function registration(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register("/sw.js");
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("service worker not ready")), SW_READY_TIMEOUT_MS),
    ),
  ]);
}

// The browser's push subscription for the current VAPID key, creating one if
// needed. A subscription made with an older key can never be delivered to, so
// it is replaced.
async function currentSubscription(): Promise<PushSubscription> {
  const reg = await registration();
  const key = vapidKey();
  const existing = await reg.pushManager.getSubscription();
  if (existing) {
    if (sameKey(existing.options.applicationServerKey, key)) return existing;
    await existing.unsubscribe();
  }
  return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}

async function save(token: string, subscription: PushSubscription): Promise<boolean> {
  const res = await fetch(`/api/cards/${token}/subscribe`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ subscription: subscription.toJSON() }),
  });
  return res.ok;
}

// Subscribe this browser to a card. Permission must already be granted.
export async function subscribeToCard(token: string): Promise<boolean> {
  const ok = await save(token, await currentSubscription());
  if (ok) localStorage.setItem(FLAG_PREFIX + token, "1");
  return ok;
}

// Called on every visit to a card the browser subscribed to. Browsers rotate
// push endpoints and drop subscriptions without telling the page, so re-send
// whatever the browser holds now. Returns whether the card is still subscribed.
export async function refreshCardSubscription(token: string): Promise<boolean> {
  if (!wantsPush(token) || pushSupport() !== "supported") return false;
  if (Notification.permission !== "granted") {
    localStorage.removeItem(FLAG_PREFIX + token);
    return false;
  }
  try {
    // A failed save keeps the flag: the next visit tries again.
    await save(token, await currentSubscription());
    return true;
  } catch {
    return true;
  }
}
