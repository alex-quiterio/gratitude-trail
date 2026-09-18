export function Eyebrow({ spark = "✦" }: { spark?: string }) {
  return (
    <p
      style={{
        fontSize: ".67rem",
        letterSpacing: ".22em",
        textTransform: "uppercase",
        color: "var(--accent)",
        margin: "0 0 .9rem",
        fontWeight: 600,
      }}
    >
      {spark} Gratitude Token {spark}
    </p>
  );
}
