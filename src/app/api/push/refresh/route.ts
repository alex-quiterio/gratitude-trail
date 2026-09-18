import { NextRequest, NextResponse } from "next/server";
import { parsePushTarget, replaceEndpoint } from "@/server/push";

// POST /api/push/refresh  { oldEndpoint: string, subscription: PushSubscriptionJSON }
//
// Called by the service worker when the browser replaces its push
// subscription, so every card that followed the old endpoint keeps working.
// The old endpoint is an unguessable URL only that browser knew.
export async function POST(req: NextRequest) {
  let body: { oldEndpoint?: unknown; subscription?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const target = parsePushTarget(body?.subscription);
  if (typeof body?.oldEndpoint !== "string" || !target) {
    return NextResponse.json({ error: "invalid_subscription" }, { status: 422 });
  }

  try {
    const moved = await replaceEndpoint(body.oldEndpoint, target);
    console.log(`[push:refresh] moved ${moved} subscription(s) to a new endpoint`);
  } catch (err) {
    console.error("[push:refresh] failed", err);
    return NextResponse.json({ error: "internal" }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
