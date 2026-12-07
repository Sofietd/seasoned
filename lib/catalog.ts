import "server-only";
import colorNames from "@/data/color-names.json";
import { deltaE76 } from "./color";
import { mapCategory, type CategoryKey } from "./feeds/categories";
import { activeFeeds } from "./feeds";
import { readTable, writeTable } from "./localdb";
import { THRESHOLDS, type Metal } from "./match";

/** Eén regel uit één feed, opgeschoond. Volgt de tabel `products` uit CLAUDE.md. */
export type Product = {
  id: string;
  feed_source: string;
  shop: string;
  ean: string;
  name: string;
  category: CategoryKey;
  gender: "dames" | "heren" | "unisex";
  color_name: string;
  /** Kleur volgens de kleurnaam (tabel color_names), of null als we de naam niet kennen. */
  color_hex: string | null;
  /** Dominante kleur van de productfoto. */
  photo_hex: string | null;
  metal: Metal | null;
  image_url: string | null;
  price: number;
  url: string | null;
  in_stock: boolean;
  updated_at: string;
};

export type Offer = { shop: string; price: number; url: string | null; in_stock: boolean };

/** Hetzelfde artikel bij meerdere shops, gekoppeld op EAN. */
export type ProductGroup = {
  id: string; // de EAN
  name: string;
  category: CategoryKey;
  gender: Product["gender"];
  color_name: string;
  /** De kleur waarop we matchen. */
  hex: string | null;
  /** Waar die kleur vandaan komt. */
  hex_source: "naam" | "foto" | null;
  /** Kleurnaam en foto spreken elkaar tegen, of de naam is onbekend. */
  doubt: boolean;
  metal: Metal | null;
  image_url: string | null;
  /** Op prijs, de goedkoopste die op voorraad is eerst. */
  offers: Offer[];
};

type ImportRun = { at: string; feeds: string[]; rows: number; groups: number; skipped: number; unknownColors: string[] };

const NAMES = (colorNames as { name: string; hex: string }[]).map((c) => ({ key: c.name.toLowerCase(), hex: c.hex }));

/** Kleurnaam van de webshop naar referentiekleur. Kent hij de hele naam niet, dan zoekt hij de langste bekende naam erin. */
export function colorFromName(name: string): string | null {
  const n = name.trim().toLowerCase();
  const exact = NAMES.find((c) => c.key === n);
  if (exact) return exact.hex;
  const part = NAMES.filter((c) => n.includes(c.key)).sort((a, b) => b.key.length - a.key.length)[0];
  return part?.hex ?? null;
}

const asGender = (g: string): Product["gender"] =>
  /dame|vrouw|women/i.test(g) ? "dames" : /heer|heren|man|men/i.test(g) ? "heren" : "unisex";
const asMetal = (m?: string): Metal | null =>
  !m ? null : /ros/i.test(m) ? "roségoud" : /zilver|silver/i.test(m) ? "zilver" : /goud|gold/i.test(m) ? "goud" : null;

/** Haalt alle feeds op en slaat producten en productgroepen op. Later een dagelijkse geplande taak. */
export async function importFeeds(): Promise<ImportRun> {
  const now = new Date().toISOString();
  const products: Product[] = [];
  const unknown = new Set<string>();
  let skipped = 0;
  const feeds = activeFeeds();
  for (const feed of feeds) {
    for (const item of await feed.load()) {
      const category = mapCategory(item.category);
      if (!category || !item.ean || !(item.price > 0)) {
        skipped++;
        continue;
      }
      const color_hex = colorFromName(item.color);
      if (!color_hex && category !== "jewels") unknown.add(item.color);
      products.push({
        id: `${feed.id}:${item.ean}`,
        feed_source: feed.id,
        shop: item.shop,
        ean: item.ean,
        name: item.title,
        category,
        gender: asGender(item.gender),
        color_name: item.color,
        color_hex,
        photo_hex: category === "jewels" ? null : await feed.photoColor(item),
        metal: asMetal(item.metal),
        image_url: item.image_url,
        price: item.price,
        url: item.url,
        in_stock: item.in_stock,
        updated_at: now,
      });
    }
  }

  const byEan = new Map<string, Product[]>();
  for (const p of products) byEan.set(p.ean, [...(byEan.get(p.ean) ?? []), p]);
  const groups: ProductGroup[] = [...byEan.values()].map((list) => {
    const p = list[0];
    const photo = list.find((x) => x.photo_hex)?.photo_hex ?? null;
    const named = list.find((x) => x.color_hex)?.color_hex ?? null;
    let hex: string | null = named;
    let hex_source: ProductGroup["hex_source"] = named ? "naam" : null;
    let doubt = false;
    if (named && photo && deltaE76(named, photo) > THRESHOLDS.photo) {
      hex = photo; // de foto wint als ze sterk afwijken
      hex_source = "foto";
      doubt = true;
    } else if (!named && photo) {
      hex = photo;
      hex_source = "foto";
      doubt = true;
    }
    const offers = list
      .map(({ shop, price, url, in_stock }) => ({ shop, price, url, in_stock }))
      .sort((a, b) => Number(b.in_stock) - Number(a.in_stock) || a.price - b.price);
    return {
      id: p.ean,
      name: p.name,
      category: p.category,
      gender: p.gender,
      color_name: list.find((x) => x.color_hex)?.color_name ?? p.color_name,
      hex,
      hex_source,
      doubt,
      metal: p.metal,
      image_url: list.find((x) => x.image_url)?.image_url ?? null,
      offers,
    };
  });

  await writeTable("products", products);
  await writeTable("product_groups", groups);
  const run: ImportRun = {
    at: now,
    feeds: feeds.map((f) => f.name),
    rows: products.length,
    groups: groups.length,
    skipped,
    unknownColors: [...unknown],
  };
  const runs = await readTable<ImportRun>("imports");
  await writeTable("imports", [...runs.slice(-29), run]);
  cached = null;
  return run;
}

const DAY = 24 * 3600 * 1000;
let cached: { at: string; groups: ProductGroup[] } | null = null;

/**
 * Alle productgroepen. Is de laatste import ouder dan een dag, dan importeert
 * hij eerst opnieuw. Dat vervangt voorlopig de dagelijkse geplande taak.
 */
export async function getCatalog(): Promise<ProductGroup[]> {
  const runs = await readTable<ImportRun>("imports");
  const last = runs.at(-1);
  if (!last || Date.now() - new Date(last.at).getTime() > DAY) {
    await importFeeds();
    return getCatalog();
  }
  if (cached?.at !== last.at) cached = { at: last.at, groups: await readTable<ProductGroup>("product_groups") };
  return cached.groups;
}

export async function getGroup(id: string) {
  return (await getCatalog()).find((g) => g.id === id) ?? null;
}

export async function lastImport() {
  return (await readTable<ImportRun>("imports")).at(-1) ?? null;
}
