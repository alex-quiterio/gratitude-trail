import type { Accent, Palette } from "@/themes/types";

// The everyday look: warm paper and ink.
export const PAPER: Palette = {
  scheme: "light",
  bg: "#fdf8ef",
  glowA: "#f5e2c4",
  glowB: "#ede5d8",
  surface: "#fffcf7",
  ink: "#2d2318",
  inkSoft: "#7a6555",
  muted: "#b09880",
  faint: "#d9cfc1",
  line: "#e8ddd0",
  accent: "#c4864a",
  accentStrong: "#a3702d",
  accentTint: "#fff4e8",
  onAccent: "#ffffff",
  danger: "#b4452f",
};

// The base for night-sky themes: candlelight on deep violet.
export const NIGHT: Palette = {
  scheme: "dark",
  bg: "#14101f",
  glowA: "#2a1d47",
  glowB: "#1b2340",
  surface: "#1e1830",
  ink: "#f1e9dc",
  inkSoft: "#c3b8cf",
  muted: "#8d83a3",
  faint: "#4a4163",
  line: "#332b4a",
  accent: "#e3bf6a",
  accentStrong: "#f3d892",
  accentTint: "#2a2647",
  onAccent: "#1a1326",
  danger: "#ff9a85",
};

export const paper = (overrides: Partial<Palette>): Palette => ({ ...PAPER, ...overrides });
export const night = (overrides: Partial<Palette>): Palette => ({ ...NIGHT, ...overrides });

// On ordinary days each card visit draws one of these at random.
export const EVERYDAY_ACCENTS: readonly Accent[] = [
  { accent: "#c4864a", accentStrong: "#a3702d", accentTint: "#fff4e8" }, // amber
  { accent: "#c4625a", accentStrong: "#a34840", accentTint: "#fff1f0" }, // terracotta
  { accent: "#7a9e7e", accentStrong: "#5a7e5e", accentTint: "#f0f7f0" }, // sage
  { accent: "#c49e4a", accentStrong: "#a37e2d", accentTint: "#fff8e8" }, // golden honey
  { accent: "#9e7aaa", accentStrong: "#7e5a8e", accentTint: "#f7f0fa" }, // soft mauve
  { accent: "#5a96a0", accentStrong: "#3a7680", accentTint: "#eef6f7" }, // calm teal
  { accent: "#b07a7a", accentStrong: "#8e5858", accentTint: "#fdf0f0" }, // dusty rose
];

const cssName = (key: string) => `--${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

// `:root` declarations for a palette, e.g. `--accent-strong:#a3702d;`.
export function paletteToCss(palette: Palette): string {
  const { scheme, ...colors } = palette;
  const vars = Object.entries(colors).map(([key, value]) => `${cssName(key)}:${value};`);
  return `:root{color-scheme:${scheme};${vars.join("")}}`;
}
