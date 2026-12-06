import { notFound } from "next/navigation";
import { EntriesProvider } from "@/components/card/entries-context";
import { Journey } from "@/components/card/journey";
import { LiveEntries } from "@/components/card/live-entries";
import { Prologue } from "@/components/card/prologue";
import { SignForm } from "@/components/card/sign-form";
import { PageHeader } from "@/components/ui/page-header";
import { ThemedPage } from "@/components/ui/themed-page";
import { firstParam, type SearchParams } from "@/lib/search-params";
import { getActiveCardByToken, getTimeline } from "@/server/cards";
import { EVERYDAY_ACCENTS, resolveTheme } from "@/themes";

export default async function CardPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: SearchParams;
}) {
  const { token } = await params;
  const card = await getActiveCardByToken(token);
  if (!card) notFound();

  const entries = await getTimeline(card.id);

  // On an ordinary day every visit draws a different accent; on a themed day
  // the theme's own palette takes over.
  const theme = resolveTheme({
    preview: await firstParam(searchParams, "theme"),
    accent: EVERYDAY_ACCENTS[Math.floor(Math.random() * EVERYDAY_ACCENTS.length)],
  });

  return (
    <EntriesProvider token={card.qr_token} initialEntries={entries}>
      <ThemedPage theme={theme} maxWidth={580}>
        <header style={{ textAlign: "center", marginBottom: "2.75rem" }}>
          <PageHeader theme={theme} title={card.title ?? "A Moment Worth Carrying"} />

          <Prologue />
        </header>

        <SignForm token={card.qr_token} />
        <Journey />
        <LiveEntries />
      </ThemedPage>
    </EntriesProvider>
  );
}
