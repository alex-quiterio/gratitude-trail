"use client";

import { daysSince, formatDate, plural } from "@/lib/format";
import { useEntries } from "@/components/card/entries-context";

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div
        style={{
          fontFamily: "var(--font-heading), Georgia, serif",
          fontSize: "1.9rem",
          fontStyle: "italic",
          color: "var(--accent-strong)",
          lineHeight: 1,
        }}
      >
        {value}
      </div>
      <div
        style={{
          fontSize: ".62rem",
          letterSpacing: ".14em",
          textTransform: "uppercase",
          color: "var(--ink-soft)",
          marginTop: ".4rem",
        }}
      >
        {label}
      </div>
    </div>
  );
}

export function Journey() {
  const entries = useEntries();
  if (entries.length === 0) return null;

  const first = entries[0];
  const hands = entries.length;
  const days = daysSince(first.created_at);

  const since =
    days === 0
      ? "only today, and the ink is still wet"
      : `${days} ${plural(days, "day", "days")} ago, and the token has not rested since`;

  return (
    <section
      style={{
        marginTop: "3rem",
        padding: "1.6rem 1.4rem",
        background: "var(--accent-tint)",
        borderRadius: 14,
        textAlign: "center",
      }}
    >
      <p
        style={{
          fontSize: ".63rem",
          letterSpacing: ".2em",
          textTransform: "uppercase",
          color: "var(--accent-strong)",
          margin: "0 0 1.1rem",
          fontWeight: 600,
        }}
      >
        The Tale So Far
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "2.4rem",
          marginBottom: "1.1rem",
        }}
      >
        <Stat value={hands} label={plural(hands, "hand", "hands")} />
        <div style={{ width: 1, background: "color-mix(in srgb, var(--accent) 25%, transparent)" }} />
        <Stat value={days} label={plural(days, "day", "days")} />
      </div>

      <p
        style={{
          color: "var(--ink-soft)",
          fontSize: ".88rem",
          lineHeight: 1.7,
          margin: 0,
          fontStyle: "italic",
        }}
      >
        It all began with{" "}
        <span style={{ color: "var(--accent-strong)", fontWeight: 600 }}>{first.username}</span>{" "}
        on {formatDate(first.created_at)} — {since}.
      </p>
    </section>
  );
}
