/**
 * Kleurberekeningen: hex naar CIELAB, kleurafstand (Delta E 2000) en
 * indeling in kleurgroepen (rood, roze, blauw, ...) voor het paspoort.
 * Ook bruikbaar voor de matching in de shop (fase 3).
 */

export type Lab = { L: number; a: number; b: number };

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function hexToLab(hex: string): Lab {
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const [r, g, b] = hexToRgb(hex).map(lin);
  // sRGB naar XYZ (D65)
  const x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
  const y = r * 0.2126 + g * 0.7152 + b * 0.0722;
  const z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  const fx = f(x), fy = f(y), fz = f(z);
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) };
}

/** Chroma (verzadiging) en kleurtoon in graden. */
export function lch(hex: string) {
  const { L, a, b } = hexToLab(hex);
  const C = Math.hypot(a, b);
  let h = (Math.atan2(b, a) * 180) / Math.PI;
  if (h < 0) h += 360;
  return { L, C, h };
}

/** Delta E 2000: hoe ver twee kleuren voor het oog uit elkaar liggen. Onder 2 zie je bijna geen verschil. */
export function deltaE(hex1: string, hex2: string): number {
  const c1 = hexToLab(hex1), c2 = hexToLab(hex2);
  const rad = Math.PI / 180;
  const C1 = Math.hypot(c1.a, c1.b), C2 = Math.hypot(c2.a, c2.b);
  const Cm = (C1 + C2) / 2;
  const G = 0.5 * (1 - Math.sqrt(Math.pow(Cm, 7) / (Math.pow(Cm, 7) + Math.pow(25, 7))));
  const a1 = c1.a * (1 + G), a2 = c2.a * (1 + G);
  const C1p = Math.hypot(a1, c1.b), C2p = Math.hypot(a2, c2.b);
  const hp = (a: number, b: number) => {
    if (a === 0 && b === 0) return 0;
    const h = Math.atan2(b, a) / rad;
    return h < 0 ? h + 360 : h;
  };
  const h1 = hp(a1, c1.b), h2 = hp(a2, c2.b);
  const dL = c2.L - c1.L;
  const dC = C2p - C1p;
  let dh = 0;
  if (C1p * C2p !== 0) {
    dh = h2 - h1;
    if (dh > 180) dh -= 360;
    else if (dh < -180) dh += 360;
  }
  const dH = 2 * Math.sqrt(C1p * C2p) * Math.sin((dh * rad) / 2);
  const Lm = (c1.L + c2.L) / 2;
  const Cmp = (C1p + C2p) / 2;
  let hm = h1 + h2;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1 - h2) > 180) hm += h1 + h2 < 360 ? 360 : -360;
    hm /= 2;
  }
  const T =
    1 -
    0.17 * Math.cos((hm - 30) * rad) +
    0.24 * Math.cos(2 * hm * rad) +
    0.32 * Math.cos((3 * hm + 6) * rad) -
    0.2 * Math.cos((4 * hm - 63) * rad);
  const dTheta = 30 * Math.exp(-Math.pow((hm - 275) / 25, 2));
  const Rc = 2 * Math.sqrt(Math.pow(Cmp, 7) / (Math.pow(Cmp, 7) + Math.pow(25, 7)));
  const Sl = 1 + (0.015 * Math.pow(Lm - 50, 2)) / Math.sqrt(20 + Math.pow(Lm - 50, 2));
  const Sc = 1 + 0.045 * Cmp;
  const Sh = 1 + 0.015 * Cmp * T;
  const Rt = -Math.sin(2 * dTheta * rad) * Rc;
  return Math.sqrt(
    Math.pow(dL / Sl, 2) + Math.pow(dC / Sc, 2) + Math.pow(dH / Sh, 2) + Rt * (dC / Sc) * (dH / Sh),
  );
}

/** Delta E 1976: de rechte afstand in CIELAB. De drempels van de shop-matching (15 en 24) gaan hiervan uit. */
export function deltaE76(hex1: string, hex2: string): number {
  const a = hexToLab(hex1), b = hexToLab(hex2);
  return Math.hypot(a.L - b.L, a.a - b.a, a.b - b.b);
}

/** Kleinste afstand van een kleur tot een lijst kleuren. */
export function nearest(hex: string, list: string[]): number {
  return list.reduce((min, h) => Math.min(min, deltaE(hex, h)), Infinity);
}

export type HueGroup =
  | "neutraal"
  | "bruin"
  | "rood"
  | "roze"
  | "oranje"
  | "geel"
  | "groen"
  | "blauwgroen"
  | "blauw"
  | "paars";

/** Volgorde waarin de groepen in het paspoort staan. */
export const HUE_GROUPS: { key: HueGroup; nl: string }[] = [
  { key: "rood", nl: "Rood" },
  { key: "roze", nl: "Roze" },
  { key: "oranje", nl: "Oranje en koraal" },
  { key: "geel", nl: "Geel" },
  { key: "groen", nl: "Groen" },
  { key: "blauwgroen", nl: "Blauwgroen" },
  { key: "blauw", nl: "Blauw" },
  { key: "paars", nl: "Paars" },
  { key: "bruin", nl: "Bruin en camel" },
  { key: "neutraal", nl: "Neutraal" },
];

/** In welke kleurgroep valt deze kleur? Op basis van kleurtoon, verzadiging en lichtheid. */
export function hueGroup(hex: string): HueGroup {
  const { L, C, h } = lch(hex);
  if (C < 10 || (L > 88 && C < 17)) return "neutraal";
  // Gedempte of donkere warme tinten lezen als bruin, camel of taupe
  if (h >= 35 && h < 95) {
    const brown = (L < 58 && C < 55) || (C < 25 && L < 85) || (C < 32 && L < 65) || (h >= 65 && C < 35 && L < 80);
    if (brown) return C < 14 ? "neutraal" : "bruin";
  }
  if (h < 15 || h >= 345) return L < 35 ? "rood" : "roze";
  if (h < 42) return L > 65 ? "roze" : C > 45 || L < 55 ? "rood" : "oranje";
  if (h < 75) return "oranje";
  if (h < 105) return "geel";
  if (h < 165) return "groen";
  if (h < 215) return "blauwgroen";
  if (h < 306) return "blauw";
  if (h < 335) return "paars";
  return "roze";
}

/** Sorteer binnen een groep van licht naar donker. */
export function byLightness<T extends { hex: string }>(list: T[]): T[] {
  return [...list].sort((x, y) => hexToLab(y.hex).L - hexToLab(x.hex).L);
}
