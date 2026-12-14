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

## Teksten aanpassen

In de beheerpagina, tabblad Teksten. Elke tekst op de site met `data-edit="..."` is daar aan te passen. Ook de titel en omschrijving voor Google en de code van Google Search Console.

## Privacy

Bezoekers worden zonder cookies geteld met een willekeurige code in de browser. Er worden geen IP-adressen bewaard. Robots en zoekmachines tellen niet mee.
