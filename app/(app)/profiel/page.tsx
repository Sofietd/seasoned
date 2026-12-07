import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/app/actions";
import { currentUser, getProfile } from "@/lib/auth";
import { getSeason } from "@/lib/seasons";

export default async function ProfilePage() {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  const s = getSeason(profile?.season);

  return (
    <>
      <h1 className="d display-l">Profiel</h1>
      <p className="lead">{user.email}</p>

      <div className="list">
        <Link className="row" href="/seizoen">
          Seizoen
          <span>{s ? `${s.name} · aanpassen` : "Kiezen"}</span>
        </Link>
        <div className="row">
          Bron
          <span>{profile?.source === "analist" ? "Geverifieerd" : "Eigen opgave"}</span>
        </div>
      </div>

      <div className="soon">
        <strong>Binnenkort</strong>
        <p className="note" style={{ margin: "4px 0 0" }}>
          De vragenlijst over stijl, maat en budget, outfits, de shop en de winkelcheck komen in de volgende fases.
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
