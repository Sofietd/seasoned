import type { GarmentKind } from "@/components/Garment";

export type CategoryKey =
  | "blouses" | "shirts" | "knit" | "tees" | "pants" | "jeans" | "skirts"
  | "dresses" | "coats" | "blazers" | "shoes" | "boots" | "bags" | "jewels";

export type Category = {
  key: CategoryKey;
  nl: string;
  garment: GarmentKind;
  /** d = dames, h = heren, u = allebei */
  gender: "d" | "h" | "u";
  /** Woorden waaraan we de categorie van een webshop herkennen. */
  words: string[];
};

/** Volgorde zoals in de shop. Uit het prototype. */
export const CATEGORIES: Category[] = [
  { key: "blouses", nl: "Blouses", garment: "top", gender: "d", words: ["blouse"] },
  { key: "shirts", nl: "Overhemden", garment: "top", gender: "h", words: ["overhemd", "shirt"] },
  { key: "knit", nl: "Truien", garment: "knit", gender: "u", words: ["trui", "knit", "vest", "gebreid"] },
  { key: "tees", nl: "T-shirts", garment: "tee", gender: "u", words: ["t-shirt", "tee", "longsleeve"] },
  { key: "pants", nl: "Broeken", garment: "pants", gender: "u", words: ["broek", "pantalon", "chino"] },
  { key: "jeans", nl: "Jeans", garment: "jeans", gender: "u", words: ["jeans", "denim"] },
  { key: "skirts", nl: "Rokken", garment: "skirt", gender: "d", words: ["rok"] },
  { key: "dresses", nl: "Jurken", garment: "dress", gender: "d", words: ["jurk", "dress"] },
  { key: "coats", nl: "Jassen", garment: "coat", gender: "u", words: ["jas", "coat", "jack"] },
  { key: "blazers", nl: "Blazers", garment: "blazer", gender: "u", words: ["blazer", "colbert"] },
  { key: "shoes", nl: "Schoenen", garment: "shoe", gender: "u", words: ["schoen", "sneaker", "loafer", "ballerina"] },
  { key: "boots", nl: "Laarzen", garment: "boot", gender: "u", words: ["laars", "laarzen", "boots"] },
  { key: "bags", nl: "Tassen", garment: "bag", gender: "u", words: ["tas", "bag", "shopper"] },
  { key: "jewels", nl: "Sieraden", garment: "jewel", gender: "u", words: ["sieraad", "sieraden", "ketting", "oorbel", "armband"] },
];

export const getCategory = (key: string) => CATEGORIES.find((c) => c.key === key);

const first = (c: Category) => (c.key === "boots" || c.key === "tees" ? 1 : 0);

/** Zoekt bij de categorietekst van een webshop onze eigen categorie. Het laatste deel weegt het zwaarst. */
export function mapCategory(raw: string): CategoryKey | null {
  const parts = raw.toLowerCase().split(/[>/|]/).map((p) => p.trim()).reverse();
  for (const part of parts) {
    // Laarzen en T-shirts eerst, anders winnen "schoen" en "shirt"
    for (const c of [...CATEGORIES].sort((a, b) => first(b) - first(a))) {
      if (c.words.some((w) => part.includes(w))) return c.key;
    }
  }
  return null;
}

/** Welke categorieën iemand ziet, op basis van "kleding voor" en "draag ik nooit". */
export function categoriesFor(gender: string, never: string[]): Category[] {
  const hide: Partial<Record<string, CategoryKey>> = { Rokken: "skirts", Jurken: "dresses", Blazers: "blazers", Laarzen: "boots" };
  const hidden = never.map((n) => hide[n]).filter(Boolean);
  return CATEGORIES.filter(
    (c) =>
      !hidden.includes(c.key) &&
      (gender === "allebei" || c.gender === "u" || (gender === "heren" ? c.gender === "h" : c.gender === "d")),
  );
}
