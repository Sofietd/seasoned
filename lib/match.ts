/**
 * Kleurmatching voor de shop (zie CLAUDE.md, "Kleurmatching").
 * Geen servercode: werkt ook in de browser, bijvoorbeeld later in de winkelcheck.
 */
import settings from "../data/match-settings.json";
import { deltaE76 } from "./color";
import type { Season, Swatch } from "./seasons";

export type Verdict = "past" | "twijfel" | "past_niet";

export const VERDICT_NL: Record<Verdict, string> = { past: "Past", twijfel: "Twijfel", past_niet: "Past niet" };

/** Instelbaar in data/match-settings.json. */
export const THRESHOLDS = { past: settings.past, twijfel: settings.twijfel, photo: settings.fotoAfwijking };

export type Judgement = {
  verdict: Verdict;
  /** Dichtstbijzijnde kleur uit je palet (kern of neutraal). */
  nearest: Swatch;
  distance: number;
  /** Dichtstbijzijnde vermijdkleur. */
  nearestAvoid: Swatch;
  avoidDistance: number;
};

const closest = (hex: string, list: Swatch[]) =>
  list.reduce<{ c: Swatch; d: number }>(
    (best, c) => {
      const d = deltaE76(hex, c.hex);
      return d < best.d ? { c, d } : best;
    },
    { c: list[0], d: Infinity },
  );

export function judgeColor(hex: string, s: Season): Judgement {
  const good = closest(hex, [...s.core, ...s.neutral]);
  const bad = closest(hex, s.avoid);
  let verdict: Verdict = "past_niet";
  if (good.d < bad.d) {
    if (good.d < THRESHOLDS.past) verdict = "past";
    else if (good.d < THRESHOLDS.twijfel) verdict = "twijfel";
  }
  return { verdict, nearest: good.c, distance: good.d, nearestAvoid: bad.c, avoidDistance: bad.d };
}

export type Metal = "goud" | "zilver" | "roségoud";

/** Welke metalen horen bij een seizoen, afgeleid van de tekst in het paspoort. */
export function seasonMetals(s: Season): Metal[] {
  const t = s.metals.toLowerCase();
  const out: Metal[] = [];
  if (/roségoud/.test(t)) out.push("roségoud");
  if (/goud|brons|koper/.test(t.replace(/roségoud|witgoud/g, ""))) out.push("goud");
  if (/zilver|witgoud|platina/.test(t)) out.push("zilver");
  return out;
}

/** Sieraden matchen op metaal, niet op kleur. */
export function judgeMetal(metal: Metal, s: Season): Verdict {
  const mine = seasonMetals(s);
  if (mine.includes(metal)) return "past";
  if (metal === "roségoud" && mine.includes("goud")) return "twijfel";
  return "past_niet";
}
