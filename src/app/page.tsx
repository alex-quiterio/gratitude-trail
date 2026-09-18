import { SignedCards } from "@/components/home/signed-cards";
import { PageHeader } from "@/components/ui/page-header";
import { ThemedPage } from "@/components/ui/themed-page";
import { randomQuote } from "@/lib/quotes";
import { firstParam, type SearchParams } from "@/lib/search-params";
import { resolveTheme } from "@/themes";

export default async function Home({ searchParams }: { searchParams: SearchParams }) {
  // Reading the query also keeps this page per-request, so the theme follows
  // the calendar and the quote changes on every visit.
  const theme = resolveTheme({ preview: await firstParam(searchParams, "theme") });
  const quote = randomQuote();

  return (
    <ThemedPage theme={theme} maxWidth={520}>
      <div style={{ textAlign: "center", paddingTop: "1.5rem" }}>
        <PageHeader theme={theme} title="The Tale of the Wandering Token" />

        <p style={{ color: "var(--ink-soft)", fontSize: "1rem", lineHeight: 1.8, margin: "0 0 2rem" }}>
          Once, not so very long ago, someone felt thankful and had nowhere to
          put it. So they pressed the feeling into a small card and gave it
          away. The card has been wandering ever since — hand to hand, pocket
          to pocket — and everyone who holds it leaves a name behind before
          letting it go. If one has found its way to you, scan it. The story
          is waiting for your line.
        </p>

        <blockquote
          style={{
            margin: "0 auto",
            padding: "1.2rem 1.5rem",
            background: "var(--accent-tint)",
            borderLeft: "3px solid var(--accent)",
            borderRadius: "0 12px 12px 0",
            textAlign: "left",
            maxWidth: 420,
          }}
        >
          <p
            style={{
              fontFamily: "var(--font-heading), Georgia, serif",
              fontSize: "1.05rem",
              fontStyle: "italic",
              color: "var(--ink)",
              lineHeight: 1.65,
              margin: "0 0 .5rem",
            }}
          >
            &ldquo;{quote.text}&rdquo;
          </p>
          <cite
            style={{
              fontSize: ".72rem",
              letterSpacing: ".12em",
              textTransform: "uppercase",
              color: "var(--accent-strong)",
              fontStyle: "normal",
              fontWeight: 600,
            }}
          >
            — {quote.author}
          </cite>
        </blockquote>

        <SignedCards />
      </div>
    </ThemedPage>
  );
}
