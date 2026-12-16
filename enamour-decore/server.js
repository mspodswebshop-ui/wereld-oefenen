// Enamour Decoration: website, aanvragen, bezoekersteller en beheerpagina.
// Start: ADMIN_PASSWORD=... node server.js
// Database: Postgres via DATABASE_URL, anders een lokaal SQLite-bestand (data/enamour.db).
'use strict';
const express = require('express');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const PORT = process.env.PORT || 3000;
const SITE_URL = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TZ = process.env.TZ_SITE || 'Europe/Brussels';
const PUB = path.join(__dirname, 'public');

/* ---------- database (Postgres of SQLite) ---------- */
let db;
async function initDb() {
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: process.env.DATABASE_URL.includes('localhost') ? false : { rejectUnauthorized: false } });
    db = {
      all: async (sql, p = []) => (await pool.query(sql, p)).rows,
      run: async (sql, p = []) => { const r = await pool.query(sql + (/^\s*insert/i.test(sql) ? ' RETURNING id' : ''), p); return { id: r.rows[0]?.id, changes: r.rowCount }; },
      exec: (sql) => pool.query(sql),
    };
    await db.exec(`CREATE TABLE IF NOT EXISTS aanvragen(id SERIAL PRIMARY KEY, ts BIGINT NOT NULL, naam TEXT, contact TEXT, soort TEXT, datum TEXT, gasten TEXT, plaats TEXT, wens TEXT, status TEXT DEFAULT 'nieuw', notitie TEXT DEFAULT '');
      CREATE TABLE IF NOT EXISTS events(id SERIAL PRIMARY KEY, ts BIGINT NOT NULL, day TEXT NOT NULL, type TEXT, name TEXT, path TEXT, ref TEXT, device TEXT, vid TEXT);
      CREATE INDEX IF NOT EXISTS events_day ON events(day);
      CREATE TABLE IF NOT EXISTS teksten(k TEXT PRIMARY KEY, v TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS push_subs(endpoint TEXT PRIMARY KEY, sub TEXT NOT NULL, ts BIGINT NOT NULL);
      CREATE TABLE IF NOT EXISTS media(id SERIAL PRIMARY KEY, ts BIGINT NOT NULL, type TEXT NOT NULL, data BYTEA NOT NULL);`);
  } else {
    const { DatabaseSync } = require('node:sqlite');
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
    const s = new DatabaseSync(path.join(__dirname, 'data', 'enamour.db'));
    const conv = (sql) => sql.replace(/\$\d+/g, '?');
    db = {
      all: async (sql, p = []) => s.prepare(conv(sql)).all(...p),
      run: async (sql, p = []) => { const r = s.prepare(conv(sql)).run(...p); return { id: Number(r.lastInsertRowid), changes: r.changes }; },
      exec: async (sql) => s.exec(sql),
    };
    await db.exec(`CREATE TABLE IF NOT EXISTS aanvragen(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, naam TEXT, contact TEXT, soort TEXT, datum TEXT, gasten TEXT, plaats TEXT, wens TEXT, status TEXT DEFAULT 'nieuw', notitie TEXT DEFAULT '');
      CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, day TEXT NOT NULL, type TEXT, name TEXT, path TEXT, ref TEXT, device TEXT, vid TEXT);
      CREATE INDEX IF NOT EXISTS events_day ON events(day);
      CREATE TABLE IF NOT EXISTS teksten(k TEXT PRIMARY KEY, v TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS push_subs(endpoint TEXT PRIMARY KEY, sub TEXT NOT NULL, ts INTEGER NOT NULL);
      CREATE TABLE IF NOT EXISTS media(id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, type TEXT NOT NULL, data BLOB NOT NULL);`);
  }
  for (const r of await db.all('SELECT k, v FROM teksten')) texts[r.k] = r.v;
}

/* ---------- hulpjes ---------- */
const dayOf = (ms) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
const str = (v, max) => (typeof v === 'string' ? v : v == null ? '' : String(v)).trim().slice(0, max);
const isBot = (ua) => /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit/i.test(ua || '');
const device = (ua) => /ipad|tablet/i.test(ua) ? 'Tablet' : /mobi|iphone|android/i.test(ua) ? 'Telefoon' : 'Computer';
const refHost = (r) => { try { const h = new URL(r).hostname.replace(/^www\./, ''); return h === new URL(SITE_URL).hostname.replace(/^www\./, '') ? '' : h; } catch { return ''; } };

const buckets = new Map();
function limit(key, max, windowMs) {
  const now = Date.now(); const b = buckets.get(key) || { n: 0, t: now };
  if (now - b.t > windowMs) { b.n = 0; b.t = now; }
  b.n++; buckets.set(key, b); return b.n <= max;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now - b.t > 3600e3) buckets.delete(k); }, 600e3).unref();

function sign(exp) { return crypto.createHmac('sha256', SECRET).update('admin.' + exp).digest('hex'); }
function makeToken() { const exp = Date.now() + 7 * 864e5; return exp + '.' + sign(exp); }
function validToken(t) {
  if (!t) return false; const [exp, sig] = t.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const a = Buffer.from(sig), b = Buffer.from(sign(exp));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
const cookie = (req, n) => (req.headers.cookie || '').split(';').map((c) => c.trim().split('=')).find(([k]) => k === n)?.[1];
function auth(req, res, next) { if (validToken(cookie(req, 'ed_admin'))) return next(); res.status(401).json({ fout: 'Niet ingelogd' }); }

/* ---------- e-mailmelding (optioneel, via Resend) ---------- */
/* ---------- pushmeldingen naar telefoon ---------- */
let webpush = null;
if (process.env.VAPID_PUBLIC && process.env.VAPID_PRIVATE) {
  webpush = require('web-push');
  webpush.setVapidDetails(SITE_URL.startsWith('https://') ? SITE_URL : 'mailto:beheer@enamour.invalid', process.env.VAPID_PUBLIC, process.env.VAPID_PRIVATE);
}
async function pushAll(payload) {
  if (!webpush) return 0;
  const subs = await db.all('SELECT endpoint, sub FROM push_subs');
  let sent = 0;
  await Promise.all(subs.map(async (r) => {
    try { await webpush.sendNotification(JSON.parse(r.sub), JSON.stringify(payload), { TTL: 86400, urgency: 'high' }); sent++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) await db.run('DELETE FROM push_subs WHERE endpoint=$1', [r.endpoint]); else console.error('push', e.statusCode || e.message); }
  }));
  return sent;
}
function pushNotify(a) {
  const dt = /^\d{4}-\d\d-\d\d$/.test(a.datum) ? new Date(a.datum + 'T12:00:00Z').toLocaleDateString('nl-BE', { day: 'numeric', month: 'long', year: 'numeric' }) : a.datum;
  pushAll({ title: `Nieuwe aanvraag: ${a.soort || 'feest'}`, body: [a.naam, dt, a.gasten && a.gasten + ' gasten', a.plaats].filter(Boolean).join(' · '), tag: 'aanvraag-' + a.id, url: '/beheer#aanvragen' }).catch((e) => console.error('push', e.message));
}

async function mailNotify(a) {
  if (!process.env.RESEND_API_KEY || !process.env.NOTIFY_EMAIL) return;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const rows = [['Naam', a.naam], ['Contact', a.contact], ['Feest', a.soort], ['Datum', a.datum], ['Gasten', a.gasten], ['Locatie', a.plaats], ['Wensen', a.wens]].filter((r) => r[1]);
  try {
    await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.MAIL_FROM || `${cfg('naam').replace(/[<>"]/g, '')} <onboarding@resend.dev>`, to: [process.env.NOTIFY_EMAIL], subject: `Nieuwe aanvraag: ${a.soort} van ${a.naam}`,
        html: `<h2>Nieuwe aanvraag</h2><table>${rows.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;color:#76665a">${k}</td><td>${esc(v)}</td></tr>`).join('')}</table><p><a href="${SITE_URL}/beheer">Open de beheerpagina</a></p>` }),
    });
  } catch (e) { console.error('Mail mislukt:', e.message); }
}

/* ---------- SEO ---------- */
const SEO_TITLE = 'Enamour Decoration | Tafeldecoratie in Antwerpen';
const SEO_DESC = 'Tafelstyling en decoratie voor henna-avonden, bruiloften, sbou3, verlovingen en andere feesten in Antwerpen en omstreken. Op maat en zorgeloos.';
/* ---------- aanpasbare teksten ---------- */
const texts = {};
const escH = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const unH = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
// tekst -> html: *woord* wordt schuin/goud, Enter wordt een nieuwe regel
const toHtml = (t) => escH(t).replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/\r?\n/g, '<br>');
const toText = (h) => unH(h.replace(/<em>([\s\S]*?)<\/em>/g, '*$1*').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')).trim();
const GROUPS = [['hero|kenmerk', 'Bovenaan de website'], ['over|punt', 'Over ons'], ['diensten|dienst', 'Diensten'], ['galerij', 'Galerij'], ['werkwijze|stap', 'Werkwijze'], ['vragen|vraag|antwoord', 'Veelgestelde vragen'], ['insta', 'Instagram'], ['contact', 'Contact'], ['footer', 'Onderaan de website'], ['seo', 'Google (SEO)']];
function labelOf(k) {
  if (k === 'seo-titel') return 'Titel in Google (30 tot 65 tekens)';
  if (k === 'seo-omschrijving') return 'Omschrijving in Google (70 tot 160 tekens)';
  if (k === 'footer-slot') return 'Kleine tekst helemaal onderaan';
  if (k === 'seo-google-code') return 'Code van Google Search Console (plak hier de HTML-tag)';
  let m = k.match(/^(vraag|antwoord)(\d)$/); if (m) return (m[1] === 'vraag' ? 'Vraag ' : 'Antwoord ') + m[2];
  m = k.match(/^(kenmerk|punt|dienst|stap)(\d)-(titel|tekst)$/); if (m) return `${{ kenmerk: 'Kenmerk', punt: 'Punt', dienst: 'Dienst', stap: 'Stap' }[m[1]]} ${m[2]}: ${m[3]}`;
  return k.endsWith('-titel') ? 'Titel' : k.endsWith('-tekst') ? 'Tekst' : k;
}
let FIELDS = null;
function fields() {
  if (FIELDS) return FIELDS;
  const h = tokens(fs.readFileSync(path.join(PUB, 'index.html'), 'utf8')); const list = [];
  for (const m of h.matchAll(/<(\w+)[^>]*\sdata-edit="([\w-]+)"[^>]*>([\s\S]*?)<\/\1>/g)) list.push({ key: m[2], def: toText(m[3]), html: true });
  list.push({ key: 'seo-titel', def: tokens(SEO_TITLE) }, { key: 'seo-omschrijving', def: SEO_DESC }, { key: 'seo-google-code', def: '' });
  for (const f of list) { f.label = labelOf(f.key); f.group = (GROUPS.find(([re]) => new RegExp('^(' + re + ')[\\d-]?').test(f.key)) || [0, 'Overig'])[1]; }
  return (FIELDS = list);
}
/* ---------- site-instellingen (naam, nummer, kleuren, foto's, lijsten) ---------- */
const DEF = {
  naam: 'Enamour Decoration', telefoon: '+32 487 59 57 63', whatsapp: '', instagram: 'enamour_decoration', stad: 'Antwerpen',
  accent: '#b8955a', donker: '#3a2e25', achtergrond: '#faf6f0',
  gelegenheden: 'Henna-avond\nBruiloft\nVerloving\nSbou3\nAqiqa\nGeboortefeest\nBridal shower\nVerjaardag',
  soorten: 'Henna-avond\nBruiloft\nVerloving\nSbou3 of aqiqa\nGeboortefeest\nBridal shower\nVerjaardag\nIets anders',
};
const CFG_FIELDS = [
  ['naam', 'Bedrijfsnaam', 'Bedrijf'], ['telefoon', 'Telefoonnummer (zoals het op de site staat)', 'Bedrijf'], ['whatsapp', 'WhatsApp-nummer (leeg = zelfde als telefoon)', 'Bedrijf'],
  ['instagram', 'Instagram-naam (zonder @)', 'Bedrijf'], ['stad', 'Stad (voor Google)', 'Bedrijf'],
  ['accent', 'Accentkleur (goud)', 'Kleuren'], ['donker', 'Donkere kleur (tekst en knoppen)', 'Kleuren'], ['achtergrond', 'Achtergrondkleur', 'Kleuren'],
  ['gelegenheden', 'Gelegenheden in de bewegende band (één per regel)', 'Lijsten'], ['soorten', 'Keuzes bij "Soort feest" in het formulier (één per regel)', 'Lijsten'],
];
const cfg = (k) => (texts['cfg-' + k] != null && texts['cfg-' + k] !== '' ? texts['cfg-' + k] : DEF[k]);
const digits = (t) => String(t).replace(/[^\d+]/g, '');
const telOf = () => { let d = digits(cfg('telefoon')); if (d.startsWith('00')) d = '+' + d.slice(2); if (d.startsWith('0')) d = '+32' + d.slice(1); return d; };
const waOf = () => { let d = digits(cfg('whatsapp') || cfg('telefoon')).replace(/^\+/, ''); if (d.startsWith('00')) d = d.slice(2); else if (d.startsWith('0')) d = '32' + d.slice(1); return d; };
const handleOf = () => String(cfg('instagram')).replace(/^@/, '').replace(/[^\w.]/g, '').slice(0, 30) || DEF.instagram;
const lines = (k) => String(cfg(k)).split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 30);
const isColor = (c) => /^#[0-9a-f]{6}$/i.test(c);
// vervangt de vaste gegevens van het origineel door de ingestelde
function tokens(h) {
  if (cfg('naam') !== DEF.naam) h = h.split(DEF.naam).join(escH(cfg('naam')));
  if (telOf() !== '+32487595763') h = h.split('tel:+32487595763').join('tel:' + telOf());
  if (cfg('telefoon') !== DEF.telefoon) h = h.split(DEF.telefoon).join(escH(cfg('telefoon')));
  if (waOf() !== '32487595763') h = h.split('wa.me/32487595763').join('wa.me/' + waOf());
  if (handleOf() !== DEF.instagram) h = h.split(DEF.instagram).join(handleOf());
  return h;
}
// fotovakken: data-img="..." in de pagina
let SLOTS = null;
const SLOT_LABEL = { logo: 'Logo (bovenaan en onderaan)', 'logo-groot': 'Groot logo bij Over ons', icoon: 'Icoon (tabblad en beginscherm)', hero1: 'Bovenaan: grote foto in de boog', hero2: 'Bovenaan: foto rechtsboven', hero3: 'Bovenaan: foto rechtsonder', over: 'Over ons: foto' };
function slots() {
  if (SLOTS) return SLOTS;
  const h = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'); const seen = new Map();
  for (const m of h.matchAll(/<(?:img|link)[^>]*\sdata-img="([\w-]+)"[^>]*\s(?:src|href)="([^"]+)"/g)) if (!seen.has(m[1])) seen.set(m[1], '/' + m[2].replace(/^\//, ''));
  const ORDER = ['logo', 'logo-groot', 'icoon'];
  SLOTS = [...seen].sort((x, y) => (ORDER.indexOf(x[0]) + 1 || 99) - (ORDER.indexOf(y[0]) + 1 || 99)).map(([key, def]) => ({ key, def, label: SLOT_LABEL[key] || key.replace(/^dienst(\d)$/, 'Dienst $1: foto').replace(/^insta(\d)$/, 'Instagram-blok: foto $1'), group: /^(logo|icoon)/.test(key) ? 'Logo' : 'Foto\'s op de site' }));
  return SLOTS;
}
const imgOf = (key) => { const v = texts['img-' + key]; return v && /^\/media\/\d+$/.test(v) ? v : null; };
function gallery() { try { const g = JSON.parse(texts['cfg-galerij'] || 'null'); return Array.isArray(g) && g.length ? g : null; } catch { return null; } }
function colorCss() {
  const a = cfg('accent'), d = cfg('donker'), b = cfg('achtergrond');
  if (a === DEF.accent && d === DEF.donker && b === DEF.achtergrond) return '';
  return `<style id="kleuren">:root{--gold:${a};--ink:${d};--bg:${b};--paper:color-mix(in srgb,#fff 62%,${b});--sand:color-mix(in srgb,${a} 16%,${b});--sand2:color-mix(in srgb,${a} 28%,${b});--line:color-mix(in srgb,${a} 24%,${b});--soft:color-mix(in srgb,${d} 72%,${b});--brown:color-mix(in srgb,${a} 50%,${d})}</style>`;
}
function brand(h) {
  h = tokens(h);
  return h.replace(/<(img|link)([^>]*?)\sdata-img="([\w-]+)"([^>]*)>/g, (all, tag, a1, key, a2) => { const u = imgOf(key); return u ? `<${tag}${a1} data-img="${key}"${a2.replace(/\s(src|href)="[^"]*"/, ` $1="${u}"`)}>`.replace(/\swidth="\d+" height="\d+"/, '') : all; });
}
function applySite(h) {
  h = brand(h);
  const soorten = lines('soorten');
  if (texts['cfg-soorten']) h = h.replace(/(<select id="soort">)[\s\S]*?(<\/select>)/, (m, a, b) => a + soorten.map((o) => `<option>${escH(o)}</option>`).join('') + b);
  const g = gallery(); const conf = { naam: cfg('naam') };
  if (texts['cfg-gelegenheden']) conf.occ = lines('gelegenheden');
  if (g) { const cats = [...new Set(g.map((x) => x.cat).filter(Boolean))]; conf.pics = g.map((x) => [x.src, x.titel || '', x.cat || '']); conf.cats = [['alle', 'Alles'], ...cats.map((c) => [c, c])]; }
  return h.replace('</head>', () => `${colorCss()}<script id="cfg" type="application/json">${JSON.stringify(conf).replace(/</g, '\\u003c')}</script>\n</head>`);
}

const googleCode = () => { const v = texts['seo-google-code'] || ''; const m = v.match(/content=["']([^"']+)["']/); return (m ? m[1] : v).replace(/[^\w-]/g, '').slice(0, 100); };
const seoTitle = () => texts['seo-titel'] || tokens(SEO_TITLE);
const seoDesc = () => texts['seo-omschrijving'] || SEO_DESC;

function seoHead() {
  const logo = SITE_URL + (imgOf('logo-groot') || imgOf('logo') || '/img/logo.png'); const ogImg = imgOf('logo-groot') ? SITE_URL + imgOf('logo-groot') : imgOf('hero1') ? SITE_URL + imgOf('hero1') : SITE_URL + '/img/logo-beige.jpg';
  const ld = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: cfg('naam'), description: seoDesc(), url: SITE_URL + '/', image: ogImg, logo, sameAs: [`https://www.instagram.com/${handleOf()}/`], priceRange: '€€', telephone: telOf(), address: { '@type': 'PostalAddress', addressLocality: cfg('stad'), addressCountry: 'BE' }, areaServed: { '@type': 'City', name: cfg('stad') } };
  return `<link rel="canonical" href="${SITE_URL}/">
<meta name="robots" content="index,follow">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${escH(cfg('naam'))}">
<meta property="og:title" content="${escH(seoTitle())}">
<meta property="og:description" content="${escH(seoDesc())}">
<meta property="og:url" content="${SITE_URL}/">
<meta property="og:image" content="${ogImg}">
<meta property="og:locale" content="nl_NL">
<meta name="twitter:card" content="summary_large_image">
<link rel="apple-touch-icon" href="${imgOf('icoon') || '/img/logo-icoon.png'}">
<meta name="api" content="1">
${googleCode() ? `<meta name="google-site-verification" content="${googleCode()}">\n` : ''}<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
}
function faqLd(h) {
  const qa = [...h.matchAll(/<summary data-edit="vraag\d+">([\s\S]*?)<\/summary><p data-edit="antwoord\d+">([\s\S]*?)<\/p>/g)].map((m) => ({ '@type': 'Question', name: toText(m[1]), acceptedAnswer: { '@type': 'Answer', text: toText(m[2]) } }));
  if (!qa.length) return '';
  return `\n<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: qa }).replace(/</g, '\\u003c')}</script>`;
}
let pageCache = null;
function page() {
  if (pageCache && process.env.NODE_ENV === 'production') return pageCache;
  let h = applySite(fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'));
  h = h.replace(/<(\w+)([^>]*\sdata-edit="([\w-]+)"[^>]*)>([\s\S]*?)<\/\1>/g, (all, tag, attrs, key) => (texts[key] != null ? `<${tag}${attrs}>${toHtml(texts[key])}</${tag}>` : all));
  h = h.replace(/<title>[^<]*<\/title>/, () => `<title>${escH(seoTitle())}</title>`)
       .replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${escH(seoDesc())}">`)
       .replace('</head>', () => seoHead() + faqLd(h) + '\n</head>');
  return (pageCache = h);
}
function seoCheck() {
  const h = page(); const checks = [];
  const add = (ok, label, tip, warn) => checks.push({ ok, warn: !ok && !!warn, label, tip });
  const title = seoTitle();
  add(title.length >= 30 && title.length <= 65, `Paginatitel (${title.length} tekens)`, 'Tussen 30 en 65 tekens, met je naam en wat je doet.');
  const desc = seoDesc();
  add(desc.length >= 70 && desc.length <= 160, `Omschrijving voor Google (${desc.length} tekens)`, 'Tussen 70 en 160 tekens.');
  const h1 = (h.match(/<h1[\s>]/g) || []).length; add(h1 === 1, `Eén hoofdkop (h1): ${h1} gevonden`, 'Precies één h1 per pagina.');
  add((h.match(/<h2[\s>]/g) || []).length >= 3, 'Tussenkoppen (h2) aanwezig', 'Gebruik koppen per onderdeel.');
  const imgs = h.match(/<img[^>]*>/g) || []; const noAlt = imgs.filter((i) => !/\salt="/.test(i)).length;
  add(noAlt === 0, `Alle ${imgs.length} afbeeldingen hebben een alt-tekst`, 'Beschrijf elke foto voor Google en voor blinde bezoekers.');
  add(/<html lang="nl"/.test(h), 'Taal ingesteld op Nederlands', 'Zet lang="nl" op de pagina.');
  add(/name="viewport"/.test(h), 'Geschikt voor telefoons (viewport)', 'Nodig voor mobiel zoeken.');
  add(/rel="canonical"/.test(h), 'Canonieke link', 'Voorkomt dubbele pagina\'s in Google.');
  add(/og:image/.test(h), 'Voorbeeldafbeelding bij delen (Open Graph)', 'Toont het logo als de link gedeeld wordt in WhatsApp of Instagram.');
  add(/application\/ld\+json/.test(h), 'Bedrijfsgegevens voor Google (schema.org)', 'Helpt Google je bedrijf te begrijpen.');
  add(true, 'robots.txt en sitemap.xml', 'Worden automatisch gemaakt.');
  add(SITE_URL.startsWith('https://'), 'Beveiligde verbinding (https)', 'Zet SITE_URL op je echte https-adres.', true);
  add(!/localhost|onrender\.com/.test(SITE_URL), 'Eigen domeinnaam', 'Een eigen adres zoals enamourdecoration.nl scoort beter en is betrouwbaarder.', true);
  add(/href="tel:/.test(h), 'Telefoonnummer op de site', 'Een zichtbaar telefoonnummer helpt bij lokaal zoeken.', true);
  add(/\b(Antwerpen|Brussel|Gent|Rotterdam|Amsterdam|Den Haag|Utrecht|regio)\b/i.test(h), 'Regio of stad genoemd', 'Noem je werkgebied, bijv. "in Antwerpen en omstreken".', true);
  add(!!googleCode(), 'Gekoppeld aan Google Search Console', 'Maak een account op search.google.com/search-console, kies HTML-tag en plak de code bij Teksten → Google (SEO).', true);
  add(/FAQPage/.test(h), 'Veelgestelde vragen herkenbaar voor Google', 'Google kan je vragen en antwoorden direct in de zoekresultaten tonen.');
  const ok = checks.filter((c) => c.ok).length;
  return { score: Math.round((ok / checks.length) * 100), checks, title, desc, url: SITE_URL + '/' };
}

/* ---------- app ---------- */
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});
app.use(require('compression')());
app.use(express.json({ limit: '20kb' }));
app.use(express.text({ type: 'text/plain', limit: '4kb' }));

app.get('/', (req, res) => res.type('html').send(page()));
app.get('/index.html', (req, res) => res.redirect(301, '/'));
// Google Search Console: verificatiebestanden (google....html) uit de map verificatie
app.get(/^\/(google[0-9a-f]{8,32}\.html)$/, (req, res, next) => {
  const f = path.join(__dirname, 'verificatie', req.params[0]);
  require('fs').existsSync(f) ? res.type('html').sendFile(f) : next();
});
app.get('/robots.txt', (req, res) => res.type('text').send(`User-agent: *\nAllow: /\nDisallow: /beheer\nDisallow: /api/\nSitemap: ${SITE_URL}/sitemap.xml\n`));
app.get('/sitemap.xml', (req, res) => res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE_URL}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><priority>1.0</priority></url></urlset>`));
app.use('/img', express.static(path.join(PUB, 'img'), { maxAge: '30d' }));

// bezoek of klik registreren
app.post('/api/event', async (req, res) => {
  res.status(204).end();
  try {
    const ua = req.get('user-agent'); if (isBot(ua)) return;
    if (!limit('ev' + req.ip, 120, 60e3)) return;
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const type = b.type === 'click' ? 'click' : 'view';
    const now = Date.now();
    await db.run('INSERT INTO events(ts,day,type,name,path,ref,device,vid) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',
      [now, dayOf(now), type, str(b.name, 60), str(b.path, 120), type === 'view' ? refHost(str(b.ref, 300)) : '', device(ua), str(b.vid, 40)]);
  } catch (e) { console.error('event', e.message); }
});

// aanvraag via het formulier
app.post('/api/aanvraag', async (req, res) => {
  if (!limit('aa' + req.ip, 5, 600e3)) return res.status(429).json({ fout: 'Te veel aanvragen, probeer het later nog eens.' });
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // honeypot voor spam-robots
  const a = { naam: str(b.naam, 100), contact: str(b.contact, 150), soort: str(b.soort, 60), datum: str(b.datum, 20), gasten: str(b.gasten, 10), plaats: str(b.plaats, 150), wens: str(b.wens, 2000) };
  if (!a.naam || !a.contact) return res.status(400).json({ fout: 'Vul je naam en je telefoonnummer of e-mail in.' });
  try {
    const now = Date.now();
    const r = await db.run('INSERT INTO aanvragen(ts,naam,contact,soort,datum,gasten,plaats,wens) VALUES($1,$2,$3,$4,$5,$6,$7,$8)', [now, a.naam, a.contact, a.soort, a.datum, a.gasten, a.plaats, a.wens]);
    await db.run('INSERT INTO events(ts,day,type,name,path,ref,device,vid) VALUES($1,$2,$3,$4,$5,$6,$7,$8)', [now, dayOf(now), 'click', 'aanvraag-verstuurd', '/', '', device(req.get('user-agent')), str(b.vid, 40)]);
    mailNotify(a); pushNotify({ ...a, id: r.id });
    res.json({ ok: true, id: r.id });
  } catch (e) { console.error('aanvraag', e.message); res.status(500).json({ fout: 'Er ging iets mis. Stuur ons een bericht via Instagram.' }); }
});

/* ---------- beheer ---------- */
app.get('/beheer', (req, res) => { res.set({ 'X-Robots-Tag': 'noindex', 'Cache-Control': 'no-cache' }).type('html').send(brand(fs.readFileSync(path.join(__dirname, 'beheer.html'), 'utf8'))); });
app.post('/api/login', (req, res) => {
  if (!ADMIN_PASSWORD) return res.status(503).json({ fout: 'Er is nog geen wachtwoord ingesteld (ADMIN_PASSWORD).' });
  if (!limit('lg' + req.ip, 8, 900e3)) return res.status(429).json({ fout: 'Te vaak geprobeerd. Wacht een kwartier.' });
  const pw = Buffer.from(str(req.body?.wachtwoord, 200)); const ok = Buffer.from(ADMIN_PASSWORD);
  if (pw.length !== ok.length || !crypto.timingSafeEqual(pw, ok)) return res.status(401).json({ fout: 'Wachtwoord klopt niet.' });
  const secure = req.secure ? '; Secure' : '';
  res.set('Set-Cookie', `ed_admin=${makeToken()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${7 * 86400}${secure}`).json({ ok: true });
});
app.post('/api/logout', (req, res) => res.set('Set-Cookie', 'ed_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0').json({ ok: true }));
app.get('/api/admin/check', auth, (req, res) => res.json({ ok: true }));
app.get('/bewerk.js', (req, res) => res.set({ 'Cache-Control': 'no-cache', 'Content-Type': 'text/javascript; charset=utf-8' }).sendFile(path.join(__dirname, 'bewerk.js')));
app.get('/beheer-sw.js', (req, res) => res.set({ 'Cache-Control': 'no-cache', 'Content-Type': 'text/javascript; charset=utf-8' }).sendFile(path.join(__dirname, 'beheer-sw.js')));
app.get('/beheer.webmanifest', (req, res) => { const ic = imgOf('icoon'); res.type('application/manifest+json').send(JSON.stringify({ name: cfg('naam') + ' beheer', short_name: cfg('naam').split(' ')[0].slice(0, 12), start_url: '/beheer', scope: '/beheer', display: 'standalone', background_color: cfg('achtergrond'), theme_color: cfg('achtergrond'), icons: ic ? [{ src: ic, sizes: 'any', type: 'image/webp' }] : [{ src: '/img/app-192.png', sizes: '192x192', type: 'image/png' }, { src: '/img/app-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] })); });
app.get('/api/admin/push', auth, (req, res) => res.json({ key: webpush ? process.env.VAPID_PUBLIC : null }));
app.post('/api/admin/push', auth, async (req, res) => {
  const sub = req.body?.sub;
  if (!webpush || !sub || typeof sub.endpoint !== 'string' || !/^https:\/\//.test(sub.endpoint) || !sub.keys?.p256dh || !sub.keys?.auth) return res.status(400).json({ fout: 'Ongeldig' });
  const clean = JSON.stringify({ endpoint: sub.endpoint.slice(0, 1000), keys: { p256dh: String(sub.keys.p256dh).slice(0, 200), auth: String(sub.keys.auth).slice(0, 100) } });
  await db.run('DELETE FROM push_subs WHERE endpoint=$1', [sub.endpoint.slice(0, 1000)]);
  await db.all('INSERT INTO push_subs(endpoint, sub, ts) VALUES($1, $2, $3)', [sub.endpoint.slice(0, 1000), clean, Date.now()]);
  res.json({ ok: true });
});
app.post('/api/admin/push-test', auth, async (req, res) => res.json({ verstuurd: await pushAll({ title: 'Meldingen staan aan', body: 'Zo krijg je een melding als er een nieuwe aanvraag binnenkomt.', tag: 'test', url: '/beheer' }) }));

app.get('/api/admin/aanvragen', auth, async (req, res) => {
  res.json(await db.all('SELECT * FROM aanvragen ORDER BY id DESC LIMIT 500'));
});
app.patch('/api/admin/aanvragen/:id', auth, async (req, res) => {
  const id = Number(req.params.id); const b = req.body || {};
  if (b.status && ['nieuw', 'gelezen', 'in behandeling', 'geboekt', 'afgerond', 'geannuleerd'].includes(b.status)) await db.run('UPDATE aanvragen SET status=$1 WHERE id=$2', [b.status, id]);
  if (typeof b.notitie === 'string') await db.run('UPDATE aanvragen SET notitie=$1 WHERE id=$2', [str(b.notitie, 2000), id]);
  res.json({ ok: true });
});
app.delete('/api/admin/aanvragen/:id', auth, async (req, res) => { await db.run('DELETE FROM aanvragen WHERE id=$1', [Number(req.params.id)]); res.json({ ok: true }); });

app.get('/api/admin/stats', auth, async (req, res) => {
  const days = Math.min(365, Math.max(7, Number(req.query.dagen) || 30));
  const now = Date.now(); const list = [];
  for (let i = days - 1; i >= 0; i--) list.push(dayOf(now - i * 864e5));
  const from = list[0], today = list[list.length - 1], week = list.slice(-7)[0];
  const q = (sql, p) => db.all(sql, p);
  const [perDay, clicks, refs, devs, tot, aan, todayV, weekV] = await Promise.all([
    q(`SELECT day, COUNT(*) AS views, COUNT(DISTINCT vid) AS visitors FROM events WHERE type='view' AND day>=$1 GROUP BY day`, [from]),
    q(`SELECT name, COUNT(*) AS n FROM events WHERE type='click' AND day>=$1 GROUP BY name ORDER BY n DESC`, [from]),
    q(`SELECT ref, COUNT(*) AS n FROM events WHERE type='view' AND day>=$1 AND ref<>'' GROUP BY ref ORDER BY n DESC LIMIT 10`, [from]),
    q(`SELECT device, COUNT(DISTINCT vid) AS n FROM events WHERE type='view' AND day>=$1 GROUP BY device ORDER BY n DESC`, [from]),
    q(`SELECT COUNT(*) AS views, COUNT(DISTINCT vid) AS visitors FROM events WHERE type='view'`),
    q(`SELECT status, COUNT(*) AS n FROM aanvragen GROUP BY status`),
    q(`SELECT COUNT(*) AS views, COUNT(DISTINCT vid) AS visitors FROM events WHERE type='view' AND day=$1`, [today]),
    q(`SELECT COUNT(*) AS views, COUNT(DISTINCT vid) AS visitors FROM events WHERE type='view' AND day>=$1`, [week]),
  ]);
  const m = Object.fromEntries(perDay.map((r) => [r.day, r]));
  const N = (v) => Number(v || 0);
  res.json({
    dagen: list.map((d) => ({ dag: d, views: N(m[d]?.views), visitors: N(m[d]?.visitors) })),
    klikken: clicks.map((r) => ({ naam: r.name, n: N(r.n) })),
    bronnen: refs.map((r) => ({ bron: r.ref, n: N(r.n) })),
    apparaten: devs.map((r) => ({ apparaat: r.device, n: N(r.n) })),
    totaal: { views: N(tot[0]?.views), visitors: N(tot[0]?.visitors) },
    vandaag: { views: N(todayV[0]?.views), visitors: N(todayV[0]?.visitors) },
    week: { views: N(weekV[0]?.views), visitors: N(weekV[0]?.visitors) },
    aanvragen: Object.fromEntries(aan.map((r) => [r.status, N(r.n)])),
  });
});
/* ---------- media en instellingen ---------- */
app.get('/media/:id', async (req, res) => {
  const id = Number(req.params.id); if (!Number.isInteger(id)) return res.status(404).end();
  const r = (await db.all('SELECT type, data FROM media WHERE id=$1', [id]))[0];
  if (!r) return res.status(404).end();
  res.set({ 'Content-Type': r.type, 'Cache-Control': 'public, max-age=31536000, immutable' }).send(Buffer.from(r.data));
});
app.post('/api/admin/media', auth, express.raw({ type: ['image/webp', 'image/jpeg', 'image/png'], limit: '4mb' }), async (req, res) => {
  if (!Buffer.isBuffer(req.body) || req.body.length < 100) return res.status(400).json({ fout: 'Geen afbeelding ontvangen.' });
  const type = req.get('content-type').split(';')[0];
  const sig = req.body.subarray(0, 12).toString('latin1');
  const ok = (type === 'image/png' && sig.startsWith('\x89PNG')) || (type === 'image/jpeg' && req.body[0] === 0xff && req.body[1] === 0xd8) || (type === 'image/webp' && sig.startsWith('RIFF') && sig.slice(8, 12) === 'WEBP');
  if (!ok) return res.status(400).json({ fout: 'Dit bestand is geen geldige foto.' });
  const r = await db.run('INSERT INTO media(ts, type, data) VALUES($1, $2, $3)', [Date.now(), type, req.body]);
  res.json({ url: '/media/' + r.id });
});
let DEF_GAL = null;
function defaultGallery() {
  if (DEF_GAL) return DEF_GAL;
  const h = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
  try {
    const pics = JSON.parse(h.match(/const pics=CFG\.pics\|\|(\[[\s\S]*?\]\s*\]);/)[1]);
    const cats = Object.fromEntries(JSON.parse(h.match(/const cats=CFG\.cats\|\|(\[[\s\S]*?\]\]);/)[1]));
    DEF_GAL = pics.map(([f, titel, c]) => ({ src: `/img/${f}.webp`, titel, cat: cats[c] || '' }));
  } catch { DEF_GAL = []; }
  return DEF_GAL;
}
app.get('/api/admin/site', auth, (req, res) => res.json({
  velden: CFG_FIELDS.map(([key, label, groep]) => ({ key, label, groep, origineel: DEF[key], waarde: texts['cfg-' + key] ?? '' })),
  fotos: slots().map((s) => ({ ...s, url: imgOf(s.key) })),
  galerij: gallery() || defaultGallery(), galerijAangepast: !!gallery(),
}));
const validSrc = (u) => typeof u === 'string' && (/^\/media\/\d+$/.test(u) || /^\/img\/[\w-]+\.webp$/.test(u));
async function setText(k, v) {
  await db.run('DELETE FROM teksten WHERE k=$1', [k]);
  if (v == null || v === '') delete texts[k]; else { await db.all('INSERT INTO teksten(k, v) VALUES($1, $2)', [k, v]); texts[k] = v; }
}
app.put('/api/admin/site', auth, async (req, res) => {
  const b = req.body || {};
  for (const [k, v] of Object.entries(b.cfg || {})) {
    if (!(k in DEF) || typeof v !== 'string') continue;
    let val = v.replace(/\r/g, '').trim().slice(0, 2000);
    if (['accent', 'donker', 'achtergrond'].includes(k) && val && !isColor(val)) continue;
    if (val === DEF[k]) val = '';
    await setText('cfg-' + k, val);
  }
  const keys = new Set(slots().map((s) => s.key));
  for (const [k, v] of Object.entries(b.img || {})) if (keys.has(k) && (v === null || (typeof v === 'string' && /^\/media\/\d+$/.test(v)))) await setText('img-' + k, v);
  if (b.galerij === null) await setText('cfg-galerij', null);
  else if (Array.isArray(b.galerij)) {
    const g = b.galerij.filter((x) => x && validSrc(x.src)).slice(0, 80).map((x) => ({ src: x.src, titel: str(x.titel, 120), cat: str(x.cat, 40) }));
    await setText('cfg-galerij', g.length ? JSON.stringify(g) : null);
  }
  // opruimen: foto's die nergens meer gebruikt worden
  const used = new Set([...Object.entries(texts).filter(([k]) => k.startsWith('img-')).map(([, v]) => v), ...(gallery() || []).map((x) => x.src)]);
  const all = await db.all('SELECT id, ts FROM media');
  for (const m of all) if (!used.has('/media/' + m.id) && Date.now() - Number(m.ts) > 6 * 3600e3) await db.run('DELETE FROM media WHERE id=$1', [m.id]);
  pageCache = null; FIELDS = null;
  res.json({ ok: true });
});
app.get('/api/admin/seo', auth, (req, res) => res.json(seoCheck()));

app.get('/api/admin/teksten', auth, (req, res) => res.json(fields().map((f) => ({ key: f.key, groep: f.group, label: f.label, origineel: f.def, waarde: texts[f.key] ?? f.def }))));
app.put('/api/admin/teksten', auth, async (req, res) => {
  const b = req.body || {}; const known = new Map(fields().map((f) => [f.key, f]));
  let n = 0;
  for (const [k, v] of Object.entries(b)) {
    const f = known.get(k); if (!f || typeof v !== 'string') continue;
    const val = v.replace(/\r/g, '').trim().slice(0, 1500);
    if (!val || val === f.def) { await db.run('DELETE FROM teksten WHERE k=$1', [k]); delete texts[k]; }
    else { await db.run('DELETE FROM teksten WHERE k=$1', [k]); await db.all('INSERT INTO teksten(k, v) VALUES($1, $2)', [k, val]); texts[k] = val; }
    n++;
  }
  pageCache = null;
  res.json({ ok: true, opgeslagen: n });
});

const NOT_FOUND = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="color-scheme" content="only light"><title>Pagina niet gevonden | Enamour Decoration</title><link rel="icon" href="/img/logo-icoon.png"><link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500&family=Jost:wght@400;500&display=swap" rel="stylesheet">
<style>body{margin:0;min-height:100svh;display:grid;place-items:center;background:#faf6f0;color:#3a2e25;font:17px/1.6 Jost,system-ui,sans-serif;text-align:center;padding:24px}img{width:min(280px,70vw);height:auto}h1{font:500 clamp(34px,6vw,52px)/1.1 "Cormorant Garamond",serif;margin:18px 0 8px}p{color:#76665a;margin:0 0 26px}a{display:inline-flex;align-items:center;min-height:48px;padding:0 26px;border-radius:999px;background:#3a2e25;color:#faf6f0;text-decoration:none;font-weight:500}</style></head>
<body><main><img src="/img/logo-tekst.webp" alt="Enamour Decoration" width="700" height="255"><h1>Deze pagina bestaat niet</h1><p>Misschien is de link verouderd. Op de website vind je alles terug.</p><a href="/">Naar de website</a></main></body></html>`;
app.use((req, res) => res.status(404).type('html').send(brand(NOT_FOUND.replace('src="/img/logo-tekst.webp"', 'data-img="logo" src="/img/logo-tekst.webp"'))));

initDb().then(() => app.listen(PORT, () => {
  console.log(`${cfg('naam')} draait op ${SITE_URL} (database: ${process.env.DATABASE_URL ? 'Postgres' : 'SQLite'})`);
  if (!ADMIN_PASSWORD) console.warn('Let op: ADMIN_PASSWORD is niet ingesteld, de beheerpagina is uit.');
})).catch((e) => { console.error(e); process.exit(1); });
