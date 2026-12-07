import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ProductImage } from "@/components/ProductImage";
import { VerdictTag } from "@/components/VerdictTag";
import { currentUser, getProfile } from "@/lib/auth";
import { getGroup } from "@/lib/catalog";
import { usesSampleFeeds } from "@/lib/feeds";
import { getCategory } from "@/lib/feeds/categories";
import { seasonMetals } from "@/lib/match";
import { getSeason } from "@/lib/seasons";
import { judge } from "@/lib/shop";

const eur = (v: number) => "€" + v.toFixed(2).replace(".", ",");

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  const s = getSeason(profile?.season);
  if (!s || !profile) redirect("/vragenlijst");
  const g = await getGroup((await params).id);
  if (!g) notFound();
  const { verdict, j } = judge(g, s);
  const cat = getCategory(g.category);
  const who = profile.answers?.gender === "heren" ? "heren" : "dames";
  const firstInStock = g.offers.findIndex((o) => o.in_stock);

  return (
    <>
      <Link className="back" href={`/shop?cat=${g.category}`}>
        Terug naar {cat?.nl.toLowerCase() ?? "de shop"}
      </Link>
      <div className="big">
        <ProductImage g={g} />
      </div>
      <h1 className="d display-m" style={{ marginTop: 14 }}>
        {g.name}
      </h1>
      <div style={{ marginTop: 6 }}>
        <VerdictTag verdict={verdict} suffix={verdict ? `in ${s.name}` : undefined} />
      </div>

      {g.category === "jewels" ? (
        <div className="why one">
          <p>
            Sieraden kiezen we op metaal. Dit is {g.metal ?? "een onbekend metaal"}. Bij {s.name} passen{" "}
            {seasonMetals(s).join(" en ")}.
          </p>
        </div>
      ) : j && g.hex ? (
        <div className="why">
          <i style={{ background: g.hex }} />
          <span className="ar" aria-hidden="true">
            →
          </span>
          <i style={{ background: j.nearest.hex }} />
          <p>
            {g.hex_source === "foto" && g.doubt ? (
              <>De webshop noemt deze kleur {g.color_name}, maar op de foto ziet hij er anders uit. We gaan uit van de foto. </>
            ) : (
              <>De webshop noemt deze kleur {g.color_name}. </>
            )}
            {verdict === "past_niet"
              ? `Hij ligt te ver van je palet. De dichtstbijzijnde kleur is ${j.nearest.name}.`
              : `Dat ligt het dichtst bij ${j.nearest.name} uit jouw palet.`}
            {verdict === "twijfel" ? " Twijfel: houd hem in daglicht bij je gezicht." : ""}
          </p>
        </div>
      ) : (
        <div className="why one">
          <p>De webshop geeft geen kleur op die we kennen ({g.color_name}). We kunnen hem daarom niet met je palet vergelijken.</p>
        </div>
      )}

      <h2 className="qsub">Prijzen per shop</h2>
      <ul className="shops">
        {g.offers.map((o, i) => (
          <li key={o.shop}>
            <div>
              <strong>{o.shop}</strong>
              {i === firstInStock ? <div className="best">Laagste prijs</div> : null}
              {o.in_stock ? null : <div className="note" style={{ margin: 0 }}>Niet op voorraad</div>}
            </div>
            <span className="pr">{eur(o.price)}</span>
            {o.url ? (
              <a className={`mini${i === firstInStock ? " go" : ""}`} href={o.url} target="_blank" rel="noopener sponsored">
                Naar shop
              </a>
            ) : (
              <a
                className={`mini${i === firstInStock ? " go" : ""}`}
                href={`https://www.google.com/search?tbm=shop&q=${encodeURIComponent(`${g.name} ${g.color_name} ${who}`)}`}
                target="_blank"
                rel="noopener"
              >
                Zoek online
              </a>
            )}
          </li>
        ))}
      </ul>

      <p className="disc">
        Kleuren op een scherm kunnen afwijken. We matchen op de kleurnaam en kleurcode die de webshop opgeeft.
        {usesSampleFeeds() ? " Voorbeeldproduct: “Zoek online” zoekt nu op Google Shopping. Met echte productfeeds wordt dit een directe link naar de shop." : ""}
      </p>
    </>
  );
}
