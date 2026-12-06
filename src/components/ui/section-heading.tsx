import type { ReactNode } from "react";

// A small caps label with a hairline either side.
export function SectionHeading({ children }: { children: ReactNode }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.4rem" }}>
      <div style={{ height: 1, flex: 1, background: "var(--line)" }} />
      <p
        style={{
          fontSize: ".63rem",
          letterSpacing: ".2em",
          textTransform: "uppercase",
          color: "var(--muted)",
          margin: 0,
          whiteSpace: "nowrap",
        }}
      >
        {children}
      </p>
      <div style={{ height: 1, flex: 1, background: "var(--line)" }} />
    </div>
  );
}
