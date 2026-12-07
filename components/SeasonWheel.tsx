import { WHEEL } from "@/lib/wheel";
import { getSeason } from "@/lib/seasons";

/** Het seizoenswiel: 12 taartpunten, jouw seizoen en je twee zusters gemarkeerd. */
export function SeasonWheel({ current, sisters }: { current: string; sisters: string[] }) {
  const R = 100;
  const r = 44;
  const seg = (i: number, out: number) => {
    const a0 = ((i * 30 - 90 - 15) * Math.PI) / 180;
    const a1 = (((i + 1) * 30 - 90 - 15) * Math.PI) / 180;
    const p = (a: number, rad: number) => `${(110 + rad * Math.cos(a)).toFixed(2)} ${(110 + rad * Math.sin(a)).toFixed(2)}`;
    return `M${p(a0, r)}L${p(a0, out)}A${out} ${out} 0 0 1 ${p(a1, out)}L${p(a1, r)}A${r} ${r} 0 0 0 ${p(a0, r)}Z`;
  };
  const me = getSeason(current)!;
  return (
    <svg viewBox="0 0 220 220" className="wheel" role="img" aria-label={`Seizoenswiel met ${me.name} en de zusterseizoenen`}>
      {WHEEL.map((key, i) => {
        const s = getSeason(key)!;
        const mine = key === current;
        const sis = sisters.includes(key);
        const fill = s.core[0].hex; // de eerste kleur is de typerende kleur van het seizoen
        return (
          <g key={key} opacity={mine || sis ? 1 : 0.4}>
            <path d={seg(i, mine ? R + 8 : R)} fill={fill} stroke="var(--paper)" strokeWidth="2" />
            {mine ? <path d={seg(i, R + 8)} fill="none" stroke="var(--ink)" strokeWidth="2" /> : null}
            {sis ? <path d={seg(i, R)} fill="none" stroke="var(--ink)" strokeWidth="1" strokeDasharray="3 2" /> : null}
          </g>
        );
      })}
      <text x="110" y="106" textAnchor="middle" className="wheel-t">
        {me.name.split(" ")[0]}
      </text>
      <text x="110" y="124" textAnchor="middle" className="wheel-t">
        {me.name.split(" ")[1]}
      </text>
    </svg>
  );
}
