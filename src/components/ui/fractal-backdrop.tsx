import { fractal, type FractalKind } from "@/lib/fractals";

// Where each copy of the fractal sits. Sizes are in vmin so the art keeps its
// proportions on phones; the far copy is smaller and fainter to read as depth.
const PLACEMENTS: Record<FractalKind, React.CSSProperties[]> = {
  tree: [
    { left: "-12vmin", bottom: "-2vmin", width: "78vmin", opacity: 0.16 },
    { right: "-10vmin", bottom: "-2vmin", width: "46vmin", opacity: 0.09, transform: "scaleX(-1)" },
  ],
  snowflake: [
    { right: "-22vmin", top: "-20vmin", width: "82vmin", opacity: 0.16 },
    { left: "-16vmin", bottom: "-14vmin", width: "50vmin", opacity: 0.09, transform: "rotate(30deg)" },
  ],
  pentagram: [
    { right: "-24vmin", top: "-22vmin", width: "86vmin", opacity: 0.15 },
    { left: "-18vmin", bottom: "-16vmin", width: "52vmin", opacity: 0.08, transform: "rotate(18deg)" },
  ],
};

// Fixed, decorative line art behind the page, drawn in the theme's accent.
export function FractalBackdrop({ kind }: { kind: FractalKind }) {
  const { viewBox, layers } = fractal(kind);
  const id = `fractal-${kind}`;
  return (
    <div aria-hidden="true" className="fractal-backdrop">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <symbol id={id} viewBox={viewBox}>
          {layers.map((layer, i) => (
            <path
              key={i}
              d={layer.d}
              strokeWidth={layer.strokeWidth}
              opacity={layer.opacity}
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </symbol>
      </svg>
      {PLACEMENTS[kind].map((style, i) => (
        <svg key={i} viewBox={viewBox} style={{ position: "absolute", ...style }}>
          <use href={`#${id}`} />
        </svg>
      ))}
    </div>
  );
}
