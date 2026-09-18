"use client";

import { plural } from "@/lib/format";
import { useEntries } from "@/components/card/entries-context";

// The opening of the tale, told a little differently for the very first holder.
export function Prologue() {
  const count = useEntries().length;

  return (
    <p
      style={{
        color: "var(--ink-soft)",
        fontSize: ".95rem",
        lineHeight: 1.8,
        margin: "0 auto",
        maxWidth: 440,
      }}
    >
      Once upon a time, a small token set out into the world carrying nothing
      but a thank-you.{" "}
      {count === 0 ? (
        <>
          No one has held it yet. Every tale needs a first line — and this one
          has been waiting for you to write it.
        </>
      ) : (
        <>
          Since then it has passed through the hands of{" "}
          <span
            style={{
              color: "var(--accent-strong)",
              fontWeight: 600,
              background: "var(--accent-tint)",
              padding: ".1em .45em",
              borderRadius: 20,
              fontSize: ".9rem",
              whiteSpace: "nowrap",
            }}
          >
            {count} {plural(count, "soul", "souls")}
          </span>
          , and each one left a name behind before sending it on. Now the tale
          has found its way to you — and the next line is yours.
        </>
      )}
    </p>
  );
}
