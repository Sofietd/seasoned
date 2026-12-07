"use client";

import { useState } from "react";
import { Swatches } from "@/components/Swatches";
import type { PaletteSwatch } from "@/lib/wheel";

export type HueSection = { key: string; nl: string; colors: PaletteSwatch[] };

/** Schakelt tussen je beste kleuren en je hele palet, ingedeeld per kleurgroep. */
export function Palette({ best, groups, total }: { best: PaletteSwatch[]; groups: HueSection[]; total: number }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <div className="seg" role="group" aria-label="Welke kleuren wil je zien?">
        <button type="button" aria-pressed={!all} onClick={() => setAll(false)}>
          Beste kleuren ({best.length})
        </button>
        <button type="button" aria-pressed={all} onClick={() => setAll(true)}>
          Hele palet ({total})
        </button>
      </div>
      {all ? (
        <>
          <p className="note" style={{ marginBottom: 4 }}>
            Je eigen kleuren, je neutrale basis en kleuren uit je zusterseizoenen die ook bij jou passen.
          </p>
          {groups.map((g) => (
            <div key={g.key} className="huegrp">
              <h3>{g.nl}</h3>
              <Swatches colors={g.colors} />
            </div>
          ))}
        </>
      ) : (
        <Swatches colors={best} />
      )}
      <p className="note">Tik op een kleur om hem schermvullend naast een kledingstuk te houden.</p>
    </>
  );
}
