import { paletteToCss, type Palette } from "@/themes";

// Applies a palette to the whole document by overriding the CSS variables
// that globals.css defines defaults for.
export function ThemeStyle({ palette }: { palette: Palette }) {
  return <style>{paletteToCss(palette)}</style>;
}
