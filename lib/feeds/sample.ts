/**
 * Voorbeeldfeeds van drie verzonnen webshops (Shop A, B en C).
 * Ze gedragen zich zoals echte feeds: hetzelfde artikel (zelfde EAN) bij
 * meerdere shops met verschillende prijzen, kleurnamen in het Engels of
 * Nederlands, eigen categorieteksten, en af en toe een productfoto die niet
 * klopt met de kleurnaam. Vervang ze door echte feeds zodra Sofie bij een
 * affiliate-netwerk is goedgekeurd (zie lib/feeds/index.ts).
 */
import colorNames from "../../data/color-names.json";
import type { FeedSource, RawFeedItem } from "./types";

type Model = { cat: string; gender: "d" | "h" | "u"; names: string[]; price: number };

/** Artikelen per categorie, uit het prototype. */
const MODELS: Model[] = [
  { cat: "Blouses", gender: "d", names: ["Zijdeachtige blouse", "Linnen blouse", "Blouse met strikkraag"], price: 45 },
  { cat: "Overhemden", gender: "h", names: ["Oxford overhemd", "Linnen overhemd", "Flanel overhemd"], price: 50 },
  { cat: "Truien", gender: "u", names: ["Merino coltrui", "Kabeltrui", "Fijngebreide trui"], price: 55 },
  { cat: "T-shirts", gender: "u", names: ["Basic T-shirt", "Boxy T-shirt", "Longsleeve"], price: 20 },
  { cat: "Broeken", gender: "u", names: ["Wijde pantalon", "Chino", "Wollen broek"], price: 60 },
  { cat: "Jeans", gender: "u", names: ["Straight jeans", "Wide leg jeans", "Slim jeans"], price: 70 },
  { cat: "Rokken", gender: "d", names: ["Midirok", "Plissérok", "Satijnen rok"], price: 50 },
  { cat: "Jurken", gender: "d", names: ["Wikkeljurk", "Gebreide jurk", "Slip dress"], price: 80 },
  { cat: "Jassen", gender: "u", names: ["Trenchcoat", "Wollen jas", "Gewatteerde jas"], price: 150 },
  { cat: "Blazers", gender: "u", names: ["Getailleerde blazer", "Oversized blazer", "Linnen blazer"], price: 110 },
  { cat: "Schoenen", gender: "u", names: ["Leren loafers", "Suède sneakers", "Ballerina"], price: 90 },
  { cat: "Laarzen", gender: "u", names: ["Enkellaarzen", "Chelsea boots", "Hoge laarzen"], price: 130 },
  { cat: "Tassen", gender: "u", names: ["Schoudertas", "Shopper", "Crossbody tas"], price: 70 },
  { cat: "Sieraden", gender: "u", names: ["Schakelketting", "Hanger met steen", "Oorbellen"], price: 40 },
];

const SHOPS = [
  { id: "voorbeeld-a", name: "Shop A", path: (g: string, c: string) => `${g} > Kleding > ${c}`, dutch: false },
  { id: "voorbeeld-b", name: "Shop B", path: (g: string, c: string) => `${c} ${g.toLowerCase()}`, dutch: true },
  { id: "voorbeeld-c", name: "Shop C", path: (g: string, c: string) => `Mode/${g}/${c}`, dutch: false },
];

/** Shop B gebruikt Nederlandse kleurnamen waar die bestaan. */
const TO_DUTCH: Record<string, string> = {
  "Dusty Rose": "Oudroze", "Powder Pink": "Lichtroze", Burgundy: "Bordeaux", Wine: "Wijnrood",
  "Cherry Red": "Rood", Coral: "Koraal", Rust: "Roest", Brick: "Steenrood", Mustard: "Mosterd",
  Ochre: "Okergeel", Sand: "Zand", Camel: "Camel", Chocolate: "Bruin", "Off White": "Gebroken wit",
  "Optical White": "Wit", "Light Grey": "Lichtgrijs", "Grey Melange": "Grijs", Charcoal: "Antraciet",
  Black: "Zwart", Navy: "Marine", "Sky Blue": "Lichtblauw", "Midnight Blue": "Donkerblauw",
  Petrol: "Petrol", Turquoise: "Turquoise", Mint: "Mint", Olive: "Olijfgroen", Khaki: "Kaki",
  "Forest Green": "Groen", "Bottle Green": "Donkergroen", Lilac: "Lila", Purple: "Paars", Fuchsia: "Fuchsia",
};

const METALS = ["goud", "zilver", "roségoud"] as const;
const METAL_NAME = { goud: "Goud", zilver: "Zilver", roségoud: "Rosé" };

/** Vaste toevalsgenerator, zodat de voorbeelden elke keer hetzelfde zijn. */
function rng(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const ENGLISH = (colorNames as { name: string; lang: string; hex: string }[]).filter((c) => c.lang === "en");

function jitter(hex: string, r: () => number, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) =>
    Math.max(0, Math.min(255, Math.round(v + (r() - 0.5) * 2 * amount))),
  );
  return "#" + ch.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase();
}

type SampleItem = RawFeedItem & { _photo: string | null };

let cache: SampleItem[] | null = null;
let photos: Map<string, string | null> | null = null;

function generate(): SampleItem[] {
  if (cache) return cache;
  const r = rng(7);
  const items: SampleItem[] = [];
  let ean = 8712345000000;
  for (const m of MODELS) {
    m.names.forEach((title) => {
      const used = new Set<string>();
      for (let i = 0; i < 10; i++) {
        ean++;
        const jewel = m.cat === "Sieraden";
        let col = ENGLISH[Math.floor(r() * ENGLISH.length)];
        while (used.has(col.name)) col = ENGLISH[Math.floor(r() * ENGLISH.length)];
        used.add(col.name);
        const metal = jewel ? METALS[i % 3] : undefined;
        const gender = m.gender === "d" ? "Dames" : m.gender === "h" ? "Heren" : ["Dames", "Heren", "Unisex"][Math.floor(r() * 3)];
        // Productfoto: meestal dezelfde kleur, soms flink anders, soms een print
        const roll = r();
        const multi = !jewel && roll < 0.03;
        const off = !jewel && roll >= 0.03 && roll < 0.09;
        const photo = jewel ? null : off ? ENGLISH[Math.floor(r() * ENGLISH.length)].hex : jitter(col.hex, r, 10);
        const base = Math.round(m.price * (0.55 + r() * 1.1));
        const shops = [...SHOPS].sort(() => r() - 0.5).slice(0, 2 + Math.floor(r() * 2));
        for (const shop of shops) {
          const colorName = jewel ? METAL_NAME[metal!] : multi ? "Multicolor" : shop.dutch ? TO_DUTCH[col.name] ?? col.name : col.name;
          items.push({
            shop: shop.name,
            ean: String(ean),
            title,
            category: shop.path(gender, m.cat),
            gender: gender.toLowerCase(),
            color: colorName,
            metal,
            image_url: null,
            price: Math.round(base * (0.85 + r() * 0.35)) + 0.95,
            url: null,
            in_stock: r() > 0.05,
            _photo: multi ? jitter("#8E7F8A", r, 40) : photo,
          });
        }
      }
    });
  }
  cache = items;
  photos = new Map(items.map((x) => [`${x.shop}|${x.ean}`, x._photo]));
  return items;
}

export const sampleFeeds: FeedSource[] = SHOPS.map((shop) => ({
  id: shop.id,
  name: shop.name,
  async load() {
    return generate()
      .filter((x) => x.shop === shop.name)
      .map(({ _photo, ...rest }) => rest);
  },
  async photoColor(item) {
    generate();
    return photos!.get(`${item.shop}|${item.ean}`) ?? null;
  },
}));
