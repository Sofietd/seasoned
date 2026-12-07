import { redirect } from "next/navigation";
import Link from "next/link";
import { Palette, type HueSection } from "@/components/Palette";
import { SeasonWheel } from "@/components/SeasonWheel";
import { Swatches } from "@/components/Swatches";
import { currentUser, getProfile } from "@/lib/auth";
import { HUE_GROUPS, byLightness, hueGroup } from "@/lib/color";
import { getSeason } from "@/lib/seasons";
import { borrowed, extendedAvoid, fullPalette, sisters } from "@/lib/wheel";

export default async function PassportPage() {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  const s = getSeason(profile?.season);
  if (!s || !profile) redirect("/vragenlijst");

  const full = fullPalette(s);
  const groups: HueSection[] = HUE_GROUPS.map((g) => ({
    ...g,
    colors: byLightness(full.filter((c) => hueGroup(c.hex) === g.key)),
  })).filter((g) => g.colors.length > 0);
  const sis = sisters(s.key);
  const fromSisters = borrowed(s).length;
  const avoid = extendedAvoid(s);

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

      {profile.answers ? null : (
        <div className="soon">
          <strong>Maak je profiel af</strong>
          <p className="note" style={{ margin: "4px 0 12px" }}>
            Vertel ons je stijl, maat en budget. Dan kunnen we straks outfits en de shop op jou afstemmen.
          </p>
          <Link className="btn" href="/vragenlijst">
            Start de vragenlijst
          </Link>
        </div>
      )}

      <section className="sec">
        <h2>Jouw kleuren</h2>
        <Palette best={s.core} groups={groups} total={full.length} />
      </section>

      <section className="sec">
        <h2>Neutrale basis</h2>
        <Swatches colors={s.neutral} />
      </section>

      <section className="sec">
        <h2>Je zusterseizoenen</h2>
        <div className="wheelrow">
          <SeasonWheel current={s.key} sisters={sis.map((x) => x.key)} />
          <div>
            <p style={{ margin: 0 }}>
              {s.name} ligt tussen <strong>{sis[0].name}</strong> en <strong>{sis[1].name}</strong>.
            </p>
            <p className="note">
              Buren in het wiel lijken op elkaar. {fromSisters} kleuren uit je zusterseizoenen passen ook bij jou. Je
              vindt ze in je hele palet, met de naam van het seizoen erbij.
            </p>
          </div>
        </div>
      </section>

      <section className="sec">
        <h2>Liever vermijden</h2>
        <Swatches colors={avoid} avoid />
        <p className="note">
          Bovenaan je eigen vermijdkleuren. Daarna kleuren van seizoenen die ver van het jouwe af liggen. Draag je ze toch,
          houd ze dan weg van je gezicht.
        </p>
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
