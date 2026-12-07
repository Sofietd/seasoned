import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
import { currentUser, getProfile } from "@/lib/auth";
import type { Step } from "@/lib/answers";
import { getSeason } from "@/lib/seasons";

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  const s = getSeason(profile?.season);
  const a = profile?.answers;

  const rows: [Step, string, string][] = a
    ? [
        ["season", "Seizoen", s?.name ?? "Kiezen"],
        ["gender", "Kleding voor", cap(a.gender)],
        ["style", "Stijl", a.styles.join(", ")],
        ["occ", "Gelegenheden", a.occasions.join(", ")],
        ["fit", "Pasvorm en maat", `${a.fit}, ${a.size}`],
        ["budget", "Budget", a.budget],
        ["never", "Draag ik nooit", a.never.join(", ") || "Niets"],
        ["basics", "In mijn kast", a.basics.length ? `${a.basics.length} stuks` : "Niets aangevinkt"],
      ]
    : [];

  return (
    <>
      <h1 className="d display-l">Profiel</h1>
      <p className="lead">{a ? "Je antwoorden. Tik om aan te passen." : user.email}</p>

      {a ? (
        <div className="list">
          {rows.map(([step, label, value]) => (
            <Link key={step} className="row" href={`/vragenlijst?stap=${step}`}>
              {label}
              <span>{value}</span>
            </Link>
          ))}
        </div>
      ) : (
        <>
          <div className="list">
            <div className="row">
              Seizoen
              <span>{s?.name ?? "Nog niet gekozen"}</span>
            </div>
          </div>
          <div className="soon">
            <strong>Vragenlijst nog niet ingevuld</strong>
            <p className="note" style={{ margin: "4px 0 12px" }}>
              Negen korte vragen over je seizoen, stijl, maat en budget.
            </p>
            <Link className="btn" href="/vragenlijst">
              Start de vragenlijst
            </Link>
          </div>
        </>
      )}

      <div className="list" style={{ marginTop: 28 }}>
        <div className="row">
          Account
          <span>{user.email}</span>
        </div>
        <div className="row">
          Bron
          <span>{profile?.source === "analist" ? "Geverifieerd" : "Eigen opgave"}</span>
        </div>
      </div>

      <div className="soon">
        <strong>Binnenkort</strong>
        <p className="note" style={{ margin: "4px 0 0" }}>
          Outfits, de shop, de winkelcheck en de code van je analist komen in de volgende fases.
        </p>
      </div>

      <form action={signOut} style={{ marginTop: 28 }}>
        <button className="btn ghost wide" type="submit">
          Uitloggen
        </button>
      </form>
    </>
  );
}
