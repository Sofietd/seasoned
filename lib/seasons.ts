import seasonsData from "../data/seasons.json";

/** Een kleurstaal uit een palet. */
export type Swatch = { hex: string; name: string; sort: number };

export type Family = "spring" | "summer" | "autumn" | "winter";

export type Season = {
  key: string;
  family: Family;
  familyNl: string;
  name: string; // Engelse naam, zoals gebruikers hem kennen: "Soft Autumn"
  nameNl: string; // "Zachte herfst"
  description: string;
  metals: string;
  metalHex: string;
  hair: string;
  core: Swatch[];
  neutral: Swatch[];
  avoid: Swatch[];
  lip: string[];
  blush: string[];
};

export const SEASONS = seasonsData as Season[];

export const FAMILIES: { key: Family; nl: string }[] = [
  { key: "spring", nl: "Lente" },
  { key: "summer", nl: "Zomer" },
  { key: "autumn", nl: "Herfst" },
  { key: "winter", nl: "Winter" },
];

export function getSeason(key: string | null | undefined): Season | undefined {
  return SEASONS.find((s) => s.key === key);
}

/** Paletten in de vorm van de latere databasetabel `palettes` (zie CLAUDE.md). */
export type PaletteRow = {
  season: string;
  kind: "core" | "neutral" | "avoid" | "lip" | "blush";
  hex: string;
  name: string;
  sort: number;
};

export function paletteRows(): PaletteRow[] {
  return SEASONS.flatMap((s) => [
    ...s.core.map((c) => ({ season: s.key, kind: "core" as const, ...c })),
    ...s.neutral.map((c) => ({ season: s.key, kind: "neutral" as const, ...c })),
    ...s.avoid.map((c) => ({ season: s.key, kind: "avoid" as const, ...c })),
    ...s.lip.map((hex, sort) => ({ season: s.key, kind: "lip" as const, hex, name: "", sort })),
    ...s.blush.map((hex, sort) => ({ season: s.key, kind: "blush" as const, hex, name: "", sort })),
  ]);
}
