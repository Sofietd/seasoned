# Seasoned

Je kleuranalyse, elke dag bij je.

Seasoned is een app voor mensen die hun kleurseizoen kennen. De gebruiker ziet haar palet, krijgt outfits en shopt binnen haar eigen kleuren. Het merk gedraagt zich als een goede kleuranalist: rustig, precies en eerlijk. De kleuren van de gebruiker zijn het belangrijkste beeld in elk scherm; het merk zelf blijft op de achtergrond.

## Het idee achter de stijl

Een kleuranalyse gebeurt met een neutrale cape om de schouders en stofstalen die één voor één naast het gezicht worden gehouden. Seasoned neemt dat over:

- De grond is wit (`paper`) of de lichte capekleur (`cape`). Nooit een getinte achtergrond die met het palet van de gebruiker concurreert.
- Kleurstalen zijn groot, effen en voelen als stof: rechthoeken met `radius-sm` of `radius-md`, zonder rand of schaduw.
- De merkkleur `rouge` werkt als lippenstift: één keer per scherm, op het logo, de actieve tab of de belangrijkste knop.

## Kleuren

| Token | Licht | Gebruik |
| --- | --- | --- |
| `paper` | #ffffff | Achtergrond |
| `cape` | #efeae4 | Panelen, kaarten, grond onder stalen |
| `ink` | #1d1a1e | Tekst, primaire knop |
| `muted` | #6a636c | Toelichting en labels |
| `line` | #ddd6ce | Haarlijnen, randen van velden |
| `rouge` | #b8322a | Merkkleur, één accent per scherm |
| `plum` | #4b2340 | Plus, analist, marketingvlakken |
| `blush` | #f3dcd6 | Zachte vlakken in marketing |
| `spring` `summer` `autumn` `winter` | | Seizoensmerk en tags |

Regels:

- Tekst staat altijd in `ink` of `muted` op `paper` of `cape`. Witte tekst alleen op `ink`, `rouge` of `plum`.
- De vier seizoenskleuren verschijnen samen alleen in het logo-merk. Los gebruik je ze als kleine tag bij het juiste seizoen.
- Uitslagen van de winkelcheck: `match` voor past, `maybe` voor twijfel, `rouge` voor past niet. Altijd met een woord erbij, nooit alleen kleur.

## Typografie

- Koppen: Bodoni Moda 500 (`display-xl`, `display-l`, `display-m`). Een didone zoals in modebladen. Alleen voor schermtitels, seizoensnamen en marketingkoppen.
- Alles daarnaast: Figtree (`title`, `body`, `small`, `label`). Labels in gewone zinsopbouw, nooit in hoofdletters met extra letterafstand.
- Seizoensnamen schrijf je zoals gebruikers ze kennen: Soft Autumn, met de Nederlandse naam eronder in `muted`.

## Vorm en ruimte

- Zijmarge van schermen `space-4`, ruimte tussen secties `space-6`.
- Kaarten en knoppen `radius-md`, panelen en bottom sheets `radius-lg`, chips `radius-pill`.
- Scheiding met haarlijnen in `line`. Geen slagschaduwen, geen verlopen.

## Beeld

- Productbeelden: vrijstaand op `cape`, vierkant uitgesneden, het product gecentreerd.
- Illustraties: platte kledingstukken met een lijn van 1,5px in `ink`, gevuld met de productkleur. Geen gezichten.
- Foto's van mensen: daglicht, geen filters, want filters veranderen kleuren en dat ondermijnt het product.
- Geen emoji als icoon. Iconen zijn lijniconen van 1,5px met ronde uiteinden.

## Logo

Woordmerk "seasoned" in kleine letters, Bodoni Moda 500, in `ink`. Ernaast het seizoensmerk: een cirkel in vier kwarten in `spring`, `summer`, `autumn` en `winter`, met de klok mee vanaf linksboven. Er is nog geen definitief logobestand; tot die tijd wordt het woordmerk in tekst gezet.

## Toon

- Je-vorm, korte zinnen, concreet. "Deze kleur past bij je" in plaats van "Ontdek jouw perfecte look".
- Eerlijk over twijfel: "Twijfel. Houd hem in daglicht bij je gezicht."
- Geen uitroeptekens, geen hype, geen AI-taal. Geen woorden als ontdek, ontgrendel, naadloos of perfect.
- Prijzen en kleurnamen precies zoals de webshop ze noemt, met de Seasoned-uitleg ernaast.

## Disclaimer bij shoppen

Elke lijst met producten toont één regel in `muted`: "Kleuren op een scherm kunnen afwijken. We matchen op de kleur die de webshop opgeeft."
