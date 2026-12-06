import { NextRequest, NextResponse } from "next/server";
import { getActiveCardByToken } from "@/server/cards";
import { parsePushTarget, removeSubscription, saveSubscription } from "@/server/push";

type Context = { params: Promise<{ token: string }> };

async function readJson(req: NextRequest): Promise<Record<string, unknown> | null> {
  try {
    const body = await req.json();
    return body && typeof body === "object" ? body : null;
  } catch {
    return null;
  }
}

// POST /api/cards/:token/subscribe  { subscription: PushSubscriptionJSON }
// Idempotent: browsers re-send their subscription on every visit.
export async function POST(req: NextRequest, { params }: Context) {
  const { token } = await params;
  const card = await getActiveCardByToken(token);
  if (!card) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "invalid_json" }, { status: 400 });

  const target = parsePushTarget(body.subscription);
  if (!target) return NextResponse.json({ error: "invalid_subscription" }, { status: 422 });

  try {
    await saveSubscription(card.id, target);
  } catch (err) {
    console.error(`[subscribe:POST] failed to save subscription card=${card.id}`, err);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
  return NextResponse.json({ ok: true }, { status: 201 });
}

// DELETE /api/cards/:token/subscribe  { endpoint: string }
export async function DELETE(req: NextRequest, { params }: Context) {
  const { token } = await params;
  const card = await getActiveCardByToken(token);
  if (!card) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const body = await readJson(req);
  if (!body) return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  if (typeof body.endpoint !== "string") {
    return NextResponse.json({ error: "invalid_endpoint" }, { status: 422 });
  }

  await removeSubscription(card.id, body.endpoint);
  return NextResponse.json({ ok: true });
}
