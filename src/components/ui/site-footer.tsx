// Credits the essay this project grew out of.
export function SiteFooter() {
  return (
    <footer
      style={{
        marginTop: "4rem",
        textAlign: "center",
        fontSize: ".8rem",
        lineHeight: 1.7,
        color: "var(--ink-soft)",
      }}
    >
      Born from{" "}
      <a
        href="https://substack.com/@arielquixote/p-205087174"
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: "var(--accent-strong)", textDecoration: "underline", textUnderlineOffset: 3 }}
      >
        &ldquo;How to seed a gesture&rdquo;
      </a>{" "}
      by ariel quixote.
    </footer>
  );
}
