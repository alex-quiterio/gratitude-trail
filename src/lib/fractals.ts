// Fractal line art for the page backdrop, generated as SVG path data.
// Each fractal is a few layers so the fine detail can be drawn thinner and
// fainter than the trunk, which is what gives the backdrop its depth.

export type FractalKind = "tree" | "snowflake" | "pentagram";

export type Fractal = {
  viewBox: string;
  layers: { d: string; strokeWidth: number; opacity: number }[];
};

type Point = readonly [x: number, y: number];

const rad = (deg: number) => (deg * Math.PI) / 180;
const n = (value: number) => Math.round(value * 10) / 10;
const polar = ([x, y]: Point, angle: number, length: number): Point => [
  x + Math.cos(rad(angle)) * length,
  y + Math.sin(rad(angle)) * length,
];
const segment = (a: Point, b: Point) => `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`;
const polygon = (points: Point[]) =>
  `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}Z`;

// A lopsided binary tree: every branch forks into a longer and a shorter limb.
function tree(): Fractal {
  const DEPTH = 10;
  const bands = ["", "", ""]; // trunk and boughs, branches, twigs
  const grow = (from: Point, angle: number, length: number, depth: number) => {
    const to = polar(from, angle, length);
    bands[depth < 4 ? 0 : depth < 7 ? 1 : 2] += segment(from, to);
    if (depth === DEPTH) return;
    grow(to, angle - 24, length * 0.76, depth + 1);
    grow(to, angle + 31, length * 0.69, depth + 1);
  };
  grow([300, 600], -90, 140, 0);
  return {
    viewBox: "0 0 620 600",
    layers: [
      { d: bands[0], strokeWidth: 2.2, opacity: 1 },
      { d: bands[1], strokeWidth: 1.1, opacity: 0.8 },
      { d: bands[2], strokeWidth: 0.6, opacity: 0.55 },
    ],
  };
}

// Koch snowflakes, one inside the other.
function snowflake(): Fractal {
  const koch = (a: Point, b: Point, depth: number): Point[] => {
    if (depth === 0) return [a];
    const third: Point = [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3];
    const twoThirds: Point = [a[0] + ((b[0] - a[0]) * 2) / 3, a[1] + ((b[1] - a[1]) * 2) / 3];
    const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    const peak = polar(third, angle - 60, Math.hypot(b[0] - a[0], b[1] - a[1]) / 3);
    const next = depth - 1;
    return [
      ...koch(a, third, next),
      ...koch(third, peak, next),
      ...koch(peak, twoThirds, next),
      ...koch(twoThirds, b, next),
    ];
  };
  const flake = (radius: number, depth: number, turn: number) => {
    const corners = [0, 1, 2].map((i) => polar([300, 300], turn - 90 + i * 120, radius));
    return polygon(corners.flatMap((corner, i) => koch(corner, corners[(i + 1) % 3], depth)));
  };
  return {
    viewBox: "0 0 600 600",
    layers: [
      { d: flake(290, 4, 0), strokeWidth: 1.4, opacity: 1 },
      { d: flake(165, 4, 60), strokeWidth: 1, opacity: 0.75 },
      { d: flake(92, 3, 0), strokeWidth: 0.7, opacity: 0.55 },
    ],
  };
}

// A pentagram whose inner pentagon holds another pentagram, and so on down.
function pentagram(): Fractal {
  const INNER = Math.cos(rad(72)) / Math.cos(rad(36)); // inner pentagon / outer radius
  const center: Point = [300, 300];
  const star = (radius: number, turn: number) => {
    const tips = [0, 1, 2, 3, 4].map((i) => polar(center, turn - 90 + i * 72, radius));
    return polygon([0, 2, 4, 1, 3].map((i) => tips[i]));
  };
  const ring = (radius: number) =>
    `M${n(300 - radius)} 300a${n(radius)} ${n(radius)} 0 1 0 ${n(radius * 2)} 0a${n(radius)} ${n(radius)} 0 1 0 ${n(-radius * 2)} 0Z`;
  const layers: Fractal["layers"] = [];
  let radius = 285;
  for (let level = 0; level < 5; level++) {
    layers.push({
      d: star(radius, level * 180) + ring(radius),
      strokeWidth: Math.max(0.5, 1.5 - level * 0.28),
      opacity: 1 - level * 0.12,
    });
    radius *= INNER;
  }
  return { viewBox: "0 0 600 600", layers };
}

const BUILDERS: Record<FractalKind, () => Fractal> = { tree, snowflake, pentagram };
const cache = new Map<FractalKind, Fractal>();

export function fractal(kind: FractalKind): Fractal {
  let built = cache.get(kind);
  if (!built) cache.set(kind, (built = BUILDERS[kind]()));
  return built;
}
