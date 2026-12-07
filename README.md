# Seasoned

Je kleuranalyse, elke dag bij je. Zie `CLAUDE.md` voor het plan en `brand/` voor de huisstijl.

## Fase 1: wat er staat

- Next.js met TypeScript. De huisstijl-tokens staan in `app/globals.css`, overgenomen uit `brand/tokens.json`.
- De twaalf paletten uit het prototype staan als data in `data/seasons.json`.
- Je kunt een account maken, inloggen en uitloggen, je seizoen kiezen en je paspoort zien.
- Accounts worden voorlopig als bestanden in de map `.data/` bewaard, in je werkplek. Supabase vervangt dit later. Daarvoor hoeven alleen `lib/auth.ts` en `lib/localdb.ts` te veranderen.

## Fase 2: wat er staat

- Een vragenlijst van 9 stappen (`components/Quiz.tsx`, adres `/vragenlijst`): seizoen, voor wie, stijl, gelegenheden, pasvorm en maat, budget, wat je nooit draagt en wat je al hebt.
- De antwoorden worden in je account bewaard (`saveAnswers` in `app/actions.ts`). Op een ander toestel inloggen geeft dezelfde antwoorden.
- In het profiel tik je op een regel om dat ene antwoord aan te passen.
- Het paspoort schakelt tussen je beste kleuren en je hele palet, ingedeeld per kleurgroep. Het hele palet bevat ook kleuren uit je zusterseizoenen die bij jou passen. Daarnaast een seizoenswiel en een uitgebreide vermijdlijst.
- Kleurberekeningen (Delta E, kleurgroepen) staan in `lib/color.ts`, het seizoenswiel en de drempels in `lib/wheel.ts`.

## Fase 3: wat er staat

- Een shop (`/shop`) met categorieën, zoeken, sorteren op beste match of laagste prijs, het filter "Alleen in mijn palet" en per product de prijzen van alle shops, de goedkoopste bovenaan.
- Je ziet alleen categorieën die bij je antwoorden passen (dames, heren of allebei, en niets wat je nooit draagt), binnen je budget.
- Producten komen voorlopig uit voorbeeldfeeds van drie verzonnen shops (`lib/feeds/sample.ts`). Een echte feed van Daisycon, TradeTracker of Awin wordt een nieuw bestand in `lib/feeds/` met dezelfde vorm (`lib/feeds/types.ts`).
- De import (`lib/catalog.ts`) zet de categorie van de shop om naar onze categorie, koppelt de kleurnaam aan een kleurcode via `data/color-names.json` en voegt hetzelfde artikel bij verschillende shops samen op EAN. Hij draait vanzelf opnieuw als de laatste import ouder is dan een dag.
- Matching (`lib/match.ts`): past, twijfel of past niet, met de drempels uit `data/match-settings.json`. Wijkt de foto sterk af van de kleurnaam, dan wint de foto en wordt "past" "twijfel". Sieraden gaan op metaal.
- Kleurnamen toevoegen of aanpassen kan in `data/color-names.json`, de drempels in `data/match-settings.json`.

## Een nieuwe versie ophalen

Open je codespace, klik links op Source Control en klik op **Sync Changes** (Nederlands: Wijzigingen synchroniseren). Draait de app al, dan zie je de nieuwe versie na het verversen van de pagina.

## Openen in GitHub Codespaces (gratis)

Codespaces is een computer in de cloud met alles al geïnstalleerd. Op je eigen laptop installeer je niets.

### Eenmalig

1. Maak een gratis account op github.com.
2. Ga naar github.com/settings/billing. Bij Codespaces staat de uitgavenlimiet voor een persoonlijk account standaard op $0. Laat dat zo, dan betaal je nooit iets. Is het gratis tegoed op, dan stopt Codespaces tot de volgende maand.
3. Maak een nieuwe repository (knop **New**): naam `seasoned`, kies **Private** en vink **Add a README file** aan.

### De code erin zetten

1. Open de repository. Klik op de groene knop **Code**, kies het tabblad **Codespaces** en klik op **Create codespace on main**.
2. Er opent een editor in je browser. Sleep `seasoned-fase1.zip` vanuit je map Downloads naar de bestandenlijst links.
3. Klik onderin op **Terminal** en typ:

   ```
   unzip -o seasoned-fase1.zip && rm seasoned-fase1.zip
   ```

4. Klik links op het icoon **Source Control** (drie bolletjes met lijnen). Typ als bericht `Fase 1` en klik op **Commit**. Kies **Always**/**Yes** als er gevraagd wordt alles mee te nemen, en klik daarna op **Sync Changes**.
5. Bouw de codespace opnieuw, zodat de instellingen uit de zip gaan werken: druk op `Ctrl+Shift+P`, typ `Rebuild Container` en kies **Codespaces: Rebuild Container**.

### De app starten

Na het herbouwen start de app vanzelf. Je ziet rechtsonder een melding met **Open in Browser**. Start hij niet, typ dan in de terminal:

```
npm run dev
```

Open op het tabblad **Ports** het adres bij poort 3000.

### Kosten laag houden

- Een codespace stopt vanzelf na 30 minuten zonder gebruik.
- Stop hem zelf als je klaar bent: github.com/codespaces, de drie puntjes en dan **Stop codespace**.
- Verwijder geen codespace met testaccounts die je nog nodig hebt. De map `.data/` staat alleen daarin.
