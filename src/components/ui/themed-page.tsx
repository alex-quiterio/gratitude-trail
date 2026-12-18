import type { ReactNode } from "react";
import type { ActiveTheme } from "@/themes";
import { FractalBackdrop } from "@/components/ui/fractal-backdrop";
import { SiteFooter } from "@/components/ui/site-footer";
import { ThemeStyle } from "@/components/ui/theme-style";

// The frame every page renders inside: palette, backdrop, centred column.
export function ThemedPage({
  theme,
  maxWidth,
  children,
}: {
  theme: ActiveTheme;
  maxWidth: number;
  children: ReactNode;
}) {
  return (
    <>
      <ThemeStyle palette={theme.palette} />
      <FractalBackdrop kind={theme.fractal} />
      <main
        className="page-enter"
        style={{ maxWidth, margin: "0 auto", padding: "3.5rem 1.25rem 6rem" }}
      >
        {children}
        <SiteFooter />
      </main>
    </>
  );
}
