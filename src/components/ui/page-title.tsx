import type { ReactNode } from "react";

export function PageTitle({ children }: { children: ReactNode }) {
  return (
    <h1
      style={{
        fontFamily: "var(--font-heading), Georgia, serif",
        fontSize: "clamp(1.9rem, 5.5vw, 2.7rem)",
        fontWeight: 700,
        fontStyle: "italic",
        lineHeight: 1.15,
        color: "var(--ink)",
        margin: "0 0 1.2rem",
        letterSpacing: "-.015em",
      }}
    >
      {children}
    </h1>
  );
}
