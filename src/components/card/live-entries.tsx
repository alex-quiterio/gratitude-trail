"use client";

import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/ui/section-heading";
import { formatDate, roman } from "@/lib/format";
import { useEntries } from "@/components/card/entries-context";

const HIGHLIGHT_MS = 4000;

export function LiveEntries() {
  const entries = useEntries();
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const knownIds = useRef(new Set(entries.map((e) => e.id)));

  // Entries that arrive while the page is open glow for a few seconds.
  useEffect(() => {
    const fresh = entries.filter((e) => !knownIds.current.has(e.id));
    if (fresh.length === 0) return;

    fresh.forEach((e) => knownIds.current.add(e.id));
    setNewIds((prev) => new Set([...prev, ...fresh.map((e) => e.id)]));

    const t = setTimeout(() => {
      setNewIds((prev) => {
        const next = new Set(prev);
        fresh.forEach((e) => next.delete(e.id));
        return next;
      });
    }, HIGHLIGHT_MS);
    return () => clearTimeout(t);
  }, [entries]);

  if (entries.length === 0) return null;

  return (
    <section style={{ marginTop: "3.5rem" }}>
      <SectionHeading>The tale, as it was told</SectionHeading>

      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: ".6rem" }}>
        {entries.map((e, index) => {
          const isNew = newIds.has(e.id);
          return (
            <li
              key={e.id}
              className="timeline-entry"
              style={{
                padding: ".9rem 1.1rem .9rem 1.3rem",
                borderLeft: `3px solid ${
                  isNew ? "var(--accent)" : "color-mix(in srgb, var(--accent) 38%, transparent)"
                }`,
                background: isNew ? "var(--accent-tint)" : "var(--surface)",
                borderRadius: "0 12px 12px 0",
                boxShadow: "0 1px 4px rgba(45, 35, 24, .05)",
                transition: "background 1s ease, border-color 1s ease",
              }}
            >
              <strong
                style={{
                  fontFamily: "var(--font-heading), Georgia, serif",
                  fontSize: "1.05rem",
                  color: "var(--ink)",
                  fontStyle: "italic",
                  display: "block",
                }}
              >
                {e.username}
              </strong>
              {e.message && (
                <p
                  style={{
                    color: "var(--ink-soft)",
                    margin: ".3rem 0 0",
                    lineHeight: 1.65,
                    fontSize: ".9rem",
                    fontStyle: "italic",
                  }}
                >
                  &ldquo;{e.message}&rdquo;
                </p>
              )}
              <time
                style={{
                  display: "block",
                  fontSize: ".68rem",
                  color: "var(--muted)",
                  marginTop: ".4rem",
                  letterSpacing: ".1em",
                  textTransform: "uppercase",
                }}
                dateTime={e.created_at}
              >
                Chapter {roman(index + 1)} · {formatDate(e.created_at)}
              </time>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
