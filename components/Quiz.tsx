"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { saveAnswers } from "@/app/actions";
import { Garment } from "@/components/Garment";
import {
  BASICS,
  BUDGETS,
  FITS,
  GENDERS,
  NEVER,
  OCCASIONS,
  SIZES,
  STEPS,
  STYLES,
  STYLE_LOOKS,
  type Answers,
  type Step,
} from "@/lib/answers";
import { FAMILIES, SEASONS, getSeason } from "@/lib/seasons";

type Draft = Omit<Answers, "season"> & { season: string | null };
type Route = "self" | "code" | "none";

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/**
 * De vragenlijst in 9 stappen. Met `only` toont hij één stap, om vanuit het
 * profiel één antwoord aan te passen.
 */
export function Quiz({ initial, only }: { initial: Draft; only?: Step }) {
  const router = useRouter();
  const [a, setA] = useState<Draft>(initial);
  const [route, setRoute] = useState<Route | null>(initial.season ? "self" : null);
  const [i, setI] = useState(only ? STEPS.indexOf(only) : 0);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const step = STEPS[i];
  const n = STEPS.length;
  const last = only ? true : i === n - 1;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [i]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setA((d) => ({ ...d, [k]: v }));
  const toggle = (k: "styles" | "occasions" | "never" | "basics", v: string) =>
    setA((d) => ({ ...d, [k]: d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v] }));

  const ok =
    step === "route" ? !!route
    : step === "season" ? !!a.season
    : step === "style" ? a.styles.length > 0
    : step === "occ" ? a.occasions.length > 0
    : true;

  function back() {
    setError(null);
    if (only || i === 0) router.push(only ? "/profiel" : "/paspoort");
    else setI(i - 1);
  }

  function next() {
    setError(null);
    if (!last) return setI(i + 1);
    start(async () => {
      const res = await saveAnswers(a);
      if (!res.ok) return setError(res.error);
      router.push(only ? "/profiel" : "/paspoort");
      router.refresh();
    });
  }

  const season = getSeason(a.season) ?? SEASONS[0];

  const chips = (k: "styles" | "occasions" | "never" | "basics", list: readonly string[]) => (
    <div className="chips">
      {list.map((x) => (
        <button key={x} type="button" className="chip" aria-pressed={a[k].includes(x)} onClick={() => toggle(k, x)}>
          {x}
        </button>
      ))}
    </div>
  );
  const one = <K extends "gender" | "fit" | "size">(k: K, list: readonly Draft[K][], label = (x: string) => x) => (
    <div className="chips">
      {list.map((x) => (
        <button key={x} type="button" className="chip" aria-pressed={a[k] === x} onClick={() => set(k, x)}>
          {label(x)}
        </button>
      ))}
    </div>
  );

  let title = "";
  let lead = "";
  let body: React.ReactNode = null;

  switch (step) {
    case "route":
      title = "Hoe ken je je kleuren?";
      lead = "Seasoned werkt met het seizoen uit je eigen kleuranalyse.";
      body = (
        <>
          <div className="opts">
            {(
              [
                ["self", "Ik ken mijn seizoen", "Ik heb al een kleuranalyse gedaan"],
                ["code", "Ik heb een code van mijn analist", "Je palet staat dan voor je klaar"],
                ["none", "Ik ken mijn seizoen nog niet", "Vind een kleuranalist bij jou in de buurt"],
              ] as const
            ).map(([k, t, s]) => (
              <button key={k} type="button" className="opt" aria-pressed={route === k} onClick={() => setRoute(k)}>
                <span>
                  <strong>{t}</strong>
                  <span className="s">{s}</span>
                </span>
              </button>
            ))}
          </div>
          {route === "code" ? (
            <p className="note">Koppelen met een analist komt in een volgende versie. Kies voor nu het seizoen uit je analyse.</p>
          ) : null}
          {route === "none" ? (
            <p className="note">
              De analistenzoeker komt in een volgende versie. Je kunt alvast rondkijken met een seizoen dat je denkt te zijn.
            </p>
          ) : null}
        </>
      );
      break;
    case "season":
      title = "Welk seizoen ben je?";
      lead = "Kies de uitslag van je kleuranalyse.";
      body = FAMILIES.map((f) => (
        <section key={f.key} className="grp" aria-labelledby={`fam-${f.key}`}>
          <h2 id={`fam-${f.key}`}>{f.nl}</h2>
          <div className="opts">
            {SEASONS.filter((s) => s.family === f.key).map((s) => (
              <button key={s.key} type="button" className="opt" aria-pressed={a.season === s.key} onClick={() => set("season", s.key)}>
                <span>
                  <strong>{s.name}</strong>
                  <span className="s">
                    {s.nameNl} · {s.description}
                  </span>
                </span>
                <span className="fan" aria-hidden="true">
                  {s.core.slice(0, 6).map((c) => (
                    <i key={c.hex} style={{ background: c.hex }} />
                  ))}
                </span>
              </button>
            ))}
          </div>
        </section>
      ));
      break;
    case "gender":
      title = "Voor wie zoeken we kleding?";
      lead = "Dit bepaalt welke producten en pasvormen je ziet.";
      body = one("gender", GENDERS, cap);
      break;
    case "style":
      title = "Welke looks zou je dragen?";
      lead = "Kies er een of meer. Je ziet ze in jouw kleuren.";
      body = (
        <div className="looks">
          {STYLES.map((name, ix) => {
            const cols = [season.neutral[(ix + 1) % 4].hex, season.core[(ix * 2) % 12].hex, season.neutral[(ix + 2) % 4].hex];
            return (
              <button key={name} type="button" className="look" aria-pressed={a.styles.includes(name)} onClick={() => toggle("styles", name)}>
                <span className="pic">
                  {STYLE_LOOKS[name].map((g, j) => (
                    <Garment key={g} kind={g} color={cols[j]} />
                  ))}
                </span>
                <b>{name}</b>
              </button>
            );
          })}
        </div>
      );
      break;
    case "occ":
      title = "Waarvoor kleed je je vooral?";
      lead = "Kies alles wat past bij je week.";
      body = chips("occasions", OCCASIONS);
      break;
    case "fit":
      title = "Welke pasvorm draag je het liefst?";
      lead = "Zo kiezen we tussen getailleerd en ruim.";
      body = (
        <>
          {one("fit", FITS)}
          <h2 className="qsub">Maat</h2>
          {one("size", SIZES)}
        </>
      );
      break;
    case "budget":
      title = "Wat geef je meestal uit?";
      lead = "Per kledingstuk. We tonen de laagste prijs per artikel.";
      body = (
        <div className="opts">
          {BUDGETS.map((b) => (
            <button key={b.key} type="button" className="opt" aria-pressed={a.budget === b.key} onClick={() => set("budget", b.key)}>
              <span>
                <strong>{b.key}</strong>
                <span className="s">{b.label}</span>
              </span>
            </button>
          ))}
        </div>
      );
      break;
    case "never":
      title = "Wat draag je nooit?";
      lead = "Dit laten we weg uit outfits en de shop. Niets kiezen mag ook.";
      body = chips("never", NEVER);
      break;
    case "basics":
      title = "Wat heb je al in je kast?";
      lead = "Vink je basics aan. Outfits gebruiken die eerst.";
      body = chips("basics", BASICS);
      break;
  }

  return (
    <div className="quiz">
      {only ? null : (
        <>
          <div className="bar" aria-hidden="true">
            <i style={{ width: `${((i + 1) / n) * 100}%` }} />
          </div>
          <div className="step">
            Vraag {i + 1} van {n}
          </div>
        </>
      )}
      <h1 className="d display-l">{title}</h1>
      <p className="lead">{lead}</p>
      {body}
      {error ? (
        <p className="error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="qfoot">
        <button type="button" className="btn ghost" onClick={back} disabled={pending || (!only && i === 0 && !initial.season)}>
          {only || i === 0 ? "Annuleren" : "Terug"}
        </button>
        <button type="button" className="btn" onClick={next} disabled={!ok || pending}>
          {pending ? "Even geduld" : only ? "Bewaren" : last ? "Klaar" : "Verder"}
        </button>
      </div>
    </div>
  );
}
