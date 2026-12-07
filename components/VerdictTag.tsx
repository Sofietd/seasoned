import { VERDICT_NL, type Verdict } from "@/lib/match";

/** Past, twijfel of past niet: altijd met een woord erbij, nooit alleen kleur. */
export function VerdictTag({ verdict, suffix }: { verdict: Verdict | null; suffix?: string }) {
  if (!verdict) return <span className="tag t-unknown">Kleur onbekend</span>;
  return (
    <span className={`tag t-${verdict}`}>
      {VERDICT_NL[verdict]}
      {suffix ? ` ${suffix}` : ""}
    </span>
  );
}
