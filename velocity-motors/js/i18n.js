/* VELOCITY MOTORS — language layer (NL / EN).
   The site is authored in English. When Dutch is active, every text node and
   user-facing attribute is translated from the dictionary below, including
   content that pages insert later (watched with a MutationObserver).
   Long strings are matched on their first 60 characters. */
window.VM = window.VM || {};
(function () {
  const VM = window.VM;
  let lang = 'nl';
  try { lang = JSON.parse(localStorage.getItem('vm.lang')) || 'nl'; } catch (e) {}
  if (lang !== 'en') lang = 'nl';
  VM.lang = lang;
  VM.loc = () => (VM.lang === 'nl' ? 'nl-NL' : 'en-GB');
  document.documentElement.lang = lang;

  const key = (s) => (s.length > 60 ? s.slice(0, 60) : s);

  const D = {
    /* ---- navigation, shell ---- */
    'Skip to content': 'Naar inhoud',
    'Home': 'Home', 'Collection': 'Collectie', 'COLLECTION': 'COLLECTIE', 'The Collection': 'De collectie', 'The collection': 'De collectie',
    'Configurator': 'Configurator', 'Compare': 'Vergelijken', 'COMPARE': 'VERGELIJKEN', 'Showroom': 'Showroom', 'SHOWROOM': 'SHOWROOM',
    'Contact': 'Contact', 'CONTACT': 'CONTACT', 'My Garage': 'Mijn garage', 'MY GARAGE': 'MIJN GARAGE', 'Garage': 'Garage',
    'Credits': 'Credits', 'CREDITS': 'CREDITS', 'Legal': 'Juridisch', 'LEGAL': 'JURIDISCH', 'RESERVE': 'RESERVEREN', 'VEHICLE': 'AUTO',
    'NOT FOUND': 'NIET GEVONDEN', 'Not found': 'Niet gevonden', 'Vehicle': 'Auto', 'Reserve': 'Reserveren', 'Velocity': 'Velocity',
    'Menu': 'Menu', 'Open menu': 'Menu openen', 'Close menu': 'Menu sluiten', 'Primary': 'Hoofdmenu',
    'Search (Ctrl K)': 'Zoeken (Ctrl K)', 'My garage: favourites, builds and reservations': 'Mijn garage: favorieten, configuraties en reserveringen',
    'Currency': 'Valuta', 'Display currency': 'Valuta kiezen', 'Language': 'Taal',
    'View the collection': 'Bekijk de collectie', 'Private viewing': 'Privébezichtiging', 'Flagship': 'Hoofdvestiging', 'Concierge': 'Concierge', 'Status': 'Status',
    'Kade 1, Amsterdam (fictional)': 'Kade 1, Amsterdam (fictief)', 'Loading Velocity Motors': 'Velocity Motors laden',
    'Amsterdam showroom open now': 'Showroom Amsterdam nu open', 'Closed — opens 10:00': 'Gesloten — opent om 10:00',
    'Search vehicles and pages': 'Zoek auto’s en pagina’s', 'Search vehicles, pages, actions…': 'Zoek auto’s, pagina’s, acties…',
    'navigate': 'navigeren', 'open': 'openen', 'toggle': 'wisselen', 'ESC': 'ESC', 'Ctrl': 'Ctrl',
    'Close gallery': 'Galerij sluiten', 'Previous photo': 'Vorige foto', 'Next photo': 'Volgende foto', 'Close': 'Sluiten',
    'Back to top': 'Naar boven', '↑ Top': '↑ Boven', 'Scroll': 'Scroll', 'Scroll to content': 'Naar inhoud scrollen',
    'Velocity Motors home': 'Velocity Motors home', 'Clear': 'Wissen', 'Compare now': 'Nu vergelijken', 'Add one more': 'Voeg er nog één toe',
    'Remove vehicle': 'Auto verwijderen', 'Add a vehicle…': 'Voeg een auto toe…', 'Add to compare': 'Toevoegen aan vergelijking',
    'Save to favourites': 'Bewaren als favoriet', 'Page': 'Pagina', 'Action': 'Actie', 'Vehicles': 'Auto’s', 'Pages': 'Pagina’s',
    'No results': 'Geen resultaten',

    /* ---- footer ---- */
    'A fictional house of exceptional automobiles. Curated, certified and delivered with obsessive care.': 'Een fictief huis voor uitzonderlijke auto’s. Geselecteerd, gecertificeerd en afgeleverd met obsessieve zorg.',
    'Footer: collection': 'Footer: collectie', 'Footer: experience': 'Footer: beleving', 'Footer: house': 'Footer: huis',
    'Experience': 'Beleving', 'House': 'Het huis', 'About us': 'Over ons', 'Showrooms': 'Showrooms', 'Photo credits': 'Fotocredits',
    'Legal & demo notice': 'Juridisch & demo-melding', 'Your email for private allocations': 'Je e-mail voor privétoewijzingen',
    'Subscribe': 'Inschrijven', 'Your next chapter': 'Je volgende hoofdstuk', 'starts with a key.': 'begint met een sleutel.',
    '© 2026 Velocity Motors B.V. (fictional company). Demonstration website — no real sales or payments.': '© 2026 Velocity Motors B.V. (fictief bedrijf). Demonstratiewebsite — geen echte verkoop of betalingen.',
    'Please enter a valid email address.': 'Vul een geldig e-mailadres in.', 'Welcome to the private allocation list (demo).': 'Welkom op de privélijst (demo).',
    'Concierge line': 'Concierge-lijn', 'Enquiries': 'Vragen', 'Digital private office': 'Digitaal privékantoor',

    /* ---- home ---- */
    'Engineered': 'Pure', 'Emotion.': 'Emotie.', 'Engineered Emotion · Est. 2009': 'Pure emotie · Sinds 2009',
    'Eight of the most extraordinary automobiles on earth, curated by one house. Configure, compare and reserve — all in one cinematic experience.': 'Acht van de meest bijzondere auto’s ter wereld, geselecteerd door één huis. Configureer, vergelijk en reserveer — alles in één filmische beleving.',
    'Explore the collection': 'Ontdek de collectie', 'Configure yours': 'Stel de jouwe samen', 'Featured vehicles': 'Uitgelichte auto’s',
    'Choose featured vehicle': 'Kies uitgelichte auto', 'Now showing': 'Nu te zien', 'Discover': 'Ontdek',
    'We believe a great automobile is not transport. It is architecture in motion, a symphony of combustion and current, and the most personal object a person can own. Every car in our collection is hand-selected, certified and delivered like a premiere.': 'Wij geloven dat een grote auto geen vervoermiddel is. Het is architectuur in beweging, een symfonie van verbranding en stroom, en het meest persoonlijke object dat iemand kan bezitten. Elke auto in onze collectie is met de hand geselecteerd, gecertificeerd en afgeleverd als een première.',
    'The collection · 2025': 'De collectie · 2025', 'Eight icons.': 'Acht iconen.', 'One address.': 'Eén adres.', 'View all vehicles →': 'Alle auto’s bekijken →',
    'Configurator': 'Configurator', 'Make it unmistakably yours.': 'Maak hem onmiskenbaar van jou.',
    'Ten paint finishes, five wheel designs, bespoke interiors and performance packages. Watch your build — and its price — update in real time.': 'Tien lakkleuren, vijf velgontwerpen, interieurs op maat en performancepakketten. Zie je configuratie — en de prijs — live meeveranderen.',
    'Open the configurator': 'Open de configurator', 'Open configurator': 'Open configurator',
    'Acoustic signature': 'Geluidskarakter', 'Hear the collection.': 'Hoor de collectie.',
    'A real-time synthesised impression of each powertrain’s character — generated in your browser, no recordings. Headphones recommended.': 'Een live gesynthetiseerde indruk van het karakter van elke aandrijflijn — gegenereerd in je browser, geen opnames. Koptelefoon aanbevolen.',
    'Delivery, choreographed': 'Aflevering, tot in detail geregisseerd', 'Every handover,': 'Elke overdracht,', 'a private premiere.': 'een privépremière.',
    'Enclosed transport, a white-glove reveal and a delivery specialist who stays until you know every switch by heart.': 'Gesloten transport, een onthulling met witte handschoenen en een afleverspecialist die blijft tot je elke schakelaar kent.',
    'Beyond the sale.': 'Meer dan verkoop.', 'The Velocity standard': 'De Velocity-standaard',
    'Certified provenance': 'Gecertificeerde herkomst', 'A 240-point inspection, full service history and an independent paint-depth report for every car.': 'Een inspectie op 240 punten, volledige onderhoudshistorie en een onafhankelijk laklaagrapport voor elke auto.',
    'Global enclosed delivery': 'Wereldwijd gesloten transport', 'Climate-controlled transport to your door, anywhere in Europe.': 'Klimaatgeregeld transport tot aan je deur, overal in Europa.',
    'Bespoke financing': 'Financiering op maat', 'Tailored leasing and balloon structures, arranged by our in-house private office.': 'Lease- en slottermijnconstructies op maat, geregeld door ons eigen privékantoor.',
    'Track academy': 'Circuitacademie', 'Instructor-led circuit days at Zandvoort, Spa and Paul Ricard for every owner.': 'Circuitdagen met instructeur op Zandvoort, Spa en Paul Ricard voor elke eigenaar.',
    'Client stories': 'Klantverhalen', 'Previous story': 'Vorig verhaal', 'Next story': 'Volgend verhaal',
    '“They didn’t sell me a car. They choreographed the day I met it.”': '“Ze verkochten me geen auto. Ze regisseerden de dag dat ik hem ontmoette.”',
    '“The configurator session felt like commissioning a piece of haute couture.”': '“De configuratiesessie voelde als het laten maken van haute couture.”',
    '“Delivered to my door in Gstaad, enclosed, polished, and on the exact minute promised.”': '“Gesloten afgeleverd aan mijn deur in Gstaad, gepoetst en op de beloofde minuut.”',
    '· Collector, Rotterdam': '· Verzamelaar, Rotterdam', '· Architect, Lyon': '· Architect, Lyon', '· Founder, Zürich': '· Oprichter, Zürich',
    'Marques we represent': 'Merken die wij vertegenwoordigen', 'Legendary marques': 'Legendarische merken',
    'Virtual drag race': 'Virtuele dragrace', '0–100 km/h, simulated from published acceleration figures.': '0–100 km/u, gesimuleerd op basis van gepubliceerde acceleratiecijfers.',
    'Launch': 'Start', 'Reset': 'Opnieuw', 'Start engine': 'Motor starten', 'Stop engine': 'Motor stoppen', 'RPM ×10': 'TPM ×10',
    'Book a private viewing.': 'Boek een privébezichtiging.', 'Book a private viewing': 'Boek een privébezichtiging',
    'We prepare the car, the coffee and the quietest room in the house.': 'Wij zorgen voor de auto, de koffie en de stilste kamer van het huis.',
    'Browse the collection': 'Bekijk de collectie', 'Contact concierge': 'Contact met concierge',

    /* ---- inventory ---- */
    'Inventory · 8 vehicles': 'Aanbod · 8 auto’s', 'Choose your vehicle': 'Kies je auto',
    'Search, filter and sort our current allocation. All prices are clearly labelled demonstration prices.': 'Zoek, filter en sorteer ons huidige aanbod. Alle prijzen zijn duidelijk gemarkeerde demonstratieprijzen.',
    'Search vehicles': 'Auto’s zoeken', 'Search model, brand, engine…': 'Zoek op model, merk, motor…', 'Filters': 'Filters', 'Close filters': 'Filters sluiten',
    'Refine': 'Verfijnen', 'Reset all': 'Alles wissen', 'Reset filters': 'Filters wissen', 'Make': 'Merk', 'Body style': 'Carrosserie',
    'Powertrain': 'Aandrijving', 'Maximum demo price': 'Maximale demoprijs', 'Minimum power': 'Minimaal vermogen',
    'Favourites only': 'Alleen favorieten', 'Show results': 'Toon resultaten', 'Sort by': 'Sorteren op', 'Sort: Featured': 'Sorteren: uitgelicht',
    'Featured': 'Uitgelicht', 'Price: low to high': 'Prijs: laag naar hoog', 'Price: high to low': 'Prijs: hoog naar laag',
    'Power: highest first': 'Vermogen: hoogste eerst', '0–100: quickest first': '0–100: snelste eerst', 'Top speed: highest first': 'Topsnelheid: hoogste eerst',
    'Year: newest first': 'Bouwjaar: nieuwste eerst', 'View mode': 'Weergave', 'Grid view': 'Rasterweergave', 'List view': 'Lijstweergave',
    'No vehicles match': 'Geen auto’s gevonden', 'Try widening the price range or clearing a filter.': 'Verruim de prijsklasse of wis een filter.',
    'Coupé': 'Coupé', 'Estate': 'Stationwagen', 'Saloon': 'Sedan', 'SUV': 'SUV', 'Hypercar': 'Hypercar',
    'Plug-in Hybrid': 'Plug-inhybride', 'Petrol': 'Benzine', 'Mild Hybrid': 'Mild hybrid',
    'Available': 'Beschikbaar', 'Available now': 'Nu beschikbaar', 'Reserved': 'Gereserveerd', 'Last of one': 'Laatste exemplaar',
    'Demo price': 'Demoprijs', 'DEMO': 'DEMO', 'demo': 'demo', 'View': 'Bekijken', 'Details': 'Details',
    'hp': 'pk', 'km/h': 'km/u', 'sec': 'sec', 'rpm': 'tpm', 'Nm': 'Nm', 'min': 'min', 'days': 'dagen', 'hours': 'uur',
    'seconds to 100': 'seconden naar 100', 'km/h top speed': 'km/u topsnelheid', 'up to 3.600.000 €+': 'tot 3.600.000 €+',

    /* ---- vehicle page ---- */
    'Breadcrumb': 'Kruimelpad', 'Photo gallery': 'Fotogalerij', 'Gallery': 'Galerij', 'Overview': 'Overzicht',
    'Specifications': 'Specificaties', 'Technical data': 'Technische gegevens', 'Performance signature': 'Prestatieprofiel',
    'Performance vs. collection': 'Prestaties t.o.v. collectie', 'Radar chart comparing performance': 'Radardiagram van de prestaties',
    'Power': 'Vermogen', 'Torque': 'Koppel', 'Acceleration': 'Acceleratie', 'Top speed': 'Topsnelheid', 'V-max': 'V-max', 'Agility': 'Wendbaarheid',
    'Weight': 'Gewicht', 'Power-to-weight': 'Vermogen/gewicht', 'Engine': 'Motor', 'Cylinders': 'Cilinders', 'Displacement': 'Cilinderinhoud',
    'Max. power': 'Max. vermogen', 'Max. torque': 'Max. koppel', 'Transmission': 'Transmissie', 'Drivetrain': 'Aandrijving', 'Drive': 'Aandrijving',
    'Electric range': 'Elektrische actieradius', 'Consumption': 'Verbruik', 'Model year': 'Bouwjaar', 'Odometer': 'Kilometerstand',
    'Location': 'Locatie', 'Body': 'Carrosserie', 'Price': 'Prijs', 'Year': 'Jaar', 'Mileage': 'Kilometerstand', '0–100 km/h': '0–100 km/u',
    'All-wheel drive': 'Vierwielaandrijving', 'Rear-wheel drive': 'Achterwielaandrijving', 'AWD': 'AWD', 'RWD': 'RWD',
    'Figures based on manufacturer-published data; may vary by market and specification.': 'Cijfers gebaseerd op gegevens van de fabrikant; kunnen per markt en uitvoering verschillen.',
    'Highlights': 'Hoogtepunten', 'In detail.': 'In detail.', 'Wheel detail': 'Velgdetail', 'Wheel close-up': 'Velg van dichtbij',
    'Interior render': 'Interieurweergave', 'Studio render': 'Studioweergave', 'Studio': 'Studio',
    'Reserve now': 'Nu reserveren', 'Join waitlist': 'Op de wachtlijst', 'Request a viewing': 'Bezichtiging aanvragen', 'Request viewing': 'Bezichtiging aanvragen',
    'Configure': 'Configureren', 'Personalise in the configurator →': 'Personaliseer in de configurator →',
    'Demonstration price': 'Demonstratieprijs', 'Incl. VAT · demo only, not an offer': 'Incl. btw · alleen demo, geen aanbod', 'Incl.': 'Incl.',
    'Finance calculator': 'Financieringscalculator', 'Illustrative finance': 'Indicatieve financiering', 'Finance': 'Financiering',
    'Ownership, structured.': 'Eigendom, slim geregeld.', 'Explore an indicative balloon plan. Demonstration only — not a credit offer.': 'Bekijk een indicatief plan met slottermijn. Alleen demonstratie — geen kredietaanbod.',
    'Deposit': 'Aanbetaling', 'Term': 'Looptijd', 'Final balloon': 'Slottermijn', 'Est. monthly payment · 4.9% APR (demo)': 'Geschat maandbedrag · 4,9% JKP (demo)',
    'Private premiere': 'Privépremière', 'A private unveiling at your chosen gallery.': 'Een privéonthulling in de galerie van je keuze.',
    'Preferred date': 'Voorkeursdatum', 'Preferred gallery': 'Voorkeursgalerie', 'Name': 'Naam', 'Email': 'E-mail', 'Phone': 'Telefoon',
    'Viewing requested.': 'Bezichtiging aangevraagd.', 'Private viewing requested': 'Privébezichtiging aangevraagd',
    'You may also consider': 'Misschien ook interessant', 'Other vehicles': 'Andere auto’s',
    'Photos unavailable on this connection — studio rendering shown instead.': 'Foto’s niet beschikbaar op deze verbinding — studioweergave getoond.',
    'Source article:': 'Bronartikel:', 'Photo': 'Foto', 'Collection gallery': 'Collectiegalerij',
    'Factory photograph for reference (Wikimedia Commons). Your configuration is shown in the Exterior view.': 'Fabrieksfoto ter referentie (Wikimedia Commons). Jouw configuratie zie je in de weergave Exterieur.',
    'Sound': 'Geluid', 'V12 acoustic signature': 'V12-geluidskarakter', 'V8 acoustic signature': 'V8-geluidskarakter',
    'W16 acoustic signature': 'W16-geluidskarakter', 'Flat-6 acoustic signature': 'Boxer-6-geluidskarakter',
    'Web Audio is not supported in this browser.': 'Web Audio wordt niet ondersteund in deze browser.',
    'Ceramic brakes available': 'Keramische remmen leverbaar',

    /* car content */
    'The first V12 HPEV. Thunder, electrified.': 'De eerste V12 HPEV. Donder, geëlektrificeerd.',
    'Maranello’s most powerful road car, reimagined.': 'Maranello’s krachtigste straatauto, opnieuw uitgevonden.',
    'Born on the Nordschleife. Licensed for the road.': 'Geboren op de Nordschleife. Toegelaten op de weg.',
    'The estate that out-sprints supercars.': 'De stationwagen die supercars eruit sprint.',
    'Handcrafted by one engineer. Driven by you.': 'Met de hand gebouwd door één monteur. Gereden door jou.',
    'The most powerful M5 ever. Now electrified.': 'De krachtigste M5 ooit. Nu geëlektrificeerd.',
    'Effortless, everywhere.': 'Moeiteloos, overal.', 'Sixteen cylinders. One masterpiece.': 'Zestien cilinders. Eén meesterwerk.',
    'Sant’Agata’s new flagship marries a 9,500 rpm naturally aspirated V12 with three electric motors. The result: more than a thousand metric horsepower, all-wheel drive with torque vectoring, and a carbon “monofuselage” that rewrites what a Lamborghini can be.': 'Het nieuwe vlaggenschip uit Sant’Agata combineert een atmosferische V12 van 9.500 tpm met drie elektromotoren. Het resultaat: ruim duizend pk, vierwielaandrijving met torque vectoring en een koolstofvezel “monofuselage” die herdefinieert wat een Lamborghini kan zijn.',
    'The SF90 Stradale is Ferrari’s first series-production plug-in hybrid: a 780 cv V8 working with three electric motors for 1,000 cv, 0–200 km/h in 6.7 seconds and 25 km of silent, all-electric eDrive.': 'De SF90 Stradale is Ferrari’s eerste plug-inhybride in serieproductie: een V8 van 780 pk samen met drie elektromotoren voor 1.000 pk, 0–200 km/u in 6,7 seconden en 25 km stil, volledig elektrisch rijden.',
    'With a swan-neck rear wing taller than the roof and up to 860 kg of downforce at 285 km/h, the 992-generation GT3 RS is the most aerodynamically extreme 911 ever homologated — and its 9,000 rpm flat-six still sings.': 'Met een zwanenhals-achtervleugel hoger dan het dak en tot 860 kg downforce bij 285 km/u is de GT3 RS van de 992-generatie de aerodynamisch meest extreme 911 ooit — en zijn boxermotor van 9.000 tpm zingt nog altijd.',
    'Five seats, 1,680 litres of luggage space and 850 Nm of torque: the RS 6 Avant performance is the definitive everyday supercar, now with lighter 22-inch wheels and a sharper quattro sport differential.': 'Vijf zitplaatsen, 1.680 liter bagageruimte en 850 Nm koppel: de RS 6 Avant performance is dé supercar voor elke dag, nu met lichtere 22-inch velgen en een scherper quattro-sportdifferentieel.',
    'The new-generation AMG GT Coupé gains 2+2 seating, active rear-axle steering and AMG ACTIVE RIDE CONTROL — while the hand-built biturbo V8 in Affalterbach still carries the signature of the engineer who assembled it.': 'De nieuwe generatie AMG GT Coupé krijgt 2+2 zitplaatsen, actieve achterasbesturing en AMG ACTIVE RIDE CONTROL — terwijl de handgebouwde biturbo-V8 uit Affalterbach nog altijd de handtekening draagt van de monteur die hem bouwde.',
    'The seventh-generation M5 is the first with M HYBRID: a 4.4-litre V8 and an electric motor integrated into the transmission combine for 727 hp and 1,000 Nm — plus up to 67 km of pure electric range.': 'De zevende generatie M5 is de eerste met M HYBRID: een 4,4-liter V8 en een in de transmissie geïntegreerde elektromotor leveren samen 727 pk en 1.000 Nm — plus tot 67 km volledig elektrisch.',
    'The “Magic Carpet Ride” goes anywhere. Cullinan Series II refines Rolls-Royce’s all-terrain motor car with a new illuminated Pantheon grille, a full-width glass fascia and the hushed, 850 Nm V12 that defines effortlessness.': 'De “Magic Carpet Ride” gaat overal heen. De Cullinan Series II verfijnt de terreinwagen van Rolls-Royce met een nieuwe verlichte Pantheon-grille, een glazen dashboard over de volle breedte en de fluisterstille V12 van 850 Nm die moeiteloosheid definieert.',
    'Built in Molsheim around a 1,600 PS, quad-turbocharged W16, the Chiron Super Sport extends the body by 25 cm for low drag and an electronically limited 440 km/h. One of the final examples of the W16 era.': 'Gebouwd in Molsheim rond een W16 met vier turbo’s en 1.600 pk. De Chiron Super Sport is 25 cm langer voor minder luchtweerstand en haalt een elektronisch begrensde 440 km/u. Een van de laatste exemplaren uit het W16-tijdperk.',
    '1,015 CV combined output': '1.015 pk systeemvermogen', 'Carbon fibre monofuselage': 'Koolstofvezel monofuselage', '13 drive-mode combinations': '13 rijmodus-combinaties',
    'Transverse 8-speed DCT': 'Dwarsgeplaatste 8-traps DCT', '1,000 cv system output': '1.000 pk systeemvermogen', '0–200 km/h in 6.7 s': '0–200 km/u in 6,7 s',
    '25 km electric range': '25 km elektrische actieradius', 'eManettino drive modes': 'eManettino-rijmodi', '860 kg downforce at 285 km/h': '860 kg downforce bij 285 km/u',
    'DRS-style active rear wing': 'Actieve achtervleugel met DRS', '9,000 rpm redline': 'Toerenbegrenzer op 9.000 tpm', 'Adjustable track suspension': 'Verstelbare circuitophanging',
    '850 Nm from 2,300 rpm': '850 Nm vanaf 2.300 tpm', 'quattro sport differential': 'quattro-sportdifferentieel', 'Up to 1,680 L load space': 'Tot 1.680 L laadruimte',
    'Hand-built AMG V8': 'Handgebouwde AMG V8', 'Active rear-axle steering': 'Actieve achterasbesturing', '2+2 seating': '2+2 zitplaatsen',
    '727 hp / 1,000 Nm': '727 pk / 1.000 Nm', 'Up to 67 km electric range': 'Tot 67 km elektrisch bereik', 'M xDrive with 2WD mode': 'M xDrive met 2WD-modus',
    'Integral Active Steering': 'Integral Active Steering', 'Planar suspension system': 'Planar-veersysteem', 'Starlight Headliner': 'Sterrenhemel',
    'Viewing Suite rear seats': 'Viewing Suite-achterstoelen', '850 Nm at 1,600 rpm': '850 Nm bij 1.600 tpm', '1,600 PS quad-turbo W16': '1.600 pk W16 met vier turbo’s',
    '440 km/h (limited)': '440 km/u (begrensd)', 'Longtail aerodynamics': 'Longtail-aerodynamica', 'Hand-assembled in Molsheim': 'Met de hand gebouwd in Molsheim',
    '6.5 L naturally aspirated V12 + 3 electric motors': '6,5 L atmosferische V12 + 3 elektromotoren', '4.0 L twin-turbo V8 + 3 electric motors': '4,0 L biturbo V8 + 3 elektromotoren',
    '4.0 L naturally aspirated flat-six': '4,0 L atmosferische zescilinder boxer', '4.0 L twin-turbo V8 TFSI, 48 V mild hybrid': '4,0 L biturbo V8 TFSI, 48 V mild hybrid',
    '4.0 L twin-turbo V8 (one man, one engine)': '4,0 L biturbo V8 (one man, one engine)', '4.4 L twin-turbo V8 + electric motor (M HYBRID)': '4,4 L biturbo V8 + elektromotor (M HYBRID)',
    '6.75 L twin-turbo V12': '6,75 L biturbo V12', '8.0 L quad-turbo W16': '8,0 L W16 met vier turbo’s', '4.0 L twin-turbo V8': '4,0 L biturbo V8', '4.4 L twin-turbo V8': '4,4 L biturbo V8',
    '8-speed dual-clutch': '8-traps dubbele koppeling', '7-speed dual-clutch': '7-traps dubbele koppeling', '7-speed PDK': '7-traps PDK', '8-speed tiptronic': '8-traps tiptronic',
    '9-speed AMG SPEEDSHIFT MCT': '9-traps AMG SPEEDSHIFT MCT', '8-speed M Steptronic': '8-traps M Steptronic', '8-speed automatic (satellite-aided)': '8-traps automaat (satellietgestuurd)',
    '440 km/h (electronically limited)': '440 km/u (elektronisch begrensd)', 'Flat-6': 'Boxer-6',
    '11.86 L/100 km (WLTP, weighted)': '11,86 L/100 km (WLTP, gewogen)', '6.1 L/100 km (WLTP, weighted)': '6,1 L/100 km (WLTP, gewogen)', '1.7 L/100 km (WLTP, weighted)': '1,7 L/100 km (WLTP, gewogen)',
    '13.4 L/100 km (WLTP)': '13,4 L/100 km (WLTP)', '12.2 L/100 km (WLTP)': '12,2 L/100 km (WLTP)', '14.1 L/100 km (WLTP)': '14,1 L/100 km (WLTP)',
    '15.7 L/100 km (WLTP)': '15,7 L/100 km (WLTP)', '22.5 L/100 km (WLTP)': '22,5 L/100 km (WLTP)',

    /* ---- configurator ---- */
    'Configuration options': 'Configuratie-opties', 'Your build': 'Jouw configuratie', 'Your build · demo price': 'Jouw configuratie · demoprijs',
    'Choose model': 'Kies model', 'Exterior': 'Exterieur', 'Interior': 'Interieur', 'Wheel': 'Velg', 'Preview view': 'Weergave',
    'Lighting environment': 'Belichting', 'Dawn': 'Ochtend', 'Night': 'Nacht', 'Paint': 'Lak', 'Preview paint colour': 'Voorbeeld lakkleur',
    'Wheels': 'Velgen', 'Wheel finish': 'Velgafwerking', 'Brake calipers': 'Remklauwen', 'Packages': 'Pakketten', 'Summary': 'Overzicht',
    'Save': 'Opslaan', 'Save build': 'Configuratie opslaan', 'Copy link': 'Link kopiëren', 'Share': 'Delen', 'Reserve this build': 'Deze configuratie reserveren',
    'build': 'configuratie', 'this build': 'deze configuratie', 'None': 'Geen', 'Included': 'Inbegrepen', 'Factory colour': 'Fabriekskleur',
    'Solid': 'Uni', 'Metallic': 'Metallic', 'Pearl': 'Parelmoer', 'Tri-coat': 'Drielaags', 'Chroma': 'Chroma', 'Matte': 'Mat',
    'Black': 'Zwart', 'Electric Blue': 'Elektrisch blauw', 'Racing Red': 'Racerood', 'Signal Yellow': 'Signaalgeel', 'Acid Green': 'Zuurgroen',
    'Gloss Black': 'Hoogglans zwart', 'Hyper Silver': 'Hyperzilver', 'Satin Bronze': 'Satijnbrons', 'Polished Titan': 'Gepolijst titanium',
    'Black calipers': 'Zwarte remklauwen', 'Electric Blue calipers': 'Elektrisch blauwe remklauwen', 'Racing Red calipers': 'Racerode remklauwen',
    'Signal Yellow calipers': 'Signaalgele remklauwen', 'Acid Green calipers': 'Zuurgroene remklauwen', 'calipers': 'remklauwen',
    'Exterior Carbon Package': 'Exterieur-carbonpakket', 'Carbon-Ceramic Brakes': 'Carbon-keramische remmen', 'Reference Sound System': 'Referentie-geluidssysteem',
    'Front-Axle Lift System': 'Liftsysteem vooras', 'Track Telemetry Suite': 'Circuit-telemetriepakket',
    'Visible-weave carbon splitter, mirror caps, diffuser and side blades.': 'Splitter, spiegelkappen, diffuser en zijblades in zichtcarbon.',
    'Fade-free braking with 25 kg less unsprung mass.': 'Fadingvrij remmen met 25 kg minder onafgeveerde massa.',
    '21 speakers, 1,800 W, tuned to the cabin acoustics.': '21 speakers, 1.800 W, afgestemd op de akoestiek van het interieur.',
    'Raises the nose by 40 mm with GPS memory for 1,000 locations.': 'Tilt de neus 40 mm op, met GPS-geheugen voor 1.000 locaties.',
    'Lap timer, 4K cameras and live data export for circuit days.': 'Rondetijdmeter, 4K-camera’s en live data-export voor circuitdagen.',
    '1,340 hand-woven fibre-optic stars above the cabin.': '1.340 met de hand geweven glasvezelsterren boven het interieur.',
    'carbon trim': 'carbon afwerking', 'wood trim': 'houten afwerking', 'aluminium trim': 'aluminium afwerking', 'contrast stitching': 'contrastnaden',
    'LEATHER · STITCH': 'LEER · NAAD', 'CARBON TRIM': 'CARBON AFWERKING', 'packages': 'pakketten', 'package': 'pakket',
    'Build saved to My Garage': 'Configuratie opgeslagen in Mijn garage', 'Configuration reset': 'Configuratie teruggezet',
    'Shareable link copied to clipboard': 'Deelbare link gekopieerd', 'Build': 'Configuratie',

    /* ---- compare ---- */
    'Compare vehicles': 'Auto’s vergelijken', 'Side by side': 'Naast elkaar', 'Choose up to three vehicles. The strongest figure in each row lights up.': 'Kies maximaal drie auto’s. Het sterkste cijfer in elke rij licht op.',
    'Specification comparison': 'Vergelijking van specificaties', 'Vehicle 1': 'Auto 1', 'Vehicle 2': 'Auto 2', 'Vehicle 3': 'Auto 3', 'Choose': 'Kies',
    'Compare holds up to three vehicles. Remove one first.': 'Je kunt maximaal drie auto’s vergelijken. Verwijder er eerst één.',

    /* ---- about / showroom ---- */
    'About Velocity Motors': 'Over Velocity Motors', 'The house of Velocity': 'Het huis van Velocity', 'A house built on obsession.': 'Een huis gebouwd op obsessie.',
    'Since 2009 we have connected discerning drivers with automobiles that make the pulse quicken — from our flagship on the Amsterdam waterfront to Monaco, London and Dubai.': 'Sinds 2009 brengen we veeleisende rijders samen met auto’s die je hart sneller laten kloppen — vanuit ons vlaggenschip aan het Amsterdamse water tot Monaco, Londen en Dubai.',
    'Our story': 'Ons verhaal',
    'Velocity was founded by two former racing engineers who were tired of showrooms that felt like waiting rooms. So we built galleries instead: quiet, theatrical spaces where light, sound and craftsmanship are composed around a single machine.': 'Velocity werd opgericht door twee voormalige race-ingenieurs die genoeg hadden van showrooms die als wachtkamers voelden. Dus bouwden we galeries: stille, theatrale ruimtes waar licht, geluid en vakmanschap rond één enkele machine zijn gecomponeerd.',
    'Virtual showroom': 'Virtuele showroom', 'Step onto the floor.': 'Stap de vloer op.',
    'Hover a bay to illuminate it. Each car rests on a turntable under 4,000 K museum lighting.': 'Beweeg over een plek om hem te verlichten. Elke auto staat op een draaiplateau onder museumlicht van 4.000 K.',
    'Bay 01': 'Plek 01', 'Bay 02': 'Plek 02', 'Bay 03': 'Plek 03', 'Bay 04': 'Plek 04',
    'Sixteen years at full throttle.': 'Zestien jaar vol gas.', 'Founded in Amsterdam': 'Opgericht in Amsterdam',
    'Two engineers, one converted warehouse, three cars.': 'Twee ingenieurs, één verbouwd pakhuis, drie auto’s.',
    'Our Monaco gallery opens beside the Grand Prix circuit.': 'Onze galerie in Monaco opent naast het Grand Prix-circuit.',
    'Track Academy launches': 'Start van de Track Academy', 'Owner programmes at Zandvoort and Spa-Francorchamps.': 'Eigenaarsprogramma’s op Zandvoort en Spa-Francorchamps.',
    'Mayfair & Dubai': 'Mayfair & Dubai', 'Two new galleries and a dedicated hypercar concierge.': 'Twee nieuwe galeries en een eigen hypercar-concierge.',
    'The electrified era': 'Het elektrische tijdperk', 'Specialist certification for high-voltage performance cars.': 'Specialistische certificering voor hoogvolt-sportauto’s.',
    'Four addresses. One standard.': 'Vier adressen. Eén standaard.', 'Curators, not salespeople.': 'Curatoren, geen verkopers.', 'The people': 'De mensen',
    'Co-founder & CEO': 'Medeoprichter & CEO', 'Co-founder & Technical Director': 'Medeoprichter & technisch directeur', 'Head of Hypercar Concierge': 'Hoofd hypercar-concierge',
    'Before you ask.': 'Voordat je het vraagt.', 'FAQ': 'Veelgestelde vragen',
    'Are the prices real?': 'Zijn de prijzen echt?', 'No. Every price on this website is a clearly labelled demonstration price. Velocity Motors is a fictional company and nothing here is an offer for sale.': 'Nee. Elke prijs op deze website is een duidelijk gemarkeerde demonstratieprijs. Velocity Motors is een fictief bedrijf en niets hier is een verkoopaanbod.',
    'Can I reserve a car online?': 'Kan ik online een auto reserveren?', 'Yes — in this demo you can walk through a complete simulated reservation with a demo deposit. No payment is ever processed and no card data leaves your browser.': 'Ja — in deze demo doorloop je een volledige gesimuleerde reservering met een demo-aanbetaling. Er wordt nooit betaald en er verlaten geen kaartgegevens je browser.',
    'Do you deliver internationally?': 'Leveren jullie internationaal?', 'In our fictional universe: yes, enclosed delivery to 48 countries with a white-glove handover.': 'In ons fictieve universum: ja, gesloten levering naar 48 landen met een overdracht met witte handschoenen.',
    'Where do the photographs come from?': 'Waar komen de foto’s vandaan?', 'Where is my data stored?': 'Waar worden mijn gegevens bewaard?',
    'Favourites, saved builds, reservations and enquiries are stored only in your browser’s local storage. Clear them anytime from My Garage.': 'Favorieten, opgeslagen configuraties, reserveringen en vragen worden alleen lokaal in je browser bewaard. Wis ze op elk moment via Mijn garage.',
    'Photographs are loaded live from Wikipedia / Wikimedia Commons via their free public API and remain the work of their respective authors — see Photo credits.': 'Foto’s worden live geladen van Wikipedia / Wikimedia Commons via hun gratis openbare API en blijven het werk van hun makers — zie Fotocredits.',
    'Showroom impressions': 'Impressies van de showroom', 'Gallery collection': 'Galeriecollectie', 'Handover lounge': 'Afleverlounge',
    'Track academy paddock': 'Paddock van de circuitacademie', 'The W16 room': 'De W16-zaal', 'The Amsterdam gallery': 'De galerie in Amsterdam',
    'Gallery collection — Velocity House, Amsterdam.': 'Galeriecollectie — Velocity House, Amsterdam.', 'Velocity House, Amsterdam · Gallery collection': 'Velocity House, Amsterdam · Galeriecollectie',
    'Galleries': 'Galeries', 'Kindred spirits.': 'Verwante zielen.', 'Mon–Sat 10:00–19:00': 'Ma–za 10:00–19:00', 'Mon–Sat 09:30–18:30': 'Ma–za 09:30–18:30',
    'Daily 10:00–20:00': 'Dagelijks 10:00–20:00', 'Sun–Thu 10:00–22:00': 'Zo–do 10:00–22:00', 'Sheikh Zayed Rd 100 (fictional), Dubai': 'Sheikh Zayed Rd 100 (fictief), Dubai',
    'London': 'Londen', 'Munich': 'München', 'Amsterdam showroom': 'Showroom Amsterdam', 'Monaco showroom': 'Showroom Monaco', 'London showroom': 'Showroom Londen',
    'Munich showroom': 'Showroom München', 'Stuttgart showroom': 'Showroom Stuttgart', 'Affalterbach showroom': 'Showroom Affalterbach', 'Molsheim showroom': 'Showroom Molsheim',

    /* ---- contact ---- */
    'Let’s talk.': 'Laten we praten.', 'Private viewings, test drives, trade-ins or simply a question — our concierge replies within one business hour (demo).': 'Privébezichtigingen, proefritten, inruil of gewoon een vraag — onze concierge antwoordt binnen één werkuur (demo).',
    'What can we help with?': 'Waarmee kunnen we helpen?', 'Test drive': 'Proefrit', 'Trade-in valuation': 'Inruiltaxatie', 'Something else': 'Iets anders',
    'Full name *': 'Volledige naam *', 'Email *': 'E-mail *', 'Phone *': 'Telefoon *', 'Message *': 'Bericht *', 'Vehicle of interest': 'Auto van interesse',
    'No preference': 'Geen voorkeur', 'Tell us about the car of your dreams…': 'Vertel ons over de auto van je dromen…', 'Jane Doe': 'Jan Jansen',
    'I agree that Velocity Motors may contact me about this enquiry. (Demo — nothing is sent.)': 'Ik ga ermee akkoord dat Velocity Motors contact met mij opneemt over deze vraag. (Demo — er wordt niets verzonden.)',
    'Send enquiry': 'Vraag versturen', 'Within 24 h': 'Binnen 24 u', 'Please check the highlighted fields.': 'Controleer de gemarkeerde velden.',
    'Please enter your name.': 'Vul je naam in.', 'Please write at least 10 characters.': 'Schrijf minstens 10 tekens.', 'Please enter a valid phone number.': 'Vul een geldig telefoonnummer in.',
    'Please accept to continue.': 'Ga akkoord om verder te gaan.', 'Please confirm.': 'Bevestig dit.', 'Please choose a date.': 'Kies een datum.', 'Required.': 'Verplicht.',
    'Enter a valid email.': 'Vul een geldig e-mailadres in.', 'Enter a valid phone number.': 'Vul een geldig telefoonnummer in.', 'Enter a future date.': 'Kies een datum in de toekomst.',
    'Thank you, Jane.': 'Bedankt, Jane.', 'Reference': 'Referentie', 'Amsterdam — Velocity House': 'Amsterdam — Velocity House',
    'Monaco — Velocity Riviera': 'Monaco — Velocity Riviera', 'London — Velocity Mayfair': 'Londen — Velocity Mayfair', 'Dubai — Velocity Desert': 'Dubai — Velocity Desert',

    /* ---- garage ---- */
    'Favourites, saved configurations, reservations and enquiries — stored privately in your browser.': 'Favorieten, opgeslagen configuraties, reserveringen en vragen — privé bewaard in je browser.',
    'Favourites': 'Favorieten', 'Saved builds': 'Opgeslagen configuraties', 'Reservations': 'Reserveringen', 'Messages': 'Berichten', 'Enquiries & viewings': 'Vragen & bezichtigingen',
    'No favourites yet': 'Nog geen favorieten', 'Tap the heart on any vehicle to keep it here.': 'Tik op het hartje bij een auto om hem hier te bewaren.',
    'No saved builds': 'Geen opgeslagen configuraties', 'Design your car in the configurator and save it here.': 'Ontwerp je auto in de configurator en bewaar hem hier.',
    'No reservations': 'Geen reserveringen', 'Reserve a vehicle with our simulated checkout — no real payment involved.': 'Reserveer een auto via onze gesimuleerde checkout — zonder echte betaling.',
    'No enquiries': 'Geen vragen', 'Messages you send through the contact form appear here.': 'Berichten die je via het contactformulier stuurt, verschijnen hier.',
    'Delete': 'Verwijderen', 'Cancel reservation': 'Reservering annuleren', 'Clear all local data': 'Alle lokale gegevens wissen', 'Saved on this device': 'Opgeslagen op dit apparaat',
    'Confirmed': 'Bevestigd', 'Cancelled': 'Geannuleerd', 'Build deleted': 'Configuratie verwijderd', 'Local data cleared': 'Lokale gegevens gewist',
    'Reservation cancelled — demo deposit released': 'Reservering geannuleerd — demo-aanbetaling vrijgegeven', 'View in My Garage': 'Bekijk in Mijn garage',

    /* ---- checkout ---- */
    'DEMO CHECKOUT': 'DEMO-CHECKOUT', 'Simulated reservation': 'Gesimuleerde reservering', 'Select a car to begin a demo reservation. No real payment is ever taken.': 'Kies een auto om een demoreservering te starten. Er wordt nooit echt betaald.',
    'Order summary': 'Besteloverzicht', 'Handover': 'Overdracht', 'Your details': 'Jouw gegevens', 'Back': 'Terug', 'Back to vehicle': 'Terug naar auto',
    'Continue to details': 'Verder naar gegevens', 'Continue to handover': 'Verder naar overdracht', 'Continue to deposit': 'Verder naar aanbetaling',
    'Vehicle (demo price)': 'Auto (demoprijs)', 'Delivery': 'Levering', 'Total (demo)': 'Totaal (demo)', 'Refundable deposit due today': 'Terugbetaalbare aanbetaling vandaag',
    'Refundable deposit': 'Terugbetaalbare aanbetaling', 'Demo deposit': 'Demo-aanbetaling', 'Velocity Care · 3 years': 'Velocity Care · 3 jaar',
    'Scheduled maintenance, tyres and 24/7 roadside concierge.': 'Gepland onderhoud, banden en 24/7 pechhulp-concierge.',
    'First name *': 'Voornaam *', 'Last name *': 'Achternaam *', 'Address *': 'Adres *', 'City *': 'Plaats *', 'Country': 'Land',
    'Netherlands': 'Nederland', 'Belgium': 'België', 'Germany': 'Duitsland', 'France': 'Frankrijk', 'United Kingdom': 'Verenigd Koninkrijk',
    'Switzerland': 'Zwitserland', 'United Arab Emirates': 'Verenigde Arabische Emiraten', 'Other': 'Anders',
    'Collect at the gallery': 'Ophalen in de galerie', 'Enclosed home delivery': 'Gesloten levering aan huis', 'Remote configuration and enclosed delivery to 48 countries.': 'Configuratie op afstand en gesloten levering naar 48 landen.',
    'Door-to-door in 48 countries with GPS-tracked, climate-controlled transport.': 'Van deur tot deur in 48 landen met klimaatgeregeld transport en GPS-tracking.',
    'Handover date': 'Overdrachtsdatum', 'Date': 'Datum', 'Time': 'Tijd', 'Gallery': 'Galerie',
    'Payment method': 'Betaalmethode', 'Card': 'Kaart', 'CARD': 'KAART', 'Bank transfer': 'Bankoverschrijving', 'Card number': 'Kaartnummer', 'Card holder': 'Kaarthouder',
    'Name on card': 'Naam op kaart', 'Expiry (MM/YY)': 'Vervaldatum (MM/JJ)', 'Expires': 'Geldig tot', 'MM/YY': 'MM/JJ', 'CVC': 'CVC', 'JANE DOE': 'JANE DOE',
    'Simulated card for demonstration purposes only.': 'Gesimuleerde kaart, alleen voor demonstratie.', 'No real payment is processed. Use test card': 'Er wordt niet echt betaald. Gebruik testkaart',
    ', any future date, any CVC.': ', een datum in de toekomst en een willekeurige CVC.', 'Enter a valid card number (try 4242 4242 4242 4242).': 'Vul een geldig kaartnummer in (probeer 4242 4242 4242 4242).',
    '3 or 4 digits.': '3 of 4 cijfers.', 'Beneficiary': 'Begunstigde', 'IBAN': 'IBAN', 'Amount': 'Bedrag', 'This IBAN is not real. Do not transfer money.': 'Dit IBAN is niet echt. Maak geen geld over.',
    'I understand this is a demonstration and no payment will be taken.': 'Ik begrijp dat dit een demonstratie is en dat er niets wordt afgeschreven.',
    'Secure your allocation with a fully refundable demo deposit of': 'Leg je toewijzing vast met een volledig terugbetaalbare demo-aanbetaling van',
    'Confirm reservation (demo)': 'Reservering bevestigen (demo)', 'Running 3-D Secure check (simulated)…': '3-D Secure-controle uitvoeren (gesimuleerd)…',
    'Contacting issuing bank…': 'Contact met de uitgevende bank…', 'Reservation confirmed (demo)': 'Reservering bevestigd (demo)', 'It’s yours, Jane.': 'Hij is van jou, Jane.',
    'Time until handover': 'Tijd tot de overdracht', 'Add to calendar': 'Toevoegen aan agenda', 'Download confirmation': 'Bevestiging downloaden', 'Continue browsing': 'Verder kijken',
    'Your personal delivery specialist calls to finalise specification.': 'Je persoonlijke afleverspecialist belt om de specificatie af te ronden.',
    'Demonstration only. No contract is formed and no money is charged.': 'Alleen demonstratie. Er komt geen contract tot stand en er wordt niets afgeschreven.',
    'Today': 'Vandaag', 'Now': 'Nu', 'Next →': 'Volgende →', '← Previous': '← Vorige', 'Step': 'Stap',
    'Mon': 'ma', 'Tue': 'di', 'Wed': 'wo', 'Thu': 'do', 'Fri': 'vr', 'Sat': 'za', 'Sun': 'zo',

    /* ---- legal / credits / 404 ---- */
    'Demo notice': 'Demo-melding', 'Please read': 'Lees dit', 'Velocity Motors is a fictional company.': 'Velocity Motors is een fictief bedrijf.',
    'This website is a design and engineering demonstration. No vehicles are for sale, no contracts can be formed and no payments are processed.': 'Deze website is een ontwerp- en techniekdemonstratie. Er zijn geen auto’s te koop, er kunnen geen contracten worden gesloten en er worden geen betalingen verwerkt.',
    'All prices are': 'Alle prijzen zijn', 'demonstration prices': 'demonstratieprijzen',
    'for illustration only. Specifications are based on publicly available manufacturer figures and may be inaccurate or vary by market.': 'en alleen ter illustratie. Specificaties zijn gebaseerd op openbare cijfers van fabrikanten en kunnen onnauwkeurig zijn of per markt verschillen.',
    'All people and companies on this website are fictional.': 'Alle personen en bedrijven op deze website zijn fictief.',
    'Addresses, phone numbers, email addresses and people shown are fictional. The': 'Getoonde adressen, telefoonnummers, e-mailadressen en personen zijn fictief. Het domein',
    'domain is reserved and cannot receive email.': 'is gereserveerd en kan geen e-mail ontvangen.',
    'Brand and model names are trademarks of their respective owners and are used here only to identify the vehicles. This site is not affiliated with, endorsed by or sponsored by any manufacturer.': 'Merk- en modelnamen zijn handelsmerken van hun eigenaars en worden hier alleen gebruikt om de auto’s aan te duiden. Deze site is niet verbonden aan, goedgekeurd of gesponsord door een fabrikant.',
    'The simulated checkout never transmits card data; inputs stay in your browser and only a masked summary is stored locally. Please do not enter real card numbers — use the provided test number 4242 4242 4242 4242.': 'De gesimuleerde checkout verstuurt nooit kaartgegevens; invoer blijft in je browser en alleen een gemaskeerde samenvatting wordt lokaal bewaard. Vul geen echte kaartnummers in — gebruik het testnummer 4242 4242 4242 4242.',
    'Vehicle photographs are fetched at runtime from the free Wikipedia REST API (no API key) and hosted by Wikimedia Commons. Each image remains the work of its author and is used under the licence shown on its Commons page.': 'Autofoto’s worden live opgehaald via de gratis Wikipedia REST API (zonder API-sleutel) en gehost door Wikimedia Commons. Elke afbeelding blijft het werk van de maker en wordt gebruikt onder de licentie op de Commons-pagina.',
    'Live photographs are loaded from Wikimedia Commons when your connection allows it.': 'Live foto’s worden van Wikimedia Commons geladen als je verbinding dat toelaat.',
    'Attribution': 'Naamsvermelding', 'Velocity Motors B.V. (fictional)': 'Velocity Motors B.V. (fictief)',
    'Error 404': 'Fout 404', 'Off the racing line.': 'Van de ideale lijn geraakt.', 'The page you were looking for has taken a different exit.': 'De pagina die je zocht heeft een andere afslag genomen.',
    'Return home': 'Terug naar home', 'Open': 'Openen', 'Value': 'Waarde', 'Show': 'Toon', 'Marque': 'Merk', 'Full inventory': 'Volledig aanbod', 'Search, filter': 'Zoeken, filteren', '& compare': '& vergelijken', 'PS at the summit': 'pk aan de top', 'Bespoke Commissions': 'Maatwerkopdrachten', 'Email address': 'E-mailadres', 'View collection': 'Bekijk collectie', 'Collect at gallery': 'Ophalen in de galerie', 'Find a vehicle': 'Zoek een auto',
  };

  /* dynamic strings: [regex, replacement] */
  const P = [
    [/^(\d+) of (\d+) vehicles$/, '$1 van $2 auto’s'], [/^of (\d+) vehicles$/, 'van $1 auto’s'], [/^Inventory · (\d+) vehicles$/, 'Aanbod · $1 auto’s'],
    [/^Show (\d+) results?$/, 'Toon $1 resultaten'], [/^Show (\d+) result$/, 'Toon $1 resultaat'], [/^(\d+) months$/, '$1 maanden'],
    [/^(.+) added to compare$/, '$1 toegevoegd aan vergelijking'], [/^(.+) removed from favourites$/, '$1 verwijderd uit favorieten'],
    [/^(.+) saved to your garage$/, '$1 bewaard in je garage'], [/^Prices now shown in (\w+) \(indicative demo rates\)$/, 'Prijzen nu in $1 (indicatieve demokoersen)'],
    [/^Add (.+) to compare$/, '$1 toevoegen aan vergelijking'], [/^Remove (.+) from compare$/, '$1 verwijderen uit vergelijking'],
    [/^View (.+)$/, '$1 bekijken'], [/^(.+) studio rendering$/, '$1 studioweergave'], [/^Play synthesised engine sound of (.+)$/, 'Speel het gesynthetiseerde motorgeluid van $1 af'],
    [/^Open photo (\d+) of (\d+)$/, 'Foto $1 van $2 openen'], [/^(\d[\d.,]*) hp per tonne$/, '$1 pk per ton'],
    [/^A browser-synthesised impression of the (.+) — cold start, two blips and a full rev to ([\d.,]+) rpm\.$/, (m, e, r) => `Een in de browser gesynthetiseerde indruk van de ${tr(e)} — koude start, twee tikjes gas en vol optrekken tot ${r} tpm.`],
    [/^or approx\. (.+)\/mo \(illustrative\)$/, 'of ca. $1/mnd (indicatief)'], [/^Pay (.+) \(demo\)$/, 'Betaal $1 (demo)'],
    [/^Enquiry received — ref (.+)$/, 'Vraag ontvangen — ref $1'], [/^Reference (.+)$/, 'Referentie $1'], [/^Reservation (VMR-.+)$/, 'Reservering $1'],
    [/^Configurator · (.+)$/, 'Configurator · $1'], [/^Reservation · (.+)$/, 'Reservering · $1'], [/^saved (.+)$/, 'bewaard $1'],
    [/^Studio profile · (.+)$/, (m, c) => 'Studioprofiel · ' + c], [/^Downloaded (.+)$/, '$1 gedownload'],
    [/^It’s yours, (.+)\.$/, 'Hij is van jou, $1.'], [/^Thank you, (.+)\.$/, 'Bedankt, $1.'],
    [/^Your (.+) is reserved \(demo\)\. A confirmation would be sent to (.+)\.$/, 'Je $1 is gereserveerd (demo). Een bevestiging zou naar $2 worden gestuurd.'],
    [/^Your private viewing enquiry has been received\. In a real showroom, a concierge would now reply to (.+) within the hour\. \(Demo — nothing was sent\.\)$/, 'Je aanvraag voor een privébezichtiging is ontvangen. In een echte showroom zou een concierge binnen het uur antwoorden op $1. (Demo — er is niets verzonden.)'],
    [/^Our (.+) concierge will confirm (.+) by email \(demo\)\.$/, (m, c, d) => `Onze concierge in ${tr(c)} bevestigt ${d} per e-mail (demo).`],
    [/^Deposit authorised \(simulated\) · (.+)$/, 'Aanbetaling geautoriseerd (gesimuleerd) · $1'],
    [/^Generated (.+)$/, 'Aangemaakt $1'], [/^Opens (.+)$/, 'Opent $1'], [/^\+(.+) €$/, '+$1 €'],
    [/^(\d+) packages?$/, (m, n) => n + (n === '1' ? ' pakket' : ' pakketten')],
    [/^([\d.,]+) hp(\b.*)$/, '$1 pk$2'], [/^(.*\d) km\/h(.*)$/, '$1 km/u$2'],
    [/^(.+), (Solid|Metallic|Pearl|Tri-coat|Chroma|Matte)$/, (m, a, b) => a + ', ' + tr(b)],
    [/^(.+″) in (.+)$/, (m, a, b) => a + ' in ' + tr(b)],
    [/^(.+\.)\s(\+[\d.,]+\s€)$/, (m, a, b) => tr(a) + ' ' + b],
    [/^Interior: (.+)$/, (m, v) => 'Interieur: ' + tr(v)],
  ];

  const memo = new Map();
  const segs = (s, sep) => { const p = s.split(sep); if (p.length < 2) return null; const out = p.map(x => tr(x)); return out.join(sep); };
  function tr(s) {
    if (VM.lang !== 'nl' || !s) return s;
    const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); const core = m[2];
    if (!core || !/[A-Za-z]/.test(core)) return s;
    if (memo.has(core)) return m[1] + memo.get(core) + m[3];
    let out = DK.get(key(core));
    if (out === undefined) for (const [re, rep] of P) { if (re.test(core)) { out = core.replace(re, rep); break; } }
    if (out === undefined && core.includes(' · ')) out = segs(core, ' · ');
    if (out === undefined && /^[^:]{2,30}: ./.test(core)) { const i = core.indexOf(': '); const a = DK.get(key(core.slice(0, i))); if (a) out = a + ': ' + tr(core.slice(i + 2)); }
    if (out === undefined && core.includes(' — ')) { const r = segs(core, ' — '); if (r !== core) out = r; }
    if (out === undefined) out = core;
    memo.set(core, out);
    return m[1] + out + m[3];
  }
  const DK = new Map(Object.entries(D).map(([k, v]) => [key(k), v]));
  VM.t = tr;

  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  const written = new WeakMap();
  const SKIP = /^(SCRIPT|STYLE|TEXTAREA|CODE)$/;
  const doText = (n) => {
    if (written.get(n) === n.data) return;
    const p = n.parentNode; if (!p || SKIP.test(p.nodeName) || (p.closest && p.closest('[data-no-i18n]'))) return;
    const t = tr(n.data); if (t !== n.data) n.data = t; written.set(n, n.data);
  };
  const doEl = (el) => {
    for (const a of ATTRS) { const v = el.getAttribute(a); if (v) { const t = tr(v); if (t !== v) el.setAttribute(a, t); } }
    if (el.nodeName === 'INPUT' && (el.type === 'submit' || el.type === 'button') && el.value) el.value = tr(el.value);
  };
  VM.i18n = {
    apply(root) {
      if (VM.lang !== 'nl' || !root) return;
      if (root.nodeType === 3) return doText(root);
      if (root.nodeType !== 1 || (root.closest && root.closest('[data-no-i18n]'))) return;
      doEl(root);
      root.querySelectorAll('[placeholder],[aria-label],[title],[alt],input[type=submit]').forEach(doEl);
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
      while ((n = w.nextNode())) doText(n);
    },
    set(l) { try { localStorage.setItem('vm.lang', JSON.stringify(l)); } catch (e) {} location.reload(); },
  };

  /* translate the static shell early and watch everything inserted later */
  const start = () => {
    document.querySelectorAll('[data-lang]').forEach(b => {
      b.classList.toggle('is-on', b.dataset.lang === VM.lang); b.setAttribute('aria-pressed', b.dataset.lang === VM.lang);
      b.addEventListener('click', () => { if (b.dataset.lang !== VM.lang) VM.i18n.set(b.dataset.lang); });
    });
    if (VM.lang !== 'nl') return;
    VM.i18n.apply(document.body);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') { if (ATTRS.includes(m.attributeName)) doEl(m.target); }
        else m.addedNodes.forEach(n => VM.i18n.apply(n));
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
