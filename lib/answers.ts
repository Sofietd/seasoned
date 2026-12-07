/**
 * De vragenlijst: keuzes, standaardwaarden en controle van antwoorden.
 * Geen servercode, zodat zowel de vragenlijst als de server dit kunnen gebruiken.
 */
import { getSeason } from "./seasons";

export const GENDERS = ["dames", "heren", "allebei"] as const;
export const STYLES = ["Klassiek", "Casual", "Minimalistisch", "Romantisch", "Stoer", "Elegant"] as const;
export const OCCASIONS = ["Werk", "Weekend", "Avond uit", "Sporten", "Feest"] as const;
export const FITS = ["Getailleerd", "Recht", "Ruim"] as const;
export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export const BUDGETS = [
  { key: "Laag", label: "Tot €40" },
  { key: "Midden", label: "€40 tot €100" },
  { key: "Hoog", label: "Meer dan €100" },
] as const;
export const NEVER = ["Rokken", "Jurken", "Hakken", "Laarzen", "Blazers", "Prints"] as const;
export const BASICS = [
  "Jeans",
  "Witte sneakers",
  "Zwarte broek",
  "Witte blouse of overhemd",
  "Beige trenchcoat",
  "Grijze trui",
  "Zwarte enkellaarzen",
] as const;

/** Kledingstukken waarmee een stijl in de vragenlijst wordt getekend. */
export const STYLE_LOOKS: Record<(typeof STYLES)[number], ("blazer" | "top" | "pants" | "coat" | "knit" | "jeans" | "tee" | "skirt" | "boot")[]> = {
  Klassiek: ["blazer", "top", "pants"],
  Casual: ["coat", "knit", "jeans"],
  Minimalistisch: ["coat", "tee", "pants"],
  Romantisch: ["knit", "top", "skirt"],
  Stoer: ["coat", "tee", "jeans"],
  Elegant: ["blazer", "top", "skirt"],
};

export type Answers = {
  season: string;
  gender: (typeof GENDERS)[number];
  styles: string[];
  occasions: string[];
  fit: (typeof FITS)[number];
  size: (typeof SIZES)[number];
  budget: (typeof BUDGETS)[number]["key"];
  never: string[];
  basics: string[];
};

export const DEFAULT_ANSWERS: Omit<Answers, "season"> = {
  gender: "dames",
  styles: [],
  occasions: [],
  fit: "Recht",
  size: "M",
  budget: "Midden",
  never: [],
  basics: [],
};

export const STEPS = ["route", "season", "gender", "style", "occ", "fit", "budget", "never", "basics"] as const;
export type Step = (typeof STEPS)[number];

const pick = <T extends string>(v: unknown, list: readonly T[], fallback: T): T =>
  list.includes(v as T) ? (v as T) : fallback;
const many = (v: unknown, list: readonly string[]) =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === "string" && list.includes(x)))] : [];

/** Maakt van wat de browser stuurt een geldig antwoord, of null als het niet klopt. */
export function cleanAnswers(raw: unknown): Answers | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  if (typeof r.season !== "string" || !getSeason(r.season)) return null;
  const styles = many(r.styles, STYLES);
  const occasions = many(r.occasions, OCCASIONS);
  if (!styles.length || !occasions.length) return null;
  return {
    season: r.season,
    gender: pick(r.gender, GENDERS, DEFAULT_ANSWERS.gender),
    styles,
    occasions,
    fit: pick(r.fit, FITS, DEFAULT_ANSWERS.fit),
    size: pick(r.size, SIZES, DEFAULT_ANSWERS.size),
    budget: pick(r.budget, BUDGETS.map((b) => b.key), DEFAULT_ANSWERS.budget),
    never: many(r.never, NEVER),
    basics: many(r.basics, BASICS),
  };
}
