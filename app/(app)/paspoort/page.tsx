import { redirect } from "next/navigation";
import { Swatches } from "@/components/Swatches";
import { currentUser, getProfile } from "@/lib/auth";
import { getSeason } from "@/lib/seasons";

export default async function PassportPage() {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  const s = getSeason(profile?.season);
  if (!s || !profile) redirect("/seizoen");

  return (
    <>
      <div className="hero">
        <div className="drape" aria-hidden="true">
          {s.core.map((c) => (
            <i key={c.hex} style={{ background: c.hex }} />
          ))}
        </div>
        <div className="tx">
          <h1 className="d" style={{ fontSize: 40 }}>{s.name}</h1>
          <p>
            {s.nameNl} · {s.description}
          </p>
          <span className="label">{profile.source === "analist" ? "Geverifieerd" : "Eigen opgave"}</span>
        </div>
      </div>

      <section className="sec">
        <h2>Jouw kleuren</h2>
        <Swatches colors={s.core} />
        <p className="note">Tik op een kleur om hem schermvullend naast een kledingstuk te houden.</p>
      </section>

      <section className="sec">
        <h2>Neutrale basis</h2>
        <Swatches colors={s.neutral} />
      </section>

      <section className="sec">
        <h2>Liever vermijden</h2>
        <Swatches colors={s.avoid} avoid />
      </section>

      <section className="sec">
        <h2>Make-up</h2>
        <div className="mk">
          <b>Lippen</b>
          <div className="dots">
            {s.lip.map((c) => (
              <div key={c} style={{ background: c }} />
            ))}
          </div>
        </div>
        <div className="mk">
          <b>Blush</b>
          <div className="dots">
            {s.blush.map((c) => (
              <div key={c} style={{ background: c }} />
            ))}
          </div>
        </div>
        <div className="mk">
          <b>Oogschaduw</b>
          <div className="dots">
            {s.neutral.slice(1).map((c) => (
              <div key={c.hex} style={{ background: c.hex }} />
            ))}
          </div>
        </div>
      </section>

      <section className="sec row2">
        <div className="box">
          <b>Sieraden</b>
          <span className="metal" style={{ background: s.metalHex }} aria-hidden="true" />
          {s.metals}
        </div>
        <div className="box">
          <b>Haar</b>
          {s.hair}
        </div>
      </section>

      <p className="note">De paletten zijn een eerste versie en worden nog gecontroleerd door een kleuranalist.</p>
    </>
  );
}
