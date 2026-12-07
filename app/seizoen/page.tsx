import { redirect } from "next/navigation";
import { TopBar } from "@/components/Logo";
import { chooseSeason } from "@/app/actions";
import { currentUser, getProfile } from "@/lib/auth";
import { FAMILIES, SEASONS } from "@/lib/seasons";

export default async function SeasonPage() {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  const current = profile?.season ?? null;

  return (
    <div className="app">
      <TopBar />
      <main className="plain">
        <form action={chooseSeason}>
          <h1 className="d display-l">Wat is je seizoen?</h1>
          <p className="lead">Kies het seizoen uit je kleuranalyse. Je kunt het later altijd aanpassen.</p>

          {FAMILIES.map((f) => (
            <section key={f.key} className="grp" aria-labelledby={`fam-${f.key}`}>
              <h2 id={`fam-${f.key}`}>{f.nl}</h2>
              <div className="opts">
                {SEASONS.filter((s) => s.family === f.key).map((s) => (
                  <label key={s.key} className="opt">
                    <input type="radio" name="season" value={s.key} defaultChecked={s.key === current} required />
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
                  </label>
                ))}
              </div>
            </section>
          ))}

          <div className="stickyfoot">
            <button className="btn wide" type="submit">
              Naar mijn paspoort
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
