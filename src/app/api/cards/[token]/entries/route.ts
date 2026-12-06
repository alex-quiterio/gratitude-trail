import { after, NextRequest, NextResponse } from "next/server";
import { getActiveCardByToken, getTimeline, addEntry } from "@/server/cards";
import { notifyCardSubscribers } from "@/server/push";

type Context = { params: Promise<{ token: string }> };

// GET /api/cards/:token/entries → the timeline for this card.
export async function GET(_req: NextRequest, { params }: Context) {
  const { token } = await params;

  const card = await getActiveCardByToken(token);
  if (!card) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const entries = await getTimeline(card.id);
  return NextResponse.json({ card: { title: card.title }, entries });
}

// POST /api/cards/:token/entries  { username, message? } → append a holder.
export async function POST(req: NextRequest, { params }: Context) {
  const { token } = await params;

  const card = await getActiveCardByToken(token);
  if (!card) return NextResponse.json({ error: "not_found" }, { status: 404 });

  let body: { username?: unknown; message?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const username = typeof body.username === "string" ? body.username.trim() : "";
  const message = typeof body.message === "string" ? body.message : null;

  if (username.length < 1 || username.length > 40) {
    return NextResponse.json({ error: "invalid_username" }, { status: 422 });
  }

  let entry;
  try {
    entry = await addEntry(card.id, username, message);
    console.log(`[entries:POST] entry created id=${entry.id} card=${card.id}`);
  } catch (err) {
    console.error(`[entries:POST] addEntry failed card=${card.id}`, err);
    return NextResponse.json({ error: "invalid_message" }, { status: 422 });
  }

  // Notify the card's followers once the response is on its way. `after`
  // keeps a serverless function alive until the fan-out finishes; a bare
  // un-awaited promise can be frozen mid-send when the response returns.
  after(() =>
    notifyCardSubscribers(card.id, {
      title: card.title ?? "Gratitude Token",
      body: `${username} just passed it forward ✦`,
      token,
    }),
  );

  return NextResponse.json({ entry }, { status: 201 });
}
