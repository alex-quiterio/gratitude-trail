"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/ui/section-heading";
import { plural } from "@/lib/format";
import { signedTokens } from "@/lib/signed-cards";

type CardSummary = {
  token: string;
  title: string;
  entryCount: number;
};

async function summarize(token: string): Promise<CardSummary | null> {
  try {
    const res = await fetch(`/api/cards/${token}/entries`);
    if (!res.ok) return null;
    const data = await res.json();
    return {
      token,
      title: data.card.title ?? "A Moment Worth Carrying",
      entryCount: data.entries.length,
    };
  } catch {
    return null;
  }
}

// The cards this browser has signed, with how far each has travelled since.
export function SignedCards() {
  const [cards, setCards] = useState<CardSummary[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(signedTokens().map(summarize)).then((results) => {
      if (!cancelled) setCards(results.filter((card) => card !== null));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (cards.length === 0) return null;

  return (
    <section style={{ textAlign: "left", maxWidth: 420, margin: "3rem auto 0" }}>
      <SectionHeading>Tales you are part of</SectionHeading>

      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: ".5rem" }}>
        {cards.map((card) => (
          <li key={card.token}>
            <a
              href={`/c/${card.token}`}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: ".75rem 1rem .75rem 1.2rem",
                borderLeft: "3px solid color-mix(in srgb, var(--accent) 38%, transparent)",
                background: "var(--surface)",
                borderRadius: "0 12px 12px 0",
                boxShadow: "0 1px 4px rgba(45, 35, 24, .05)",
                textDecoration: "none",
                color: "inherit",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-heading), Georgia, serif",
                  fontSize: "1rem",
                  fontStyle: "italic",
                  color: "var(--ink)",
                }}
              >
                {card.title}
              </span>
              <span
                style={{
                  fontSize: ".72rem",
                  color: "var(--muted)",
                  letterSpacing: ".08em",
                  whiteSpace: "nowrap",
                  marginLeft: "1rem",
                }}
              >
                {card.entryCount} {plural(card.entryCount, "soul", "souls")}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
