import Link from "next/link";
import { redirect } from "next/navigation";
import { ProductImage } from "@/components/ProductImage";
import { VerdictTag } from "@/components/VerdictTag";
import { currentUser, getProfile } from "@/lib/auth";
import { usesSampleFeeds } from "@/lib/feeds";
import { getSeason } from "@/lib/seasons";
import { shopList, type ShopQuery } from "@/lib/shop";

const eur = (v: number) => "€" + v.toFixed(2).replace(".", ",");
const PAGE = 24;

export default async function ShopPage({ searchParams }: { searchParams: Promise<ShopQuery> }) {
  const user = await currentUser();
  if (!user) redirect("/inloggen");
  const profile = await getProfile(user.id);
  const s = getSeason(profile?.season);
  if (!s || !profile) redirect("/vragenlijst");
  const a = profile.answers;

  if (!a) {
    return (
      <>
        <h1 className="d display-l">Shop in je kleuren</h1>
        <div className="soon">
          <strong>Eerst je profiel</strong>
          <p className="note" style={{ margin: "4px 0 12px" }}>
            Vul de vragenlijst in. Dan tonen we kleding voor jou, in je maat en binnen je budget.
          </p>
          <Link className="btn" href="/vragenlijst">
            Start de vragenlijst
          </Link>
        </div>
      </>
    );
  }

  const query = await searchParams;
  const { cats, cat, q, onlyPalette, byPrice, list, overBudget } = await shopList(s, a, query);
  const n = Math.max(PAGE, Number(query.n) || PAGE);
  const shown = list.slice(0, n);

  // Bouwt een adres met de huidige filters plus een wijziging
  const href = (change: Partial<Record<keyof ShopQuery, string | undefined>>) => {
    const p = new URLSearchParams();
    const next = { cat: q ? undefined : cat, q: q || undefined, sort: byPrice ? "prijs" : undefined, alles: onlyPalette ? undefined : "1", ...change };
    for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
    const str = p.toString();
    return `/shop${str ? `?${str}` : ""}`;
  };

  return (
    <>
      <h1 className="d display-l">Shop in je kleuren</h1>
      <p className="lead">
        Gefilterd op {s.name}, binnen budget {a.budget.toLowerCase()}.
      </p>

      <form className="searchrow" action="/shop" role="search">
        <input className="input" type="search" name="q" defaultValue={q} placeholder="Zoek op product of kleur" aria-label="Zoeken" autoComplete="off" />
        {byPrice ? <input type="hidden" name="sort" value="prijs" /> : null}
        {onlyPalette ? null : <input type="hidden" name="alles" value="1" />}
        <button className="btn" type="submit">
          Zoek
        </button>
      </form>

      {q ? (
        <p className="note" style={{ marginBottom: 10 }}>
          Resultaten voor &ldquo;{q}&rdquo;. <Link href={href({ q: undefined, cat })}>Wis zoekopdracht</Link>
        </p>
      ) : (
        <nav className="chips scroll" aria-label="Categorieën">
          {cats.map((c) => (
            <Link key={c.key} className="chip" href={href({ cat: c.key, q: undefined })} aria-current={c.key === cat ? "page" : undefined} scroll={false}>
              {c.nl}
            </Link>
          ))}
        </nav>
      )}

      <div className="switch">
        <div>
          <strong>Alleen in mijn palet</strong>
          <div className="note" style={{ margin: 0 }}>
            {list.length} artikelen gevonden
          </div>
        </div>
        <Link
          className="toggle"
          role="switch"
          aria-checked={onlyPalette}
          aria-label="Alleen in mijn palet"
          href={href({ alles: onlyPalette ? "1" : undefined })}
          scroll={false}
        />
      </div>

      <div className="sortrow" role="group" aria-label="Sorteren">
        <Link className="mini" aria-pressed={!byPrice} href={href({ sort: undefined })} scroll={false}>
          Beste match
        </Link>
        <Link className="mini" aria-pressed={byPrice} href={href({ sort: "prijs" })} scroll={false}>
          Laagste prijs
        </Link>
      </div>

      {shown.length ? (
        <div className="grid">
          {shown.map(({ g, verdict }) => (
            <Link key={g.id} className="prod" href={`/shop/${g.id}`}>
              <div className="img">
                <ProductImage g={g} />
              </div>
              <div className="n">{g.name}</div>
              <div className="c">
                {g.color_name} · <VerdictTag verdict={verdict} />
              </div>
              <div className="p">
                {eur(g.offers[0].price)}{" "}
                <small>
                  bij {g.offers[0].shop}
                  {g.offers.length > 1 ? ` · ${g.offers.length} shops` : ""}
                </small>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty">
          <strong>Niets gevonden binnen je palet en budget.</strong>
          <p className="note">Probeer een andere categorie of zet het paletfilter uit.</p>
        </div>
      )}
      {list.length > n ? (
        <Link className="btn ghost wide" style={{ marginTop: 16 }} href={href({ n: String(n + PAGE) })} scroll={false}>
          Meer laden
        </Link>
      ) : null}
      {overBudget ? (
        <p className="note">
          {overBudget} {overBudget === 1 ? "artikel valt" : "artikelen vallen"} boven je budget. Je budget pas je aan in je{" "}
          <Link href="/vragenlijst?stap=budget">profiel</Link>.
        </p>
      ) : null}

      <p className="disc">
        Kleuren op een scherm kunnen afwijken. We matchen op de kleurnaam en kleurcode die de webshop opgeeft.
        {usesSampleFeeds() ? " Dit zijn voorbeeldproducten en -prijzen van verzonnen shops. Echte webshops volgen via productfeeds." : ""}
      </p>
    </>
  );
}
