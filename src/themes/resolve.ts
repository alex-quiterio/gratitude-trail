import type { FractalKind } from "@/lib/fractals";
import { civilDay, moonPhase, type MoonPhase } from "@/themes/calendar";
import { PAPER } from "@/themes/palettes";
import { SEASONAL_THEMES } from "@/themes/seasonal";
import type { Accent, Palette, SeasonalTheme } from "@/themes/types";

export type ActiveTheme = {
  seasonal: SeasonalTheme | null; // null on an ordinary day
  palette: Palette;
  ornament: string;
  spark: string;
  fractal: FractalKind;
  moon: MoonPhase;
};

// `?theme=everyday` previews the ordinary look on a themed day.
const EVERYDAY = "everyday";

// Themes switch at midnight in this zone (set THEME_TIMEZONE to change it).
export const themeTimeZone = () => process.env.THEME_TIMEZONE || "UTC";

export function seasonalThemeFor(now: Date, timeZone: string): SeasonalTheme | null {
  const { year, day } = civilDay(now, timeZone);
  // Look a year either side so ranges that straddle New Year still match.
  const years = [year - 1, year, year + 1];
  return (
    SEASONAL_THEMES.find((theme) =>
      years.some((y) => theme.days(y, timeZone).some(([start, end]) => day >= start && day <= end)),
    ) ?? null
  );
}

export function resolveTheme({
  now = new Date(),
  timeZone = themeTimeZone(),
  preview,
  accent,
}: {
  now?: Date;
  timeZone?: string;
  preview?: string; // a theme id (or "everyday"), to see a look on any day
  accent?: Accent; // everyday accent, used when no seasonal theme is active
} = {}): ActiveTheme {
  const seasonal =
    preview === EVERYDAY
      ? null
      : (SEASONAL_THEMES.find((theme) => theme.id === preview) ?? seasonalThemeFor(now, timeZone));
  return {
    seasonal,
    palette: seasonal?.palette ?? { ...PAPER, ...accent },
    ornament: seasonal?.ornament ?? "❧",
    spark: seasonal?.spark ?? "✦",
    fractal: seasonal?.fractal ?? "tree",
    moon: moonPhase(now),
  };
}
