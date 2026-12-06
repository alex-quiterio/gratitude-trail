import {
  civilDay,
  dayOf,
  easterSunday,
  moonEvents,
  solarEvent,
  type DayRange,
  type SolarEvent,
} from "@/themes/calendar";
import { night, paper } from "@/themes/palettes";
import type { SeasonalTheme } from "@/themes/types";

type Days = SeasonalTheme["days"];

// A fixed calendar date, optionally running on for a few days.
const fixed =
  (month: number, day: number, length = 1): Days =>
  (year) => {
    const start = dayOf(year, month, day);
    return [[start, start + length - 1]];
  };

// The day an equinox or solstice falls on, with a day either side.
const around =
  (event: SolarEvent): Days =>
  (year, timeZone) => {
    const { day } = civilDay(solarEvent(event, year), timeZone);
    return [[day - 1, day + 1]];
  };

// The single civil day each new or full moon falls on.
const moons =
  (kind: "new" | "full"): Days =>
  (year, timeZone) =>
    moonEvents(kind, year).map((instant): DayRange => {
      const { day } = civilDay(instant, timeZone);
      return [day, day];
    });

// Ordered by priority: when two themes share a day, the first one wins.
// The sabbats follow the northern-hemisphere wheel of the year.
export const SEASONAL_THEMES: readonly SeasonalTheme[] = [
  {
    id: "new-year",
    name: "The Turning of the Year",
    blessing: "Midnight is a doorway. Carry only what you are grateful for across it.",
    ornament: "✷",
    spark: "✶",
    fractal: "pentagram",
    days: fixed(12, 31, 2), // New Year's Eve into New Year's Day
    palette: night({
      bg: "#0e1024",
      glowA: "#232a5c",
      glowB: "#3a2452",
      surface: "#171a35",
      line: "#2a2e55",
      faint: "#434877",
      accent: "#e3bf6a",
      accentStrong: "#f3d892",
      accentTint: "#262a50",
    }),
  },
  {
    id: "christmas",
    name: "Christmastide",
    blessing: "A candle in every window, a star over every road home.",
    ornament: "❅",
    spark: "✶",
    fractal: "snowflake",
    days: fixed(12, 24, 3), // Christmas Eve through Boxing Day
    palette: night({
      bg: "#0f1d18",
      glowA: "#1d3a2c",
      glowB: "#3a1a1c",
      surface: "#16271f",
      ink: "#f3ecdc",
      inkSoft: "#c5cdbd",
      muted: "#8a9a8a",
      faint: "#3d5547",
      line: "#284034",
      accent: "#d9b45c",
      accentStrong: "#ecd08a",
      accentTint: "#223a2c",
      onAccent: "#0f1d18",
    }),
  },
  {
    id: "easter",
    name: "Eastertide",
    blessing: "What slept in the dark is rising. Let something in you rise with it.",
    ornament: "❀",
    spark: "✧",
    fractal: "tree",
    days: (year) => {
      const sunday = easterSunday(year);
      return [[sunday - 2, sunday + 1]]; // Good Friday through Easter Monday
    },
    palette: paper({
      bg: "#fbf7f1",
      glowA: "#ecdff3",
      glowB: "#f6ecc9",
      accent: "#9a7bb5",
      accentStrong: "#76568f",
      accentTint: "#f4ecf9",
    }),
  },
  {
    id: "samhain",
    name: "Samhain · All Hallows' Eve",
    blessing: "The veil is thin tonight. Thank the ones who walked before you.",
    ornament: "☾",
    spark: "✦",
    fractal: "pentagram",
    days: fixed(10, 31, 2),
    palette: night({
      bg: "#120d14",
      glowA: "#3b1d0e",
      glowB: "#2a1238",
      surface: "#1d1620",
      line: "#3a2a3c",
      faint: "#55405a",
      accent: "#e0803a",
      accentStrong: "#f2a665",
      accentTint: "#33201a",
      onAccent: "#1a0f0a",
    }),
  },
  {
    id: "imbolc",
    name: "Imbolc · Candlemas",
    blessing: "The first flame under the snow. Tend what is only beginning.",
    ornament: "✧",
    spark: "✧",
    fractal: "snowflake",
    days: fixed(2, 1, 2),
    palette: paper({
      bg: "#f9f8f4",
      glowA: "#fbeecb",
      glowB: "#e6edf2",
      accent: "#c99a3c",
      accentStrong: "#9c7422",
      accentTint: "#fdf5df",
    }),
  },
  {
    id: "ostara",
    name: "Ostara · Spring Equinox",
    blessing: "Light and dark stand even. Plant a wish where the balance tips.",
    ornament: "❦",
    spark: "✧",
    fractal: "tree",
    days: around("marchEquinox"),
    palette: paper({
      bg: "#f8faf1",
      glowA: "#dcebc9",
      glowB: "#f6e6ee",
      accent: "#6f9a62",
      accentStrong: "#4f7a44",
      accentTint: "#edf6e6",
    }),
  },
  {
    id: "beltane",
    name: "Beltane · May Eve",
    blessing: "The fires are lit on the hills. Dance toward what makes you feel alive.",
    ornament: "✺",
    spark: "✦",
    fractal: "tree",
    days: fixed(4, 30, 2), // Walpurgis Night into May Day
    palette: paper({
      bg: "#fdf5ef",
      glowA: "#f8d2c0",
      glowB: "#e9efd6",
      accent: "#c9583f",
      accentStrong: "#a23f2a",
      accentTint: "#fdebe4",
    }),
  },
  {
    id: "litha",
    name: "Litha · Midsummer",
    blessing: "The sun stands still at its height. Stand with it, and be warmed.",
    ornament: "☼",
    spark: "✦",
    fractal: "tree",
    days: around("juneSolstice"),
    palette: paper({
      bg: "#fffaea",
      glowA: "#fbe3a0",
      glowB: "#f5e9d2",
      accent: "#d09a1e",
      accentStrong: "#986c08",
      accentTint: "#fff3cf",
    }),
  },
  {
    id: "lughnasadh",
    name: "Lughnasadh · First Harvest",
    blessing: "The first grain is cut. Name what the year has already given you.",
    ornament: "❋",
    spark: "✦",
    fractal: "tree",
    days: fixed(8, 1, 2),
    palette: paper({
      bg: "#fbf5e6",
      glowA: "#efd9a4",
      glowB: "#e9dcc6",
      accent: "#b98328",
      accentStrong: "#8f6114",
      accentTint: "#f9edcf",
    }),
  },
  {
    id: "gratitude-day",
    name: "World Gratitude Day",
    blessing: "Today the whole world is asked to say thank you. This token has been practising.",
    ornament: "♡",
    spark: "✦",
    fractal: "tree",
    days: fixed(9, 21),
    palette: paper({
      glowA: "#f7dcc0",
      glowB: "#f3e3d6",
      accent: "#c9704f",
      accentStrong: "#a55337",
      accentTint: "#fdeee6",
    }),
  },
  {
    id: "mabon",
    name: "Mabon · Autumn Equinox",
    blessing: "Day and night in balance again. Gather in, and give thanks for the harvest.",
    ornament: "❧",
    spark: "✦",
    fractal: "tree",
    days: around("septemberEquinox"),
    palette: paper({
      bg: "#faf3ea",
      glowA: "#ecc9a6",
      glowB: "#e2d3cf",
      accent: "#a8553a",
      accentStrong: "#823b24",
      accentTint: "#f8e6dc",
    }),
  },
  {
    id: "yule",
    name: "Yule · Winter Solstice",
    blessing: "The longest night. From here, the light returns.",
    ornament: "❄",
    spark: "✧",
    fractal: "snowflake",
    days: around("decemberSolstice"),
    palette: night({
      bg: "#0c1420",
      glowA: "#17304a",
      glowB: "#231a3d",
      surface: "#131e2e",
      ink: "#eef2f6",
      inkSoft: "#b9c5d3",
      muted: "#7f8fa3",
      faint: "#3c4d63",
      line: "#24344a",
      accent: "#b9d3e8",
      accentStrong: "#dcebf7",
      accentTint: "#1c2e44",
      onAccent: "#0c1420",
    }),
  },
  {
    id: "full-moon",
    name: "Full Moon",
    blessing: "The moon is full and so is the cup. Speak your thanks aloud tonight.",
    ornament: "○",
    spark: "✧",
    fractal: "pentagram",
    days: moons("full"),
    palette: night({
      bg: "#10121c",
      glowA: "#2b3050",
      glowB: "#1d1a33",
      surface: "#191c2b",
      line: "#2b2f47",
      faint: "#444a6b",
      accent: "#cfd6ea",
      accentStrong: "#e8ecf7",
      accentTint: "#232842",
      onAccent: "#10121c",
    }),
  },
  {
    id: "dark-moon",
    name: "Dark Moon",
    blessing: "No moon tonight. A quiet sky for quiet intentions.",
    ornament: "●",
    spark: "✧",
    fractal: "pentagram",
    days: moons("new"),
    palette: night({
      bg: "#0d0b14",
      glowA: "#1f1836",
      glowB: "#141a2c",
      surface: "#17131f",
      line: "#2a2438",
      faint: "#40385a",
      accent: "#9d8fc7",
      accentStrong: "#c2b7e3",
      accentTint: "#221d38",
      onAccent: "#0d0b14",
    }),
  },
];
