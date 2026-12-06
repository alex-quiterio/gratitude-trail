const line = (direction: "right" | "left") => ({
  height: 1,
  flex: 1,
  background: `linear-gradient(to ${direction}, transparent, color-mix(in srgb, var(--accent) 50%, transparent))`,
});

export function OrnamentDivider({ ornament = "❧" }: { ornament?: string }) {
  return (
    <div
      aria-hidden="true"
      style={{
        display: "flex",
        alignItems: "center",
        gap: ".8rem",
        justifyContent: "center",
        margin: "0 auto 1.3rem",
        maxWidth: 200,
      }}
    >
      <div style={line("right")} />
      <span style={{ color: "var(--accent)", fontSize: "1.1rem", lineHeight: 1 }}>{ornament}</span>
      <div style={line("left")} />
    </div>
  );
}
