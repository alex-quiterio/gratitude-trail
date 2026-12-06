import type { FractalKind } from "@/lib/fractals";
import type { DayRange } from "@/themes/calendar";

// Every colour the UI uses. Each key becomes a CSS custom property
// (`accentStrong` → `--accent-strong`), see `paletteToCss`.
export type Palette = {
  scheme: "light" | "dark";
  bg: string;
  glowA: string; // top-right background glow
  glowB: string; // bottom-left background glow
  surface: string; // cards, form, timeline entries
  ink: string; // headings and input text
  inkSoft: string; // body copy
  muted: string; // labels, dates
  faint: string; // input underlines
  line: string; // hairlines and card borders
  accent: string;
  accentStrong: string; // accent that stays readable as text on `accentTint`
  accentTint: string; // soft accent wash for highlights
  onAccent: string; // text on the accent button
  danger: string;
};

export type Accent = Pick<Palette, "accent" | "accentStrong" | "accentTint">;

export type SeasonalTheme = {
  id: string;
  name: string;
  blessing: string; // one line shown under the page header
  ornament: string; // glyph in the header divider
  spark: string; // glyph either side of the "Gratitude Token" eyebrow
  fractal: FractalKind; // line art behind the page
  palette: Palette;
  // The civil days this theme is active for in a given year.
  days: (year: number, timeZone: string) => DayRange[];
};
