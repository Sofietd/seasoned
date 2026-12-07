/** Platte kledingstukken met een lijn van 1,5px, gevuld met een kleur (zie huisstijl). Uit het prototype. */
const SHAPES = {
  top: (
    <>
      <path d="M30 16 42 11 50 21 58 11 70 16 84 24 92 74 81 76 72 38V88H28V38L19 76 8 74 16 24Z" />
      <path className="ln" d="M42 11 45 27 50 21 55 27 58 11M50 24V88" />
      <circle cx="50" cy="40" r="1.3" />
      <circle cx="50" cy="56" r="1.3" />
      <circle cx="50" cy="72" r="1.3" />
    </>
  ),
  knit: (
    <>
      <path d="M32 15Q50 25 68 15L82 22 93 72 82 75 72 36V87H28V36L18 75 7 72 18 22Z" />
      <path className="ln" d="M28 80H72M36 15Q50 30 64 15" />
    </>
  ),
  tee: <path d="M32 16Q50 26 68 16L86 26 80 40 70 36V86H30V36L20 40 14 26Z" />,
  pants: (
    <>
      <path d="M30 10H70L75 90H56L50 36 44 90H25Z" />
      <path className="ln" d="M30 18H70M50 18V30" />
    </>
  ),
  jeans: (
    <>
      <path d="M31 10H69L73 90H55L50 38 45 90H27Z" />
      <path className="ln" d="M31 18H69M38 18Q38 28 31 30M62 18Q62 28 69 30" />
    </>
  ),
  skirt: (
    <>
      <path d="M34 14H66L84 86H16Z" />
      <path className="ln" d="M34 22H66M44 22 38 86M56 22 62 86" />
    </>
  ),
  coat: (
    <>
      <path d="M30 10 50 30 70 10 84 18 92 80 80 82 74 40V92H26V40L20 82 8 80 16 18Z" />
      <path className="ln" d="M50 30V92M30 10 42 46M70 10 58 46" />
    </>
  ),
  blazer: (
    <>
      <path d="M31 12 50 34 69 12 83 20 90 76 79 78 74 42V86H26V42L21 78 10 76 17 20Z" />
      <path className="ln" d="M50 34V86M31 12 41 44 50 34M69 12 59 44 50 34" />
    </>
  ),
  dress: (
    <>
      <path d="M38 8H44Q50 18 56 8H62L64 36 80 90H20L36 36Z" />
      <path className="ln" d="M36 36H64" />
    </>
  ),
  shoe: (
    <>
      <path d="M10 60V72H90Q92 62 81 58L58 52 42 38 27 40 22 56Z" />
      <path className="ln" d="M10 66H90" />
    </>
  ),
  bag: (
    <>
      <path d="M20 40H80L85 86H15Z" />
      <path className="ln" d="M36 40Q36 16 50 16Q64 16 64 40" />
    </>
  ),
  jewel: (
    <>
      <path className="ln" d="M24 14Q50 70 76 14" strokeWidth="2.5" />
      <circle cx="50" cy="56" r="9" />
    </>
  ),
  boot: (
    <>
      <path d="M30 10H52V58L82 64Q92 68 90 80H26Z" />
      <path className="ln" d="M26 74H90" />
    </>
  ),
};

export type GarmentKind = keyof typeof SHAPES;

export function Garment({ kind, color }: { kind: GarmentKind; color: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="garment">
      <g fill={color} className="g-ink">
        {SHAPES[kind]}
      </g>
    </svg>
  );
}
