import type { ActiveTheme } from "@/themes";

// Tonight's moon, and on a themed day the name of the day and its blessing.
export function SeasonalNote({ theme }: { theme: ActiveTheme }) {
  const { seasonal, moon } = theme;
  return (
    <div style={{ margin: "0 auto 1.4rem", maxWidth: 640 }}>
      {seasonal && (
        <>
          <p
            style={{
              fontSize: ".7rem",
              letterSpacing: ".2em",
              textTransform: "uppercase",
              color: "var(--accent-strong)",
              fontWeight: 600,
              margin: "0 0 .45rem",
            }}
          >
            {seasonal.name}
          </p>
          <p
            style={{
              fontFamily: "var(--font-heading), Georgia, serif",
              fontStyle: "italic",
              fontSize: "1.02rem",
              lineHeight: 1.6,
              color: "var(--ink)",
              margin: "0 0 .6rem",
            }}
          >
            {seasonal.blessing}
          </p>
        </>
      )}
      <p
        style={{
          fontSize: ".66rem",
          letterSpacing: ".16em",
          textTransform: "uppercase",
          color: "var(--muted)",
          margin: 0,
        }}
      >
        <span aria-hidden="true">{moon.glyph}</span> {moon.name}
      </p>
    </div>
  );
}
