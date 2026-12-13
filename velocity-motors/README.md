# VELOCITY MOTORS

A cinematic, fully client-side luxury automotive website. Velocity Motors is a **fictional company**, and every price is a clearly labelled **demonstration price**. The site uses no paid APIs or keys, and no real payments are processed.

## Run it

It's a static site with no build step. Serve the folder with any static server:

```bash
cd velocity-motors && python3 -m http.server 8080
```

Then open http://localhost:8080. Opening `index.html` directly from disk also works, because routing is hash-based and the scripts are classic scripts.

## Pages (hash routes)

| Route | What it is |
| --- | --- |
| `#/` | Cinematic homepage: loader, hero slideshow, pinned horizontal collection, scroll-zoom section, engine sounds |
| `#/inventory` | Search, sorting, marque/body/powertrain filters, price and power sliders, grid/list view |
| `#/vehicle/:id` | Detail page: specs, gallery + lightbox, performance bars, engine sound, finance calculator, viewing request |
| `#/configurator/:id` | Paint, wheels, rim finish, calipers, interior, packages; live SVG preview + animated price; save/share |
| `#/compare` | Up to 3 cars, best-value highlighting, radar chart, virtual 0–100 drag race |
| `#/about` | Showroom presentation: virtual showroom floor, story timeline, galleries map, team |
| `#/contact` | Validated demo form, concierge details, FAQ |
| `#/checkout/:id` | 5-step simulated reservation: build, details, handover date, demo card/bank deposit, confirmation (.ics + receipt download) |
| `#/garage` | Favourites, saved builds, reservations and enquiries (localStorage) |
| `#/credits`, `#/legal` | Photo attribution and demo notice |

## Photography

Real photographs are fetched **in the visitor's browser** from the free Wikipedia REST API (`/api/rest_v1/page/summary` and `/media-list`, no key needed). The site uses each car's Wikipedia article lead image and gallery, served by Wikimedia Commons. Results are cached in localStorage for 7 days. If the API can't be reached, every image slot falls back to an original vector "studio rendering" of the car, so the layout never breaks. Licences and authors are listed per file on the **Photo credits** page.

## Languages

The site opens in **Dutch** by default; the NL / EN switch sits in the header (and in the phone menu). The pages are written in English and `js/i18n.js` translates them in the browser: a dictionary for fixed text, patterns for text with numbers or names, and a MutationObserver for content added later. The choice is stored in localStorage (`vm.lang`). To add or fix a Dutch text, edit the dictionary in `js/i18n.js`.

## Extras

- Engine sounds synthesised live with the Web Audio API, one profile per powertrain (V8, V12, flat-6, W16)
- Command palette: `Ctrl/⌘ + K` or `/`
- Currency switcher (EUR / USD / GBP / CHF, indicative demo rates)
- Shareable configurator links (`?b=` build code)
- Custom cursor, magnetic buttons, 3D tilt cards, page-transition wipes, Lenis smooth scrolling
- Accessibility: skip link, focus trapping in dialogs, keyboard-operable option groups, `prefers-reduced-motion` support

## Files

```
index.html        app shell (loader, header, menu, palette, lightbox)
css/style.css     design system + all page styles
js/data.js        vehicles, options, showrooms
js/core.js        storage, photos, motion, sound
js/render.js      SVG car/wheel/interior renderer, shared templates
js/pages.js       home, inventory, vehicle, compare, about, contact, garage, credits
js/configurator.js
js/checkout.js
js/app.js         router, transitions, menu, palette, boot
```
