// The token: a ring, a crescent moon, and the trail that winds up to it.
// Drawn in the current text colour so it follows the theme. The same shapes
// are in public/icon.svg — keep the two in step.
const MOON = "M286 118A84 84 0 1 0 338 262A68 68 0 1 1 286 118Z";
const TRAIL = "M150 408C232 398 316 374 300 338C290 316 256 314 258 290C266 304 292 308 322 328C354 350 346 378 328 390C298 408 230 416 150 408Z";
const SPARKS =
  "M352 124Q357.72 144.28 378 150Q357.72 155.72 352 176Q346.28 155.72 326 150Q346.28 144.28 352 124ZM176 183Q178.86 193.14 189 196Q178.86 198.86 176 209Q173.14 198.86 163 196Q173.14 193.14 176 183ZM372 226Q374.2 233.8 382 236Q374.2 238.2 372 246Q369.8 238.2 362 236Q369.8 233.8 372 226Z";

export function LogoMark({ size = 56 }: { size?: number }) {
  return (
    <svg
      viewBox="40 40 432 432"
      width={size}
      height={size}
      role="img"
      aria-label="Gratitude Token"
      fill="currentColor"
      style={{ display: "block", margin: "0 auto 1rem", color: "var(--accent)" }}
    >
      <circle cx="256" cy="256" r="196" fill="none" stroke="currentColor" strokeWidth="10" />
      <circle
        cx="256"
        cy="256"
        r="176"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeDasharray="1 11"
        strokeLinecap="round"
      />
      <path d={MOON} />
      <path d={TRAIL} />
      <path d={SPARKS} />
    </svg>
  );
}
