# Enamour Decoration – website en beheer

- `public/index.html` – de website (met foto's in `public/img/`)
- `beheer.html` – de beheerpagina op `/beheer`
- `server.js` – de server: toont de site, slaat aanvragen op, telt bezoekers en klikken, maakt `robots.txt` en `sitemap.xml`

## Lokaal starten

```bash
npm install
ADMIN_PASSWORD=kies-een-sterk-wachtwoord node server.js
```

Open dan http://localhost:3000 (website) en http://localhost:3000/beheer (beheer).

## Instellingen (omgevingsvariabelen)

| Naam | Verplicht | Uitleg |
|---|---|---|
| `ADMIN_PASSWORD` | ja | Wachtwoord voor `/beheer` |
| `SITE_URL` | ja, online | Het echte adres, bijv. `https://www.enamourdecoration.nl` (voor SEO) |
| `DATABASE_URL` | online aanbevolen | Postgres-database (bijv. Neon). Zonder: lokaal bestand `data/enamour.db` |
| `SESSION_SECRET` | aanbevolen | Lange willekeurige tekst, zodat je ingelogd blijft na een herstart |
| `RESEND_API_KEY` + `NOTIFY_EMAIL` | nee | E-mail bij elke nieuwe aanvraag (via resend.com) |
| `MAIL_FROM` | nee | Afzender van die e-mail |
| `VAPID_PUBLIC` + `VAPID_PRIVATE` | voor telefoonmeldingen | Sleutels voor pushmeldingen. Maak ze met `npx web-push generate-vapid-keys` |

## Meldingen

- Telefoonmelding (ook als de beheerpagina dicht is): in de beheerpagina op Overzicht → Meldingen aanzetten. Op iPhone eerst via Safari 'Zet op beginscherm' en de app vanaf het beginscherm openen.

- In de beheerpagina: belletje met teller, geluidje, pop-up en (na toestemming) een melding van de browser of telefoon.
- Optioneel per e-mail via Resend.

## Foto's en ontwerp aanpassen

In de beheerpagina, tabblad **Foto's en ontwerp**:
- Bedrijfsnaam, telefoon, WhatsApp, Instagram en stad (worden overal op de site vervangen)
- Logo, groot logo en icoon
- Drie kleuren (accent, donker, achtergrond); de andere tinten worden daaruit berekend
- Alle foto's op de site (bovenaan, over ons, diensten, Instagram-blok)
- De galerij: foto's toevoegen, titels en categorieën (= filterknoppen), volgorde, verwijderen
- De lijst gelegenheden (bewegende band) en de keuzes in het formulier

Foto's worden in de browser verkleind en in de database bewaard (tabel `media`).

## Als sjabloon gebruiken (Weblity)

Deze code werkt voor elk bedrijf. Voor een nieuwe klant:
1. Kopieer deze repository naar een nieuwe repository.
2. Maak een nieuwe Postgres-database (bijv. Neon) en een nieuwe web service op Render met `npm ci` en `node server.js`.
3. Zet de omgevingsvariabelen: `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET`, `SITE_URL`, `NODE_ENV=production`, en voor telefoonmeldingen `VAPID_PUBLIC`/`VAPID_PRIVATE` (`npx web-push generate-vapid-keys`).
4. Log in op `/beheer` en pas alles aan bij **Foto's en ontwerp** en **Teksten**.

## Teksten aanpassen

In de beheerpagina, tabblad Teksten. Elke tekst op de site met `data-edit="..."` is daar aan te passen. Ook de titel en omschrijving voor Google en de code van Google Search Console.

## Privacy

Bezoekers worden zonder cookies geteld met een willekeurige code in de browser. Er worden geen IP-adressen bewaard. Robots en zoekmachines tellen niet mee.

## Bewerkmodus (klikken op de site)

Log in op `/beheer` en klik op **Website bewerken** (of open `/?bewerken`). Je ziet dan je echte website:
klik op een tekst om hem te typen, klik op een foto om hem te vervangen, en kies kleuren en gegevens in de balk onderaan. Klik op **Opslaan** en het staat meteen online.
