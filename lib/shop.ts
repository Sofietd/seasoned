import "server-only";
import type { Answers } from "./answers";
import { getCatalog, type ProductGroup } from "./catalog";
import { categoriesFor, getCategory, type CategoryKey } from "./feeds/categories";
import { judgeColor, judgeMetal, type Judgement, type Verdict } from "./match";
import type { Season } from "./seasons";

export type Judged = { g: ProductGroup; verdict: Verdict | null; j: Judgement | null };

export const BUDGET_MAX: Record<string, number> = { Laag: 40, Midden: 100, Hoog: Infinity };
const ORDER: Record<Verdict, number> = { past: 0, twijfel: 1, past_niet: 2 };

/** Oordeel voor één product: sieraden op metaal, de rest op kleur. Twijfel over de kleur maakt "past" tot "twijfel". */
export function judge(g: ProductGroup, s: Season): Judged {
  if (g.category === "jewels") return { g, verdict: g.metal ? judgeMetal(g.metal, s) : null, j: null };
  if (!g.hex) return { g, verdict: null, j: null };
  const j = judgeColor(g.hex, s);
  const verdict = g.doubt && j.verdict === "past" ? "twijfel" : j.verdict;
  return { g, verdict, j };
}

const genderOk = (g: ProductGroup, want: string) =>
  want === "allebei" || g.gender === "unisex" || (want === "heren" ? g.gender === "heren" : g.gender === "dames");

export type ShopQuery = { cat?: string; q?: string; sort?: string; alles?: string; n?: string };

export async function shopList(s: Season, a: Omit<Answers, "season">, query: ShopQuery) {
  const cats = categoriesFor(a.gender, a.never);
  const cat: CategoryKey = cats.find((c) => c.key === query.cat)?.key ?? cats[0].key;
  const q = (query.q ?? "").trim().toLowerCase();
  const onlyPalette = query.alles !== "1";
  const byPrice = query.sort === "prijs";
  const max = BUDGET_MAX[a.budget] ?? Infinity;
  const allowed = new Set(cats.map((c) => c.key));

  let list = (await getCatalog())
    .filter((g) => allowed.has(g.category) && genderOk(g, a.gender))
    .filter((g) =>
      q
        ? g.name.toLowerCase().includes(q) ||
          g.color_name.toLowerCase().includes(q) ||
          (getCategory(g.category)?.nl.toLowerCase().includes(q) ?? false)
        : g.category === cat,
    )
    .map((g) => judge(g, s));
  if (onlyPalette) list = list.filter((x) => x.verdict === "past" || x.verdict === "twijfel");
  const overBudget = list.filter((x) => x.g.offers[0].price > max).length;
  list = list.filter((x) => x.g.offers[0].price <= max);
  list.sort(
    byPrice
      ? (x, y) => x.g.offers[0].price - y.g.offers[0].price
      : (x, y) =>
          (x.verdict ? ORDER[x.verdict] : 3) - (y.verdict ? ORDER[y.verdict] : 3) ||
          (x.j?.distance ?? 99) - (y.j?.distance ?? 99),
  );
  return { cats, cat, q, onlyPalette, byPrice, list, overBudget };
}
