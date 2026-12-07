# Seasoned

Seasoned is een app voor mensen die hun kleurseizoen kennen (12 seizoenen). De gebruiker ziet haar palet, krijgt outfits op basis van haar voorkeuren en shopt binnen haar eigen kleuren, met per artikel de goedkoopste webshop. Eigenaar: Sofie. Taal van de app: Nederlands; later Engels en Duits.

Lees eerst `brand/huisstijl.md` en `brand/tokens.json`. De werkende testversie staat in `prototype/index.html`: gebruik die als referentie voor schermen, teksten, paletten, kleurnamen en de matching-logica.

## Vaste keuzes

- Geen AI-seizoensbepaling. Het seizoen komt van de gebruiker zelf (label "eigen opgave") of van een aangesloten kleuranalist via een code (label "geverifieerd").
- 12 seizoenen als standaard. Analisten mogen het palet per klant aanpassen.
- Geen digitale kast met foto's. Per outfitstuk kiest de gebruiker "Heb ik al" (opgeslagen zonder foto) of een link naar de goedkoopste webshop.
- Altijd de goedkoopste shop tonen, ook als die geen affiliate-commissie betaalt.
- Genderneutraal: dames, heren of allebei.
- Disclaimer onder elke productlijst: "Kleuren op een scherm kunnen afwijken. We matchen op de kleurnaam en kleurcode die de webshop opgeeft."
- Selfies en foto's voor de winkelcheck worden alleen op het toestel verwerkt, nooit opgeslagen op de server (AVG).
- Geen verborgen abonnementsverlengingen; melding vooraf.

## Voorgestelde techniek

Overleg met Sofie voordat je hiervan afwijkt.

- Web-app (PWA) in Next.js met TypeScript, gehost op Vercel
- Supabase voor accounts, database en opslag
- Productfeeds via affiliate-netwerken (Daisycon, TradeTracker, Awin): dagelijks importeren met een geplande job
- Later: store-apps via Capacitor of Expo, op dezelfde codebasis
- Betalingen voor Seasoned Plus: Stripe op het web, in-app aankopen in de stores

## Datamodel (eerste versie)

- `profiles`: user_id, season, source (eigen_opgave | analist), analyst_id, gender, styles[], occasions[], fit, size, budget, never[], basics[]
- `palettes`: season, kind (core | neutral | avoid | lip | blush), hex, name, sort; plus `client_palette_overrides` per analist-klant
- `products`: id, feed_source, shop, ean, name, category, gender, color_name, color_hex, image_url, price, url, in_stock, updated_at
- `product_groups`: zelfde artikel bij meerdere shops, gekoppeld op EAN
- `color_names`: naam (EN/NL) naar referentie-hex, onderhoudbaar door Sofie
- `owned_items`: user_id, label, category, hex
- `favorites`: user_id, product_group_id, price_at_save (voor prijsdaling-meldingen)
- `analysts`, `analyst_codes`: voor fase 6

## Kleurmatching

1. Productkleur bepalen: eerst `color_name` via de tabel `color_names`; daarnaast de dominante kleur van de productfoto (achtergrond eruit). Wijken die sterk af, dan wint de foto en krijgt het product het label "twijfel".
2. Afstand berekenen in CIELAB (Delta E) tot alle kern- en neutrale kleuren van het palet en tot de vermijdkleuren.
3. Past: dichtste paletkleur onder 15 en dichter dan elke vermijdkleur. Twijfel: onder 24. Anders: past niet.
4. Sieraden matchen op metaal (goud, zilver, roségoud) uit het seizoen, niet op kleur.

De drempels zijn een startpunt; laat ze instelbaar en test ze met een analist.

## Schermen

Vragenlijst (9 stappen) · Outfits · Shop (categorieën, zoeken, sorteren, filter "Alleen in mijn palet", productdetail met prijzen per shop) · Paspoort (palet, make-up, sieraden, haar, kapperskaart) · Winkelcheck (foto, tik op wit papier, tik op stof) · Profiel (antwoorden aanpassen, bewaard, analistcode).

## Fasering

Werk per fase en laat Sofie na elke fase testen.

1. Project opzetten, huisstijl in tokens, paletten als data, inloggen. Klaar als: Sofie kan inloggen en haar paspoort zien.
2. Vragenlijst en profiel opslaan. Klaar als: antwoorden blijven bewaard op een andere telefoon.
3. Productfeeds van twee of drie webshops importeren, kleurnamen koppelen, matching. Klaar als: de shop toont echte producten met foto, gefilterd op palet.
4. Outfits op basis van voorkeuren met echte producten en goedkoopste shop.
5. Winkelcheck, make-up en haar.
6. Partneromgeving voor analisten met klantcodes en paletaanpassing.
7. Seasoned Plus (betalen), favorieten met prijsdaling-meldingen.
8. Store-apps, België en Duitsland.

## Wat Sofie zelf regelt

Accounts en sleutels die jij niet kunt aanmaken: GitHub, Vercel, Supabase, de affiliate-netwerken (en goedkeuring per webshop), Stripe, en later Apple Developer en Google Play. Vraag haar om sleutels via een `.env`-bestand, nooit in de code.

## Werkwijze

- Leg keuzes kort uit in gewone taal; Sofie is geen ontwikkelaar.
- Vraag eerst bij keuzes die geld kosten of moeilijk terug te draaien zijn.
- Teksten in de app volgen de toon uit `brand/huisstijl.md`: je-vorm, kort, eerlijk, geen hype.
