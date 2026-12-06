// Calendar and sky math for the seasonal themes. Everything here is pure:
// no clock, no environment, so it can be tested with fixed dates.
//
// A `Day` is a civil-day ordinal (days since 1970-01-01), which makes ranges
// that cross a year boundary (Dec 31 → Jan 1) plain integer comparisons.

export type Day = number;
export type DayRange = readonly [start: Day, end: Day];

const MS_PER_DAY = 86_400_000;
const rad = (deg: number) => (deg * Math.PI) / 180;

export function dayOf(year: number, month: number, day: number): Day {
  return Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY);
}

// The civil date an instant falls on in the given IANA time zone.
export function civilDay(instant: Date, timeZone: string): { year: number; day: Day } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const year = get("year");
  return { year, day: dayOf(year, get("month"), get("day")) };
}

const fromJulianDay = (jd: number) => new Date((jd - 2440587.5) * MS_PER_DAY);

// Easter Sunday in the Gregorian calendar (anonymous / Meeus-Jones-Butcher).
export function easterSunday(year: number): Day {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dayOf(year, month, day);
}

export type SolarEvent = "marchEquinox" | "juneSolstice" | "septemberEquinox" | "decemberSolstice";

// Mean equinox/solstice polynomials for years 1000–3000 (Meeus, ch. 27).
const SOLAR_MEAN: Record<SolarEvent, readonly number[]> = {
  marchEquinox: [2451623.80984, 365242.37404, 0.05169, -0.00411, -0.00057],
  juneSolstice: [2451716.56767, 365241.62603, 0.00325, 0.00888, -0.0003],
  septemberEquinox: [2451810.21715, 365242.01767, -0.11575, 0.00337, 0.00078],
  decemberSolstice: [2451900.05952, 365242.74049, -0.06223, -0.00823, 0.00032],
};

// Periodic terms [A, B, C] — the correction is Σ A·cos(B + C·T).
const SOLAR_TERMS: readonly (readonly [number, number, number])[] = [
  [485, 324.96, 1934.136],
  [203, 337.23, 32964.467],
  [199, 342.08, 20.186],
  [182, 27.85, 445267.112],
  [156, 73.14, 45036.886],
  [136, 171.52, 22518.443],
  [77, 222.54, 65928.934],
  [74, 296.72, 3034.906],
  [70, 243.58, 9037.513],
  [58, 119.81, 33718.147],
  [52, 297.17, 150.678],
  [50, 21.02, 2281.226],
  [45, 247.54, 29929.562],
  [44, 325.15, 31555.956],
  [29, 60.93, 4443.417],
  [18, 155.12, 67555.328],
  [17, 288.79, 4542.194],
  [16, 198.04, 62894.029],
  [14, 199.76, 31436.921],
  [12, 95.39, 14577.848],
  [12, 287.11, 31931.756],
  [12, 320.81, 34777.259],
  [9, 227.73, 1222.114],
  [8, 15.45, 16859.074],
];

// The instant of an equinox or solstice, good to a couple of minutes.
export function solarEvent(event: SolarEvent, year: number): Date {
  const y = (year - 2000) / 1000;
  const mean = SOLAR_MEAN[event].reduce((sum, coeff, power) => sum + coeff * y ** power, 0);
  const t = (mean - 2451545.0) / 36525;
  const w = rad(35999.373 * t - 2.47);
  const lambda = 1 + 0.0334 * Math.cos(w) + 0.0007 * Math.cos(2 * w);
  const s = SOLAR_TERMS.reduce((sum, [a, b, c]) => sum + a * Math.cos(rad(b + c * t)), 0);
  return fromJulianDay(mean + (0.00001 * s) / lambda);
}

const SYNODIC_MONTH = 29.530588861;

// The instant of a new moon (integer lunation) or full moon (lunation + 0.5),
// counted from the first new moon of 2000. Mean phase plus the largest
// periodic terms (Meeus, ch. 49) — good to roughly half an hour.
function moonInstant(lunation: number): Date {
  const k = lunation;
  const t = k / 1236.85;
  const full = Math.abs(k % 1) === 0.5;
  const mean = 2451550.09766 + SYNODIC_MONTH * k + 0.00015437 * t * t;
  const e = 1 - 0.002516 * t;
  const sun = rad(2.5534 + 29.1053567 * k);
  const moon = rad(201.5643 + 385.81693528 * k);
  const node = rad(160.7108 + 390.67050284 * k);
  const correction = full
    ? -0.40614 * Math.sin(moon) +
      0.17302 * e * Math.sin(sun) +
      0.01614 * Math.sin(2 * moon) +
      0.01043 * Math.sin(2 * node) +
      0.00734 * e * Math.sin(moon - sun) -
      0.00515 * e * Math.sin(moon + sun)
    : -0.4072 * Math.sin(moon) +
      0.17241 * e * Math.sin(sun) +
      0.01608 * Math.sin(2 * moon) +
      0.01039 * Math.sin(2 * node) +
      0.00739 * e * Math.sin(moon - sun) -
      0.00514 * e * Math.sin(moon + sun);
  return fromJulianDay(mean + correction);
}

const lunationAt = (instant: Date) =>
  (instant.getTime() / MS_PER_DAY + 2440587.5 - 2451550.09766) / SYNODIC_MONTH;

// Every new or full moon whose instant falls within the given year (±a few days).
export function moonEvents(kind: "new" | "full", year: number): Date[] {
  const offset = kind === "full" ? 0.5 : 0;
  const first = Math.floor(lunationAt(new Date(Date.UTC(year, 0, 1)))) - 1;
  const last = Math.ceil(lunationAt(new Date(Date.UTC(year + 1, 0, 1)))) + 1;
  const events: Date[] = [];
  for (let k = first; k <= last; k++) events.push(moonInstant(k + offset));
  return events;
}

export type MoonPhase = {
  name: string;
  glyph: "☽" | "☾" | "●" | "○";
};

const PHASES: readonly (MoonPhase & { until: number })[] = [
  { until: 0.02, name: "New moon", glyph: "●" },
  { until: 0.23, name: "Waxing crescent", glyph: "☽" },
  { until: 0.27, name: "First quarter", glyph: "☽" },
  { until: 0.48, name: "Waxing gibbous", glyph: "☽" },
  { until: 0.52, name: "Full moon", glyph: "○" },
  { until: 0.73, name: "Waning gibbous", glyph: "☾" },
  { until: 0.77, name: "Last quarter", glyph: "☾" },
  { until: 0.98, name: "Waning crescent", glyph: "☾" },
  { until: 1, name: "New moon", glyph: "●" },
];

// The moon's phase at an instant, as a fraction of the current lunation.
export function moonPhase(instant: Date): MoonPhase {
  const k = Math.floor(lunationAt(instant));
  // The mean lunation can be a few hours off the true one, so look around it.
  const news = [k - 1, k, k + 1, k + 2].map(moonInstant);
  const next = news.findIndex((n) => n.getTime() > instant.getTime());
  const start = news[next - 1].getTime();
  const fraction = (instant.getTime() - start) / (news[next].getTime() - start);
  const { name, glyph } = PHASES.find((p) => fraction < p.until) ?? PHASES[0];
  return { name, glyph };
}
