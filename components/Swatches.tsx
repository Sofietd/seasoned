"use client";

import { useEffect, useState } from "react";
import type { Swatch } from "@/lib/seasons";

type Sw = Swatch & { from?: string };

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Raster met kleurstalen. Tik op een staal om hem schermvullend te zien. */
export function Swatches({ colors, avoid = false }: { colors: Sw[]; avoid?: boolean }) {
  const [open, setOpen] = useState<Sw | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <div className={`sw${avoid ? " avoid" : ""}`}>
        {colors.map((c) => (
          <button key={c.hex + c.name} type="button" className="s-btn" onClick={() => setOpen(c)}>
            <b style={{ background: c.hex }} />
            <small>{cap(c.name)}</small>
            {c.from ? <small className="from">{c.from}</small> : null}
          </button>
        ))}
      </div>
      {open ? (
        <>
          <button type="button" className="scrim" aria-label="Sluiten" onClick={() => setOpen(null)} />
          <div className="sheet" role="dialog" aria-modal="true" aria-label={cap(open.name)}>
            <div className="grab" />
            <div style={{ height: "46vh", borderRadius: 14, background: open.hex }} />
            <h2 className="d display-m" style={{ marginTop: 14 }}>{cap(open.name)}</h2>
            {open.from ? (
              <p className="note">
                {avoid ? `Een kleur van ${open.from}, een seizoen dat ver van het jouwe af ligt.` : `Geleend van je zusterseizoen ${open.from}.`}
              </p>
            ) : null}
            <p className="note">
              {avoid
                ? "Deze kleur vermijd je liever bij je gezicht."
                : "Houd je telefoon naast de stof om te vergelijken. Zet je scherm op volle helderheid."}
            </p>
            <button type="button" className="btn wide" style={{ marginTop: 14 }} onClick={() => setOpen(null)} autoFocus>
              Sluiten
            </button>
          </div>
        </>
      ) : null}
    </>
  );
}
