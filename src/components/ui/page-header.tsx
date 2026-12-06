import type { ReactNode } from "react";
import type { ActiveTheme } from "@/themes";
import { Eyebrow } from "@/components/ui/eyebrow";
import { LogoMark } from "@/components/ui/logo-mark";
import { OrnamentDivider } from "@/components/ui/ornament-divider";
import { PageTitle } from "@/components/ui/page-title";
import { SeasonalNote } from "@/components/ui/seasonal-note";

// The header both pages share: logo, eyebrow, title, ornament, and the day's note.
export function PageHeader({ theme, title }: { theme: ActiveTheme; title: ReactNode }) {
  return (
    <>
      <LogoMark />
      <Eyebrow spark={theme.spark} />
      <PageTitle>{title}</PageTitle>
      <OrnamentDivider ornament={theme.ornament} />
      <SeasonalNote theme={theme} />
    </>
  );
}
