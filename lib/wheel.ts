/**
 * Het seizoenswiel: de 12 seizoenen in een kring, zodat buren op elkaar lijken.
 * Je zusterseizoenen zijn je twee buren. Het seizoen er recht tegenover
 * lijkt het minst op het jouwe.
 */
import { deltaE, hexToLab, nearest } from "./color";
import { getSeason, type Season, type Swatch } from "./seasons";

export const WHEEL = ["ls", "ws", "bs", "bw", "cw", "dw", "da", "wa", "sa", "ssu", "csu", "lsu"] as const;

function at(key: string, step: number): Season {
  const i = WHEEL.indexOf(key as (typeof WHEEL)[number]);
  if (i < 0) throw new Error(`Onbekend seizoen: ${key}`);
  return getSeason(WHEEL[(i + step + WHEEL.length) % WHEEL.length])!;
}

export function sisters(key: string): [Season, Season] {
  return [at(key, -1), at(key, 1)];
}

export function opposite(key: string): Season {
  return at(key, 6);
}

/** Drempels in Delta E 2000. Startwaarden, later af te stemmen met een analist. */
export const BORROW_MAX = 10; // zusterkleur moet zo dicht bij je eigen palet liggen
const SAME_MAX = 5; // dichter dan dit is het dezelfde kleur als een die je al hebt
const PER_SISTER = 6; // hoogstens zoveel kleuren per zusterseizoen
const AVOID_MIN = 22; // tegenovergestelde kleur telt als vermijden als hij zo ver van je palet ligt

export type PaletteSwatch = Swatch & { from?: string };

/**
 * Kleuren van je zusterseizoenen die ook bij jou passen: dicht bij je eigen
 * palet, verder van je vermijdkleuren dan van je eigen kleuren, en geen
 * dubbelingen.
 */
export function borrowed(s: Season): PaletteSwatch[] {
  const own = [...s.core, ...s.neutral].map((c) => c.hex);
  const avoid = s.avoid.map((c) => c.hex);
  const taken = [...own];
  const out: PaletteSwatch[] = [];
  for (const sis of sisters(s.key)) {
    const candidates = [...sis.core, ...sis.neutral]
      .filter((c) => {
        const L = hexToLab(c.hex).L;
        return L > 5 && L < 98; // puur zwart en wit leen je niet
      })
      .map((c) => ({ c, dOwn: nearest(c.hex, own) }))
      .filter(({ c, dOwn }) => dOwn <= BORROW_MAX && nearest(c.hex, avoid) > dOwn)
      .sort((x, y) => x.dOwn - y.dOwn);
    let n = 0;
    for (const { c } of candidates) {
      if (n >= PER_SISTER) break;
      if (nearest(c.hex, taken) < SAME_MAX) continue;
      taken.push(c.hex);
      out.push({ ...c, from: sis.name });
      n++;
    }
  }
  return out;
}

/** Je hele palet: eigen kernkleuren, neutrale kleuren en geleende zusterkleuren. */
export function fullPalette(s: Season): PaletteSwatch[] {
  return [...s.core, ...s.neutral, ...borrowed(s)];
}

/**
 * Uitgebreide vermijdlijst: je eigen vermijdkleuren plus kleuren van het
 * tegenovergestelde seizoen (en zijn buren) die ver van je palet liggen.
 */
export function extendedAvoid(s: Season): PaletteSwatch[] {
  const own = fullPalette(s).map((c) => c.hex);
  const taken = s.avoid.map((c) => c.hex);
  const out: PaletteSwatch[] = [...s.avoid];
  for (const step of [6, 5, 7]) {
    const opp = at(s.key, step);
    for (const c of opp.core) {
      if (nearest(c.hex, own) < AVOID_MIN) continue;
      if (taken.some((t) => deltaE(t, c.hex) < 10)) continue;
      taken.push(c.hex);
      out.push({ ...c, from: opp.name });
    }
  }
  return out;
}
