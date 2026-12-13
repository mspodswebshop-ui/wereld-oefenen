/* VELOCITY MOTORS — pages */
(function () {
  const VM = window.VM; const $ = VM.$, $$ = VM.$$;
  VM.pages = {};
  const maxOf = (k) => Math.max(...VM.cars.map(c => c[k]));
  const minOf = (k) => Math.min(...VM.cars.map(c => c[k]));

  const pageHero = (eyebrow, title, sub, car, idx = 0) => `
    <section class="phero">
      <div class="phero__bg">${car ? `<div class="phero__img" data-parallax="0.12" data-scale="1.2">${VM.photo(car, idx, 1920, 'photo--cover', { eager: true })}</div>` : ''}<div class="phero__shade"></div></div>
      <div class="container phero__content">
        <p class="eyebrow" data-reveal>${eyebrow}</p>
        <h1 class="display display--xl" data-split>${title}</h1>
        ${sub ? `<p class="lead" data-reveal style="--d:200ms">${sub}</p>` : ''}
      </div>
    </section>`;

  /* =========================================================== HOME */
  const heroCars = ['bugatti-chiron', 'lamborghini-revuelto', 'ferrari-sf90-stradale', 'porsche-911-gt3-rs'].map(VM.car);
  VM.pages.home = {
    title: 'Velocity',
    render() {
      const hc = heroCars;
      return `
      <section class="hero" aria-label="Featured vehicles">
        <div class="hero__slides">
          ${hc.map((c, i) => `<div class="hero__slide ${i === 0 ? 'is-active' : ''}" data-slide="${i}">
            <div class="hero__img" data-parallax="0.18" data-scale="1.12">${VM.photo(c, 0, 1920, 'photo--cover', { eager: i === 0 })}</div>
          </div>`).join('')}
          <div class="hero__shade"></div>
          <div class="hero__streaks" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
          <div class="grain" aria-hidden="true"></div>
        </div>
        <div class="hero__content container">
          <p class="eyebrow hero__eyebrow"><span class="line"></span> Amsterdam · Monaco · London · Dubai</p>
          <h1 class="hero__title">
            <span class="hero__row"><span>Engineered</span></span>
            <span class="hero__row"><span><em>Emotion.</em></span></span>
          </h1>
          <p class="hero__lead">Eight of the most extraordinary automobiles on earth, curated by one house. Configure, compare and reserve — all in one cinematic experience.</p>
          <div class="btn-row hero__cta">
            <a class="btn btn--primary" href="#/inventory" data-magnetic>Explore the collection</a>
            <a class="btn btn--ghost" href="#/configurator" data-magnetic>Configure yours</a>
          </div>
        </div>
        <div class="hero__dock container">
          <div class="hero__now">
            <small>Now showing</small>
            <a href="#/vehicle/${hc[0].id}" class="hero__now-name" id="heroName">${hc[0].brand} <b>${hc[0].model}</b></a>
            <div class="hero__now-specs" id="heroSpecs"><span>${VM.num(hc[0].hp)} hp</span><span>${VM.num(hc[0].accel, 1)}s 0–100</span><span>${hc[0].top} km/h</span></div>
          </div>
          <div class="hero__dots" role="tablist" aria-label="Choose featured vehicle">
            ${hc.map((c, i) => `<button role="tab" aria-selected="${i === 0}" class="hero__dot ${i === 0 ? 'is-active' : ''}" data-go="${i}" aria-label="${c.brand} ${c.model}"><span>0${i + 1}</span><i><b></b></i></button>`).join('')}
          </div>
          <button class="scroll-cue" data-scroll-to="#intro" aria-label="Scroll to content"><span></span>Scroll</button>
        </div>
      </section>

      <section class="marquee" aria-label="Marques we represent">
        <div class="marquee__track">${[0, 1].map(() => VM.brands.map(b => `<span>${b}</span><i>✦</i>`).join('')).join('')}</div>
      </section>

      <section class="intro container" id="intro">
        <p class="eyebrow" data-reveal>The house of Velocity</p>
        <p class="intro__text" data-scrub>We believe a great automobile is not transport. It is architecture in motion, a symphony of combustion and current, and the most personal object a person can own. Every car in our collection is hand-selected, certified and delivered like a premiere.</p>
        <div class="stats">
          <div class="stat" data-reveal><b data-count="8">0</b><span>Legendary marques</span></div>
          <div class="stat" data-reveal style="--d:100ms"><b data-count="1600">0</b><span>PS at the summit</span></div>
          <div class="stat" data-reveal style="--d:200ms"><b data-count="440">0</b><span>km/h top speed</span></div>
          <div class="stat" data-reveal style="--d:300ms"><b data-count="2.4" data-dec="1">0</b><span>seconds to 100</span></div>
        </div>
      </section>

      <section class="hs" data-hscroll aria-label="The collection">
        <div class="hs__sticky">
          <div class="hs__head container">
            <div><p class="eyebrow">The collection · 2025</p><h2 class="display">Eight icons.<br><em>One address.</em></h2></div>
            <div class="hs__progress" aria-hidden="true"><i></i></div>
          </div>
          <div class="hs__track">
            ${VM.cars.map((c, i) => `<a class="hs__panel" href="#/vehicle/${c.id}" style="--accent:${c.accent}">
              <div class="hs__img">${VM.photo(c, 0, 1280, 'photo--cover')}</div>
              <div class="hs__info">
                <span class="hs__num">${String(i + 1).padStart(2, '0')}</span>
                <p class="eyebrow">${c.brand}</p>
                <h3>${c.model}</h3>
                <p class="hs__tag">${c.tagline}</p>
                <div class="hs__specs"><span><b>${VM.num(c.hp)}</b> hp</span><span><b>${VM.num(c.accel, 1)}</b> s</span><span><b class="price" data-eur="${c.price}">${VM.money(c.price)}</b> demo</span></div>
              </div>
            </a>`).join('')}
            <a class="hs__panel hs__panel--end" href="#/inventory">
              <div><p class="eyebrow">Full inventory</p><h3>Search, filter<br>&amp; compare</h3><span class="btn btn--ghost">View all vehicles →</span></div>
            </a>
          </div>
        </div>
      </section>

      <section class="zoomsec" aria-label="Private premiere">
        <div class="zoomsec__frame" data-zoom-scroll>
          ${VM.photo(VM.car('rolls-royce-cullinan'), 0, 1920, 'photo--cover')}
          <div class="zoomsec__shade"></div>
          <div class="zoomsec__text container">
            <p class="eyebrow">Delivery, choreographed</p>
            <h2 class="display display--xl">Every handover,<br><em>a private premiere.</em></h2>
            <p class="lead">Enclosed transport, a white-glove reveal and a delivery specialist who stays until you know every switch by heart.</p>
          </div>
        </div>
      </section>

      <section class="cfgteaser container">
        <div class="cfgteaser__text">
          <p class="eyebrow" data-reveal>Configurator</p>
          <h2 class="display" data-split>Make it unmistakably yours.</h2>
          <p class="lead" data-reveal>Ten paint finishes, five wheel designs, bespoke interiors and performance packages. Watch your build — and its price — update in real time.</p>
          <div class="swatches" role="radiogroup" aria-label="Preview paint colour" data-reveal>
            ${VM.options.paint.slice(0, 7).map((p, i) => `<button class="swatch ${i === 2 ? 'is-on' : ''}" role="radio" aria-checked="${i === 2}" style="--c:${p.hex}" data-teaser-paint="${p.hex}" aria-label="${p.name}"></button>`).join('')}
          </div>
          <a class="btn btn--primary" href="#/configurator" data-magnetic>Open the configurator</a>
        </div>
        <div class="cfgteaser__stage" id="teaserStage" data-reveal>
          <div class="stage-floor"></div>
          <div id="teaserCar">${VM.carSVG(VM.car('ferrari-sf90-stradale'), { paint: '#1f6fff', wheel: 'y', rim: '#16181c', caliper: '#f7c600', spin: false })}</div>
        </div>
      </section>

      <section class="soundsec">
        <div class="container">
          <div class="soundsec__head">
            <p class="eyebrow" data-reveal>Acoustic signature</p>
            <h2 class="display" data-split>Hear the collection.</h2>
            <p class="lead" data-reveal>A real-time synthesised impression of each powertrain’s character — generated in your browser, no recordings. Headphones recommended.</p>
          </div>
          <div class="soundgrid">
            ${VM.cars.map((c, i) => `<button class="soundbtn" data-sound="${c.id}" data-reveal style="--d:${i * 50}ms; --accent:${c.accent}" aria-label="Play synthesised engine sound of ${c.brand} ${c.model}">
              <span class="soundbtn__cyl">${c.cylinders}</span>
              <span class="soundbtn__name">${c.brand}<b>${c.model}</b></span>
              <span class="soundbtn__bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
            </button>`).join('')}
          </div>
          <div class="tachline" aria-hidden="true"><div class="tachline__fill" id="homeTach"></div><span id="homeRpm">0 rpm</span></div>
        </div>
      </section>

      <section class="services container">
        <div class="services__head"><p class="eyebrow" data-reveal>The Velocity standard</p><h2 class="display" data-split>Beyond the sale.</h2></div>
        <div class="services__grid">
          ${[
            ['01', 'Certified provenance', 'A 240-point inspection, full service history and an independent paint-depth report for every car.'],
            ['02', 'Global enclosed delivery', 'Door-to-door in 48 countries with GPS-tracked, climate-controlled transport.'],
            ['03', 'Bespoke financing', 'Tailored leasing and balloon structures, arranged by our in-house private office.'],
            ['04', 'Track academy', 'Instructor-led circuit days at Zandvoort, Spa and Paul Ricard for every owner.'],
          ].map((s, i) => `<article class="service" data-reveal style="--d:${i * 90}ms" data-tilt><span>${s[0]}</span><h3>${s[1]}</h3><p>${s[2]}</p></article>`).join('')}
        </div>
      </section>

      <section class="quotes" aria-label="Client stories">
        <div class="container">
          <p class="eyebrow" data-reveal>Client stories</p>
          <div class="quotes__stage" id="quotes">
            ${VM.testimonials.map((t, i) => `<figure class="quote ${i === 0 ? 'is-active' : ''}"><blockquote>“${t.quote}”</blockquote><figcaption><b>${t.name}</b> · ${t.role}</figcaption></figure>`).join('')}
          </div>
          <div class="quotes__nav"><button class="icon-btn" data-quote="-1" aria-label="Previous story">←</button><button class="icon-btn" data-quote="1" aria-label="Next story">→</button></div>
        </div>
      </section>`;
    },
    mount(el) {
      // hero slideshow
      let cur = 0; const slides = $$('.hero__slide', el); const dots = $$('.hero__dot', el);
      const go = (n) => {
        cur = (n + slides.length) % slides.length;
        slides.forEach((s, i) => s.classList.toggle('is-active', i === cur));
        dots.forEach((d, i) => { d.classList.toggle('is-active', i === cur); d.setAttribute('aria-selected', i === cur); });
        const c = heroCars[cur]; const name = $('#heroName', el);
        name.classList.remove('is-in'); void name.offsetWidth;
        name.innerHTML = `${c.brand} <b>${c.model}</b>`; name.href = '#/vehicle/' + c.id; name.classList.add('is-in');
        $('#heroSpecs', el).innerHTML = `<span>${VM.num(c.hp)} hp</span><span>${VM.num(c.accel, 1)}s 0–100</span><span>${c.top} km/h</span>`;
      };
      dots.forEach(d => d.addEventListener('click', () => { go(+d.dataset.go); restart(); }));
      let timer; const restart = () => { clearInterval(timer); if (!VM.reduced) timer = setInterval(() => go(cur + 1), 6500); };
      restart();
      this._cleanup = () => clearInterval(timer);

      // teaser paint
      $$('[data-teaser-paint]', el).forEach(b => b.addEventListener('click', () => {
        $$('[data-teaser-paint]', el).forEach(x => { x.classList.remove('is-on'); x.setAttribute('aria-checked', 'false'); });
        b.classList.add('is-on'); b.setAttribute('aria-checked', 'true');
        $('#teaserCar', el).innerHTML = VM.carSVG(VM.car('ferrari-sf90-stradale'), { paint: b.dataset.teaserPaint, wheel: 'y', rim: '#16181c', caliper: '#f7c600', spin: true });
      }));

      // sound
      $$('[data-sound]', el).forEach(b => b.addEventListener('click', () => {
        const car = VM.car(b.dataset.sound);
        const wasPlaying = b.classList.contains('is-playing');
        VM.engine.stop();
        $$('[data-sound]', el).forEach(x => x.classList.remove('is-playing'));
        if (wasPlaying) return;
        setTimeout(() => {
          b.classList.add('is-playing');
          VM.engine.start(car, (rpm, peak, done) => {
            const f = $('#homeTach'); if (!f) return;
            f.style.transform = `scaleX(${done ? 0 : rpm / 10000})`;
            $('#homeRpm').textContent = done ? '0 rpm' : VM.num(Math.round(rpm / 10) * 10) + ' rpm';
            if (done) b.classList.remove('is-playing');
          });
        }, VM.engine.playing ? 250 : 0);
      }));

      // quotes
      let q = 0; const qs = $$('.quote', el);
      const showQ = (n) => { q = (n + qs.length) % qs.length; qs.forEach((x, i) => x.classList.toggle('is-active', i === q)); };
      $$('[data-quote]', el).forEach(b => b.addEventListener('click', () => showQ(q + +b.dataset.quote)));
      const qt = setInterval(() => showQ(q + 1), 7000);
      const prev = this._cleanup; this._cleanup = () => { prev(); clearInterval(qt); VM.engine.stop(); };
    },
    unmount() { this._cleanup && this._cleanup(); },
  };

  /* =========================================================== INVENTORY */
  VM.pages.inventory = {
    title: 'Collection',
    render(params, query) {
      const maxP = Math.ceil(maxOf('price') / 100000) * 100000;
      return `
      ${pageHero('Inventory · ' + VM.cars.length + ' vehicles', 'The Collection', 'Search, filter and sort our current allocation. All prices are clearly labelled demonstration prices.', VM.car('lamborghini-revuelto'))}
      <section class="inv container">
        <div class="inv__bar">
          <label class="search">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>
            <span class="visually-hidden">Search vehicles</span>
            <input type="search" id="invSearch" placeholder="Search model, brand, engine…" value="${VM.esc(query.q || '')}">
          </label>
          <label class="select"><span class="visually-hidden">Sort by</span>
            <select id="invSort">
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="hp-desc">Power: highest first</option>
              <option value="accel-asc">0–100: quickest first</option>
              <option value="top-desc">Top speed: highest first</option>
              <option value="year-desc">Year: newest first</option>
            </select>
          </label>
          <div class="seg" role="group" aria-label="View mode">
            <button class="is-on" data-view="grid" aria-pressed="true" aria-label="Grid view"><svg viewBox="0 0 24 24"><rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/></svg></button>
            <button data-view="list" aria-pressed="false" aria-label="List view"><svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg></button>
          </div>
          <button class="btn btn--ghost btn--sm inv__filter-toggle" id="filterToggle" aria-expanded="false" aria-controls="filters">Filters</button>
        </div>
        <div class="filters__backdrop" id="filterBackdrop" hidden></div>
        <div class="inv__layout">
          <aside class="filters" id="filters" aria-label="Filters" data-lenis-prevent>
            <div class="filters__head"><h2>Refine</h2><button class="link-btn" id="filterReset">Reset all</button><button class="filters__close" id="filterClose" aria-label="Close filters">✕</button></div>
            <fieldset><legend>Marque</legend>
              ${VM.brands.map(b => `<label class="check"><input type="checkbox" name="brand" value="${b}" ${query.brand === b ? 'checked' : ''}><span></span>${b}<em>${VM.cars.filter(c => c.brand === b).length}</em></label>`).join('')}
            </fieldset>
            <fieldset><legend>Body style</legend><div class="chips">
              ${VM.bodies.map(b => `<label class="chipcheck"><input type="checkbox" name="body" value="${b}" ${query.body === b ? 'checked' : ''}><span>${b}</span></label>`).join('')}
            </div></fieldset>
            <fieldset><legend>Powertrain</legend><div class="chips">
              ${VM.powertrains.map(b => `<label class="chipcheck"><input type="checkbox" name="power" value="${b}"><span>${b}</span></label>`).join('')}
            </div></fieldset>
            <fieldset><legend>Maximum demo price <output id="priceOut"></output></legend>
              <input type="range" id="priceMax" min="100000" max="${maxP}" step="10000" value="${maxP}" aria-describedby="priceOut">
            </fieldset>
            <fieldset><legend>Minimum power <output id="hpOut"></output></legend>
              <input type="range" id="hpMin" min="0" max="1600" step="25" value="0">
            </fieldset>
            <fieldset><legend>Show</legend>
              <label class="toggle"><input type="checkbox" id="onlyAvail"><span></span>Available now</label>
              <label class="toggle"><input type="checkbox" id="onlyFav" ${query.fav ? 'checked' : ''}><span></span>Favourites only</label>
            </fieldset>
            <button class="btn btn--primary filters__apply" id="filterApply">Show results</button>
          </aside>
          <div class="inv__results">
            <p class="inv__count" id="invCount" aria-live="polite"></p>
            <div class="grid" id="invGrid"></div>
            <div class="empty" id="invEmpty" hidden>
              <h3>No vehicles match</h3><p>Try widening the price range or clearing a filter.</p>
              <button class="btn btn--ghost btn--sm" id="emptyReset">Reset filters</button>
            </div>
          </div>
        </div>
      </section>`;
    },
    mount(el) {
      const g = $('#invGrid', el); const s = $('#invSearch', el); const sort = $('#invSort', el);
      const pm = $('#priceMax', el), hp = $('#hpMin', el);
      const apply = () => {
        const q = s.value.trim().toLowerCase();
        const brands = $$('input[name=brand]:checked', el).map(i => i.value);
        const bodies = $$('input[name=body]:checked', el).map(i => i.value);
        const pw = $$('input[name=power]:checked', el).map(i => i.value);
        const favs = VM.favs.all();
        $('#priceOut', el).textContent = 'up to ' + VM.money(+pm.value) + (+pm.value >= +pm.max ? '+' : '');
        $('#hpOut', el).textContent = +hp.value ? VM.num(+hp.value) + ' hp' : 'any';
        let list = VM.cars.filter(c => {
          const hay = `${c.brand} ${c.model} ${c.engine} ${c.body} ${c.powertrain} ${c.cylinders} ${c.location}`.toLowerCase();
          return (!q || q.split(/\s+/).every(t => hay.includes(t)))
            && (!brands.length || brands.includes(c.brand))
            && (!bodies.length || bodies.includes(c.body))
            && (!pw.length || pw.includes(c.powertrain))
            && (+pm.value >= +pm.max || c.price <= +pm.value)
            && c.hp >= +hp.value
            && (!$('#onlyAvail', el).checked || c.status !== 'Reserved')
            && (!$('#onlyFav', el).checked || favs.includes(c.id));
        });
        const [k, dir] = sort.value.split('-');
        if (k !== 'featured') list.sort((a, b) => (a[k] - b[k]) * (dir === 'asc' ? 1 : -1));
        g.innerHTML = list.map((c, i) => VM.card(c, i)).join('');
        $('#invCount', el).innerHTML = `<b>${list.length}</b> of ${VM.cars.length} vehicles`;
        $('#invEmpty', el).hidden = list.length > 0;
        const active = brands.length + bodies.length + pw.length + (+pm.value < +pm.max) + (+hp.value > 0) + $('#onlyAvail', el).checked + $('#onlyFav', el).checked;
        $('#filterToggle', el).innerHTML = 'Filters' + (active ? ` <b class="count">${active}</b>` : '');
        $('#filterApply', el).textContent = `Show ${list.length} result${list.length === 1 ? '' : 's'}`;
        VM.hydratePhotos(g); VM.observe(g); VM.bindTilt(g);
      };
      this._apply = apply;
      el.addEventListener('input', (e) => { if (e.target.closest('.filters, .inv__bar')) apply(); });
      el.addEventListener('change', (e) => { if (e.target.closest('.filters, .inv__bar')) apply(); });
      const reset = () => {
        s.value = ''; sort.value = 'featured';
        $$('.filters input[type=checkbox]', el).forEach(i => (i.checked = false));
        pm.value = pm.max; hp.value = 0; apply();
      };
      $('#filterReset', el).addEventListener('click', reset);
      $('#emptyReset', el).addEventListener('click', reset);
      $$('[data-view]', el).forEach(b => b.addEventListener('click', () => {
        $$('[data-view]', el).forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
        g.classList.toggle('grid--list', b.dataset.view === 'list');
      }));
      const ft = $('#filterToggle', el); const fb = $('#filterBackdrop', el);
      const setFilters = (open) => {
        $('#filters', el).classList.toggle('is-open', open); ft.setAttribute('aria-expanded', open);
        fb.hidden = !open; VM.lockScroll(open);
        if (open) setTimeout(() => $('#filterClose', el).focus(), 300); else ft.focus();
      };
      ft.addEventListener('click', () => setFilters(!$('#filters', el).classList.contains('is-open')));
      $('#filterClose', el).addEventListener('click', () => setFilters(false));
      $('#filterApply', el).addEventListener('click', () => { setFilters(false); VM.scrollTo('#invCount'); });
      fb.addEventListener('click', () => setFilters(false));
      this._closeFilters = () => { if ($('#filters', el).classList.contains('is-open')) setFilters(false); };
      this._onStore = (e) => { if (e.detail.key === 'favs' && $('#onlyFav', el).checked) apply(); };
      document.addEventListener('vm:store', this._onStore);
      apply();
    },
    unmount() { document.removeEventListener('vm:store', this._onStore); this._closeFilters && this._closeFilters(); },
  };

  /* =========================================================== VEHICLE */
  VM.pages.vehicle = {
    title: 'Vehicle',
    render(params) {
      const c = VM.car(params[0]);
      if (!c) return VM.pages.notfound.render();
      const i = VM.cars.indexOf(c);
      const prev = VM.cars[(i - 1 + VM.cars.length) % VM.cars.length], next = VM.cars[(i + 1) % VM.cars.length];
      const ptw = (c.hp / (c.weight / 1000)).toFixed(0);
      const bars = [
        ['Power', c.hp, maxOf('hp'), VM.num(c.hp) + ' hp'],
        ['Torque', c.torque, maxOf('torque'), VM.num(c.torque) + ' Nm'],
        ['Acceleration', 1 / c.accel, 1 / minOf('accel'), c.accel + ' s'],
        ['Top speed', c.top, maxOf('top'), c.top + ' km/h'],
        ['Power-to-weight', c.hp / c.weight, Math.max(...VM.cars.map(x => x.hp / x.weight)), ptw + ' hp/t'],
      ];
      const specs = [
        ['Engine', c.engine], ['Cylinders', c.cylinders], ['Displacement', VM.num(c.displacement) + ' cc'],
        ['Max. power', `${VM.num(c.hp)} hp (${VM.num(c.kw)} kW)`], ['Max. torque', VM.num(c.torque) + ' Nm'],
        ['Transmission', c.gearbox], ['Drivetrain', c.drive === 'AWD' ? 'All-wheel drive' : 'Rear-wheel drive'],
        ['0–100 km/h', VM.num(c.accel, 1) + ' s'], ['Top speed', c.top + ' km/h' + (c.id === 'bugatti-chiron' ? ' (electronically limited)' : '')],
        ['Weight', VM.num(c.weight) + ' kg' + (c.id === 'lamborghini-revuelto' ? ' (dry)' : '')], ['Power-to-weight', ptw + ' hp per tonne'],
        ['Electric range', c.range ? c.range + ' km (WLTP)' : '—'], ['Consumption', c.consumption],
        ['Body', c.body], ['Model year', c.year], ['Odometer', VM.num(c.mileage) + ' km'], ['Location', c.location + ' showroom'],
      ];
      return `
      <section class="vhero" style="--accent:${c.accent}">
        <div class="vhero__bg"><div class="vhero__img" data-parallax="0.15" data-scale="1.15">${VM.photo(c, 0, 1920, 'photo--cover', { eager: true })}</div><div class="vhero__shade"></div><div class="grain"></div></div>
        <div class="container vhero__content">
          <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">Home</a><span>/</span><a href="#/inventory">Collection</a><span>/</span><span aria-current="page">${c.model}</span></nav>
          <p class="eyebrow" data-reveal>${c.brand} · ${c.year} · ${c.colorName}</p>
          <h1 class="display display--xxl" data-split>${c.model}</h1>
          <p class="lead" data-reveal style="--d:250ms">${c.tagline}</p>
          <div class="vhero__price" data-reveal style="--d:350ms">
            <div><small>Demonstration price</small><strong class="price" data-eur="${c.price}">${VM.money(c.price)}</strong><em>Incl. VAT · demo only, not an offer</em></div>
            <span class="chip chip--status ${c.status === 'Reserved' ? 'is-reserved' : ''}">${c.status}</span>
          </div>
          <div class="btn-row" data-reveal style="--d:450ms">
            <a class="btn btn--primary" href="#/configurator/${c.id}" data-magnetic>Configure</a>
            <a class="btn btn--ghost" href="#/checkout/${c.id}" data-magnetic>${c.status === 'Reserved' ? 'Join waitlist' : 'Reserve now'}</a>
            <span class="icon-pair">${VM.heart(c.id)}
            <button class="cmp-btn cmp-btn--lg ${VM.compare.has(c.id) ? 'is-on' : ''}" data-cmp="${c.id}" aria-pressed="${VM.compare.has(c.id)}" aria-label="Add to compare"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16M16 4v16M4 8h8M12 16h8"/></svg></button></span>
          </div>
        </div>
        <div class="vhero__stats container">
          <div><b data-count="${c.hp}">0</b><span>hp</span></div>
          <div><b data-count="${c.torque}">0</b><span>Nm</span></div>
          <div><b data-count="${c.accel}" data-dec="1">0</b><span>s · 0–100</span></div>
          <div><b data-count="${c.top}">0</b><span>km/h</span></div>
        </div>
      </section>

      <section class="vover container">
        <div class="vover__text">
          <p class="eyebrow" data-reveal>Overview</p>
          <h2 class="display" data-split>${c.tagline}</h2>
          <p class="lead" data-reveal>${c.intro}</p>
          <ul class="ticks">${c.highlights.map((h, k) => `<li data-reveal style="--d:${k * 80}ms">${h}</li>`).join('')}</ul>
        </div>
        <div class="vover__studio" data-reveal>
          <p class="eyebrow">Studio profile · ${c.colorName}</p>
          <div class="stage-floor"></div>
          ${VM.carSVG(c, { paint: c.color, wheel: c.profile === 'suv' ? 'five' : 'y', rim: '#1a1c20', caliper: c.accent, spin: true })}
        </div>
      </section>

      <section class="gallery container" aria-label="Photo gallery">
        <div class="section-head"><p class="eyebrow" data-reveal>Gallery</p><h2 class="display" data-split>In detail.</h2></div>
        <div class="gallery__grid" id="gallery">
          ${[0, 1, 2, 3, 4].map(k => `<div class="gallery__item gallery__item--${k}"><div class="skeleton"></div></div>`).join('')}
        </div>
      </section>

      <section class="vspecs container">
        <div class="vspecs__table" data-reveal>
          <div class="section-head"><p class="eyebrow">Technical data</p><h2 class="display">Specifications</h2></div>
          <dl>${specs.map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}</dl>
          <p class="fineprint">Figures based on manufacturer-published data; may vary by market and specification.</p>
        </div>
        <div class="vspecs__side">
          <div class="perf" data-reveal>
            <h3>Performance vs. collection</h3>
            ${bars.map(b => `<div class="perf__row"><span>${b[0]}</span><b>${b[3]}</b><i><em style="--w:${Math.round(b[1] / b[2] * 100)}%"></em></i></div>`).join('')}
          </div>
          <div class="enginebox" data-reveal>
            <div class="gauge" aria-hidden="true">
              <svg viewBox="0 0 200 130"><path d="M20 120 A 80 80 0 0 1 180 120" class="gauge__track"/><path d="M20 120 A 80 80 0 0 1 180 120" class="gauge__fill" id="gaugeFill"/><path d="M150 52 A 80 80 0 0 1 180 120" class="gauge__red"/></svg>
              <div class="gauge__read"><b id="gaugeRpm">0</b><span>rpm</span></div>
            </div>
            <div>
              <h3>${c.cylinders} acoustic signature</h3>
              <p>A browser-synthesised impression of the ${c.engine.split('+')[0].trim()} — cold start, two blips and a full rev to ${VM.num(c.sound.peak)} rpm.</p>
              <button class="btn btn--primary btn--sm" id="engineBtn"><span class="ign"></span><span id="engineLbl">Start engine</span></button>
            </div>
          </div>
        </div>
      </section>

      <section class="finance container" aria-label="Finance calculator">
        <div class="finance__box" data-reveal>
          <div>
            <p class="eyebrow">Illustrative finance</p>
            <h2 class="display">Ownership, structured.</h2>
            <p class="lead">Explore an indicative balloon plan. Demonstration only — not a credit offer.</p>
          </div>
          <form class="finance__form" id="financeForm" onsubmit="return false">
            <label>Deposit <output id="fDepOut"></output><input type="range" id="fDep" min="10" max="60" value="30" step="5"></label>
            <label>Term <output id="fTermOut"></output><input type="range" id="fTerm" min="12" max="60" step="12" value="36"></label>
            <label>Final balloon <output id="fBalOut"></output><input type="range" id="fBal" min="0" max="50" value="35" step="5"></label>
            <div class="finance__result"><small>Est. monthly payment · 4.9% APR (demo)</small><strong id="fMonthly">—</strong></div>
          </form>
        </div>
      </section>

      <section class="viewing container" aria-label="Request a viewing">
        <div class="viewing__box" data-reveal>
          <div><p class="eyebrow">${c.location} showroom</p><h2 class="display">Book a private viewing.</h2><p>We prepare the car, the coffee and the quietest room in the house.</p></div>
          <form class="viewing__form" id="viewForm" novalidate>
            <label><span>Name</span><input name="name" required autocomplete="name"></label>
            <label><span>Email</span><input name="email" type="email" required autocomplete="email"></label>
            <label><span>Preferred date</span><input name="date" type="date" required min="${new Date(Date.now() + 864e5).toISOString().slice(0, 10)}"></label>
            <button class="btn btn--primary" type="submit">Request viewing</button>
          </form>
        </div>
      </section>

      <section class="related container">
        <div class="section-head"><p class="eyebrow" data-reveal>You may also consider</p><h2 class="display" data-split>Kindred spirits.</h2></div>
        <div class="grid grid--3">${VM.cars.filter(x => x.id !== c.id).sort((a, b) => Math.abs(a.price - c.price) - Math.abs(b.price - c.price)).slice(0, 3).map(VM.card).join('')}</div>
      </section>

      <nav class="pager container" aria-label="Other vehicles">
        <a href="#/vehicle/${prev.id}" class="pager__link"><small>← Previous</small><b>${prev.brand} ${prev.model}</b></a>
        <a href="#/vehicle/${next.id}" class="pager__link pager__link--next"><small>Next →</small><b>${next.brand} ${next.model}</b></a>
      </nav>`;
    },
    mount(el, params) {
      const c = VM.car(params[0]); if (!c) return;
      document.title = `${c.brand} ${c.model} — Velocity Motors`;
      // gallery
      VM.photos.get(c).then(list => {
        const g = $('#gallery', el); if (!g) return;
        if (!list.length) {
          g.innerHTML = `<div class="gallery__item gallery__item--0 gallery__studio">${VM.carSVG(c, { wheel: 'five', rim: '#c7ccd3', caliper: c.accent })}<span>Studio render</span></div>
            <div class="gallery__item gallery__item--1 gallery__studio">${VM.interiorSVG(VM.options.interior[0])}<span>Interior render</span></div>
            <div class="gallery__item gallery__item--2 gallery__studio"><svg viewBox="0 0 300 300">${VM.wheelSVG(150, 150, 130, 'y', '#c7ccd3', c.accent, true, 'gw')}</svg><span>Wheel detail</span></div>
            <p class="gallery__note">Live photographs are loaded from Wikimedia Commons when your connection allows it.</p>`;
          return;
        }
        const items = list.slice(0, 5);
        g.innerHTML = items.map((p, k) => `<button class="gallery__item gallery__item--${k}" data-g="${k}" aria-label="Open photo ${k + 1} of ${items.length}">
          <img src="${VM.sized(p.src, k === 0 ? 1280 : 960)}" alt="${VM.esc(c.brand + ' ' + c.model + ' — ' + p.title.replace(/\.\w+$/, ''))}" loading="lazy" decoding="async" onload="this.classList.add('is-loaded')" onerror="if(this.src!=='${p.src}')this.src='${p.src}'">
        </button>`).join('') + (list.length > 5 ? `<button class="gallery__more" data-g="0">View all ${list.length} photos</button>` : '');
        $$('[data-g]', g).forEach(b => b.addEventListener('click', () => VM.openLightbox(list.map(p => ({ ...p, caption: `${c.brand} ${c.model}` })), +b.dataset.g)));
      });
      // engine
      const btn = $('#engineBtn', el); const fill = $('#gaugeFill', el);
      const len = fill.getTotalLength(); fill.style.strokeDasharray = len; fill.style.strokeDashoffset = len;
      btn.addEventListener('click', () => {
        if (VM.engine.playing) { VM.engine.stop(); return; }
        btn.classList.add('is-on'); $('#engineLbl', el).textContent = 'Stop engine';
        VM.engine.start(c, (rpm, peak, done) => {
          const p = done ? 0 : Math.min(1, rpm / (peak * 1.08));
          fill.style.strokeDashoffset = len * (1 - p);
          $('#gaugeRpm', el).textContent = done ? '0' : VM.num(Math.round(rpm / 10) * 10);
          if (done) { btn.classList.remove('is-on'); const l = $('#engineLbl', el); if (l) l.textContent = 'Start engine'; }
        });
      });
      // finance
      const calc = () => {
        const dep = +$('#fDep', el).value / 100, n = +$('#fTerm', el).value, bal = +$('#fBal', el).value / 100;
        const P0 = c.price * (1 - dep), B = c.price * bal, r = 0.049 / 12;
        const pmt = (P0 - B / Math.pow(1 + r, n)) * r / (1 - Math.pow(1 + r, -n));
        $('#fDepOut', el).textContent = `${Math.round(dep * 100)}% · ${VM.money(c.price * dep)}`;
        $('#fTermOut', el).textContent = n + ' months';
        $('#fBalOut', el).textContent = `${Math.round(bal * 100)}% · ${VM.money(B)}`;
        $('#fMonthly', el).textContent = VM.money(Math.max(0, pmt)) + ' /mo';
      };
      $('#financeForm', el).addEventListener('input', calc); calc();
      this._calc = calc;
      // viewing
      $('#viewForm', el).addEventListener('submit', (e) => {
        e.preventDefault(); const f = e.target;
        if (!VM.validate(f)) return;
        const appts = VM.store.get('appointments', []);
        appts.push({ car: c.id, name: f.name.value, date: f.date.value, created: Date.now() });
        VM.store.set('appointments', appts);
        f.innerHTML = `<div class="success-inline"><svg viewBox="0 0 52 52" class="check-anim"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg><p><b>Viewing requested.</b> Our ${c.location} concierge will confirm ${new Date(f.date.value).toLocaleDateString(VM.loc(), { weekday: 'long', day: 'numeric', month: 'long' })} by email (demo).</p></div>`;
        VM.toast('Private viewing requested', 'ok');
      });
    },
    unmount() { VM.engine.stop(); },
    refresh() { this._calc && this._calc(); },
  };

  /* =========================================================== COMPARE */
  VM.pages.compare = {
    title: 'Compare',
    render() {
      let sel = VM.compare.all();
      if (sel.length < 2) sel = [...new Set([...sel, 'ferrari-sf90-stradale', 'lamborghini-revuelto', 'porsche-911-gt3-rs'])].slice(0, 3);
      this._sel = sel;
      return `
      ${pageHero('Side by side', 'Compare', 'Choose up to three vehicles. The strongest figure in each row lights up.', VM.car('ferrari-sf90-stradale'))}
      <section class="cmp container">
        <div class="cmp__slots" id="cmpSlots"></div>
        <div class="cmp__table" id="cmpTable" role="table" aria-label="Specification comparison"></div>
        <div class="cmp__extras">
          <div class="radar" data-reveal><h3>Performance signature</h3><div id="radar"></div><div class="radar__legend" id="radarLegend"></div></div>
          <div class="drag" data-reveal>
            <div class="drag__head"><div><h3>Virtual drag race</h3><p>0–100 km/h, simulated from published acceleration figures.</p></div><button class="btn btn--primary btn--sm" id="dragGo">Launch</button></div>
            <div class="drag__lanes" id="dragLanes"></div>
            <div class="drag__timer"><span id="dragTime">0.00</span> s</div>
          </div>
        </div>
      </section>`;
    },
    mount(el) {
      const draw = () => {
        const sel = this._sel; const cars = sel.map(VM.car).filter(Boolean);
        VM.compare.set(sel);
        $('#cmpSlots', el).innerHTML = [0, 1, 2].map(k => {
          const c = cars[k];
          return `<div class="cmp__slot ${c ? '' : 'is-empty'}" style="--accent:${c ? c.accent : '#2d8cff'}">
            ${c ? `<a href="#/vehicle/${c.id}" class="cmp__img">${VM.photo(c, 0, 960, 'photo--cover')}</a>` : `<div class="cmp__img cmp__img--empty"><span>+</span></div>`}
            <label><span class="visually-hidden">Vehicle ${k + 1}</span>
              <select data-slot="${k}">
                <option value="">${c ? 'Remove vehicle' : 'Add a vehicle…'}</option>
                ${VM.cars.map(x => `<option value="${x.id}" ${c && x.id === c.id ? 'selected' : ''} ${sel.includes(x.id) && (!c || x.id !== c.id) ? 'disabled' : ''}>${x.brand} ${x.model}</option>`).join('')}
              </select>
            </label>
            ${c ? `<p class="cmp__price"><small>Demo price</small><b class="price" data-eur="${c.price}">${VM.money(c.price)}</b></p><a class="btn btn--ghost btn--sm" href="#/checkout/${c.id}">Reserve</a>` : ''}
          </div>`;
        }).join('');
        const rows = [
          ['Power', c => c.hp, 'max', c => VM.num(c.hp) + ' hp'],
          ['Torque', c => c.torque, 'max', c => VM.num(c.torque) + ' Nm'],
          ['0–100 km/h', c => c.accel, 'min', c => VM.num(c.accel, 1) + ' s'],
          ['Top speed', c => c.top, 'max', c => c.top + ' km/h'],
          ['Weight', c => c.weight, 'min', c => VM.num(c.weight) + ' kg'],
          ['Power-to-weight', c => c.hp / c.weight * 1000, 'max', c => Math.round(c.hp / c.weight * 1000) + ' hp/t'],
          ['Demo price', c => c.price, 'min', c => `<span class="price" data-eur="${c.price}">${VM.money(c.price)}</span>`],
          ['Engine', null, null, c => c.engine], ['Transmission', null, null, c => c.gearbox],
          ['Drivetrain', null, null, c => c.drive], ['Powertrain', null, null, c => c.powertrain],
          ['Electric range', c => c.range, 'max', c => c.range ? c.range + ' km' : '—'], ['Body', null, null, c => c.body],
        ];
        $('#cmpTable', el).innerHTML = rows.map(r => {
          let best = null;
          if (r[1] && cars.length > 1) { const vals = cars.map(r[1]); best = r[2] === 'max' ? Math.max(...vals) : Math.min(...vals); if (vals.every(v => v === best)) best = null; }
          return `<div class="cmp__row" role="row"><div class="cmp__label" role="rowheader">${r[0]}</div>${[0, 1, 2].map(k => { const c = cars[k]; return `<div role="cell" class="${c && best !== null && r[1](c) === best ? 'is-best' : ''}">${c ? r[3](c) : '—'}</div>`; }).join('')}</div>`;
        }).join('');
        drawRadar(cars); drawLanes(cars);
        VM.hydratePhotos(el);
        $$('[data-slot]', el).forEach(s => s.addEventListener('change', () => {
          const k = +s.dataset.slot; const next = [...this._sel];
          if (s.value) next[k] = s.value; else next.splice(k, 1);
          this._sel = next.filter(Boolean); draw();
        }));
      };
      const drawRadar = (cars) => {
        const axes = [['Power', c => c.hp / maxOf('hp')], ['Torque', c => c.torque / maxOf('torque')], ['Launch', c => minOf('accel') / c.accel], ['V-max', c => c.top / maxOf('top')], ['Agility', c => minOf('weight') / c.weight], ['Value', c => minOf('price') / c.price * 0.9 + 0.1]];
        const cx = 160, cy = 160, R = 120; const n = axes.length;
        const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v, cy + Math.sin(a) * R * v]; };
        const cols = ['#2d8cff', '#c9ced6', '#ff5a36'];
        $('#radar', el).innerHTML = `<svg viewBox="0 0 320 320" role="img" aria-label="Radar chart comparing performance">
          ${[0.25, 0.5, 0.75, 1].map(s => `<polygon points="${axes.map((_, i) => pt(i, s).join(',')).join(' ')}" class="radar__grid"/>`).join('')}
          ${axes.map((a, i) => { const [x, y] = pt(i, 1); const [lx, ly] = pt(i, 1.18); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" class="radar__axis"/><text x="${lx}" y="${ly}" text-anchor="middle" dominant-baseline="middle">${a[0]}</text>`; }).join('')}
          ${cars.map((c, k) => `<polygon class="radar__shape" style="--c:${cols[k]}; --d:${k * 150}ms" points="${axes.map((a, i) => pt(i, Math.max(0.05, a[1](c))).join(',')).join(' ')}"/>`).join('')}
        </svg>`;
        $('#radarLegend', el).innerHTML = cars.map((c, k) => `<span style="--c:${cols[k]}">${c.brand} ${c.model}</span>`).join('');
      };
      const drawLanes = (cars) => {
        $('#dragLanes', el).innerHTML = cars.map(c => `<div class="lane" data-accel="${c.accel}"><span class="lane__name">${c.model}</span><div class="lane__track"><div class="lane__car">${VM.carSVG(c, { wheel: 'five', rim: '#c7ccd3', caliper: c.accent })}</div></div><span class="lane__kmh">0 km/h</span></div>`).join('');
        $('#dragTime', el).textContent = '0.00';
      };
      $('#dragGo', el).addEventListener('click', () => {
        const lanes = $$('.lane', el); if (!lanes.length) return;
        lanes.forEach(l => l.classList.remove('is-done', 'is-win'));
        const t0 = performance.now(); let winner = null; const maxT = Math.max(...lanes.map(l => +l.dataset.accel));
        $('#dragGo', el).disabled = true;
        const step = (now) => {
          const t = (now - t0) / 1000;
          lanes.forEach(l => {
            if (l.classList.contains('is-done')) return;
            const a = +l.dataset.accel; const p = Math.min(1, t / a);
            l.querySelector('.lane__car').style.left = `calc(${p * p * 100}% - ${p * p * 90}px)`;
            l.querySelector('.lane__kmh').textContent = Math.round(p * 100) + ' km/h';
            if (p >= 1 && !l.classList.contains('is-done')) { l.classList.add('is-done'); l.querySelector('.lane__kmh').textContent = a.toFixed(1) + ' s'; if (!winner) { winner = l; l.classList.add('is-win'); } }
          });
          $('#dragTime', el).textContent = Math.min(t, maxT).toFixed(2);
          if (t < maxT + 0.05) requestAnimationFrame(step); else $('#dragGo', el).disabled = false;
        };
        requestAnimationFrame(step);
      });
      draw();
      this._draw = draw;
    },
    refresh() { this._draw && this._draw(); },
  };

  /* =========================================================== ABOUT */
  VM.pages.about = {
    title: 'Showroom',
    render() {
      return `
      ${pageHero('About Velocity Motors', 'A house built on obsession.', 'Since 2009 we have connected discerning drivers with automobiles that make the pulse quicken — from our flagship on the Amsterdam waterfront to Monaco, London and Dubai.', VM.car('mercedes-amg-gt-63'))}
      <section class="manifesto container">
        <p class="intro__text" data-scrub>Velocity was founded by two former racing engineers who were tired of showrooms that felt like waiting rooms. So we built galleries instead: quiet, theatrical spaces where light, sound and craftsmanship are composed around a single machine.</p>
      </section>

      <section class="showroom" aria-label="Virtual showroom">
        <div class="container section-head"><p class="eyebrow" data-reveal>Virtual showroom</p><h2 class="display" data-split>Step onto the floor.</h2><p class="lead" data-reveal>Hover a bay to illuminate it. Each car rests on a turntable under 4,000 K museum lighting.</p></div>
        <div class="floor" id="floor">
          <div class="floor__ceiling" aria-hidden="true">${Array.from({ length: 9 }, () => '<i></i>').join('')}</div>
          <div class="floor__bays">
            ${VM.cars.slice(0, 4).map((c, i) => `<a class="bay" href="#/vehicle/${c.id}" style="--accent:${c.accent}; --i:${i}">
              <span class="bay__light" aria-hidden="true"></span>
              <div class="bay__car">${VM.carSVG(c, { wheel: i % 2 ? 'y' : 'five', rim: '#1a1c20', caliper: c.accent })}</div>
              <span class="bay__disc" aria-hidden="true"></span>
              <span class="bay__label"><small>Bay 0${i + 1}</small>${c.brand} ${c.model}</span>
            </a>`).join('')}
          </div>
        </div>
      </section>

      <section class="mosaic container" aria-label="Showroom impressions">
        ${['bmw-m5', 'audi-rs6-performance', 'bugatti-chiron', 'porsche-911-gt3-rs'].map((id, i) => {
          const c = VM.car(id);
          return `<figure class="mosaic__item mosaic__item--${i}" data-reveal style="--d:${i * 90}ms"><div class="mosaic__img" data-zoom-scroll>${VM.photo(c, 1, 1280, 'photo--cover')}</div><figcaption>${['The Amsterdam gallery', 'Handover lounge', 'The W16 room', 'Track academy paddock'][i]}</figcaption></figure>`;
        }).join('')}
      </section>

      <section class="timeline container">
        <div class="section-head"><p class="eyebrow" data-reveal>Our story</p><h2 class="display" data-split>Sixteen years at full throttle.</h2></div>
        <ol class="timeline__list">
          ${[
            ['2009', 'Founded in Amsterdam', 'Two engineers, one converted warehouse, three cars.'],
            ['2013', 'Velocity Riviera', 'Our Monaco gallery opens beside the Grand Prix circuit.'],
            ['2017', 'Track Academy launches', 'Owner programmes at Zandvoort and Spa-Francorchamps.'],
            ['2020', 'Digital private office', 'Remote configuration and enclosed delivery to 48 countries.'],
            ['2023', 'Mayfair & Dubai', 'Two new galleries and a dedicated hypercar concierge.'],
            ['2025', 'The electrified era', 'Specialist certification for high-voltage performance cars.'],
          ].map((t, i) => `<li data-reveal style="--d:${i * 60}ms"><b>${t[0]}</b><div><h3>${t[1]}</h3><p>${t[2]}</p></div></li>`).join('')}
        </ol>
      </section>

      <section class="locations container">
        <div class="section-head"><p class="eyebrow" data-reveal>Galleries</p><h2 class="display" data-split>Four addresses. One standard.</h2></div>
        <div class="locations__wrap">
          <div class="netmap" data-reveal aria-hidden="true">
            <svg viewBox="0 0 100 60" preserveAspectRatio="none">
              ${Array.from({ length: 22 }, (_, r) => Array.from({ length: 40 }, (_, k) => { const x = k * 2.5 + 1.25, y = r * 2.7 + 1.5; const land = VM.isLand(x, y); return land ? `<circle cx="${x}" cy="${y}" r=".38" />` : ''; }).join('')).join('')}
              ${VM.showrooms.map((s, i) => VM.showrooms.slice(i + 1).map(t => `<path class="netmap__arc" d="M ${s.x} ${s.y} Q ${(s.x + t.x) / 2} ${Math.min(s.y, t.y) - 8} ${t.x} ${t.y}"/>`).join('')).join('')}
              ${VM.showrooms.map(s => `<circle class="netmap__pin" cx="${s.x}" cy="${s.y}" r="1"/><circle class="netmap__pulse" cx="${s.x}" cy="${s.y}" r="1"/>`).join('')}
            </svg>
          </div>
          <div class="locations__list">
            ${VM.showrooms.map((s, i) => `<article class="loc" data-reveal style="--d:${i * 80}ms"><small>0${i + 1} · ${s.city}</small><h3>${s.name}</h3><p>${s.address}</p><p class="muted">${s.hours}</p></article>`).join('')}
          </div>
        </div>
      </section>

      <section class="team container">
        <div class="section-head"><p class="eyebrow" data-reveal>The people</p><h2 class="display" data-split>Curators, not salespeople.</h2></div>
        <div class="team__grid">
          ${[['Elise van Dam', 'Co-founder & CEO', 'EV'], ['Marco Bellandi', 'Co-founder & Technical Director', 'MB'], ['Yara Haddad', 'Head of Hypercar Concierge', 'YH'], ['Oliver Prentice', 'Bespoke Commissions', 'OP']].map((p, i) => `
            <article class="member" data-reveal style="--d:${i * 80}ms" data-tilt><div class="member__mono"><span>${p[2]}</span></div><h3>${p[0]}</h3><p>${p[1]}</p></article>`).join('')}
        </div>
        <p class="fineprint">All people and companies on this website are fictional.</p>
      </section>`;
    },
    mount(el) {
      VM.bindTilt(el);
    },
  };

  // crude continent mask for the decorative network map (x 0-100, y 0-60)
  VM.isLand = (x, y) => {
    const blobs = [[18, 16, 13, 9], [24, 30, 6, 7], [30, 44, 6, 10], [50, 18, 7, 7], [53, 38, 8, 12], [70, 20, 18, 9], [76, 32, 7, 5], [86, 47, 6, 4], [36, 8, 5, 3], [62, 46, 3, 3]];
    return blobs.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1);
  };

  /* =========================================================== CONTACT */
  VM.pages.contact = {
    title: 'Contact',
    render(params, query) {
      const pre = query.car ? VM.car(query.car) : null;
      return `
      ${pageHero('Concierge', 'Let’s talk.', 'Private viewings, test drives, trade-ins or simply a question — our concierge replies within one business hour (demo).', VM.car('bmw-m5'))}
      <section class="contact container">
        <form class="cform" id="contactForm" novalidate data-reveal>
          <fieldset class="cform__topics"><legend>What can we help with?</legend>
            ${['Private viewing', 'Test drive', 'Trade-in valuation', 'Finance', 'Something else'].map((t, i) => `<label class="chipcheck"><input type="radio" name="topic" value="${t}" ${i === 0 ? 'checked' : ''}><span>${t}</span></label>`).join('')}
          </fieldset>
          <div class="cform__grid">
            <label class="field"><span>Full name *</span><input name="name" required autocomplete="name" placeholder="Jane Doe"><em class="err">Please enter your name.</em></label>
            <label class="field"><span>Email *</span><input name="email" type="email" required autocomplete="email" placeholder="jane@example.com"><em class="err">Please enter a valid email address.</em></label>
            <label class="field"><span>Phone</span><input name="phone" type="tel" autocomplete="tel" placeholder="+31 6 0000 0000" pattern="[0-9+ \\(\\)\\-]{7,}"><em class="err">Please enter a valid phone number.</em></label>
            <label class="field"><span>Vehicle of interest</span><select name="car"><option value="">No preference</option>${VM.cars.map(c => `<option value="${c.id}" ${pre && pre.id === c.id ? 'selected' : ''}>${c.brand} ${c.model}</option>`).join('')}</select></label>
            <label class="field"><span>Preferred gallery</span><select name="showroom">${VM.showrooms.map(s => `<option>${s.city} — ${s.name}</option>`).join('')}</select></label>
            <label class="field"><span>Preferred date</span><input name="date" type="date" min="${new Date().toISOString().slice(0, 10)}"></label>
            <label class="field field--full"><span>Message *</span><textarea name="message" rows="5" required minlength="10" placeholder="Tell us about the car of your dreams…"></textarea><em class="err">Please write at least 10 characters.</em><small class="counter"><span id="msgCount">0</span> / 1000</small></label>
          </div>
          <label class="check check--consent"><input type="checkbox" name="consent" required><span></span>I agree that Velocity Motors may contact me about this enquiry. (Demo — nothing is sent.)<em class="err">Please accept to continue.</em></label>
          <button class="btn btn--primary btn--lg" type="submit" data-magnetic><span>Send enquiry</span></button>
        </form>
        <aside class="cinfo">
          <div class="cinfo__card" data-reveal><small>Concierge line</small><a href="tel:+31200000000" class="cinfo__big">+31 20 000 0000</a><p class="open-status" data-open-status>—</p></div>
          <div class="cinfo__card" data-reveal><small>Email</small><a href="mailto:concierge@velocity-motors.example" class="cinfo__big cinfo__big--sm">concierge@velocity-motors.example</a></div>
          ${VM.showrooms.map(s => `<div class="cinfo__loc" data-reveal><b>${s.city}</b><span>${s.address}</span><span class="muted">${s.hours}</span></div>`).join('')}
        </aside>
      </section>
      <section class="faq container">
        <div class="section-head"><p class="eyebrow" data-reveal>FAQ</p><h2 class="display" data-split>Before you ask.</h2></div>
        <div class="faq__list">
          ${[
            ['Are the prices real?', 'No. Every price on this website is a clearly labelled demonstration price. Velocity Motors is a fictional company and nothing here is an offer for sale.'],
            ['Can I reserve a car online?', 'Yes — in this demo you can walk through a complete simulated reservation with a demo deposit. No payment is ever processed and no card data leaves your browser.'],
            ['Where is my data stored?', 'Favourites, saved builds, reservations and enquiries are stored only in your browser’s local storage. Clear them anytime from My Garage.'],
            ['Where do the photographs come from?', 'Photographs are loaded live from Wikipedia / Wikimedia Commons via their free public API and remain the work of their respective authors — see Photo credits.'],
            ['Do you deliver internationally?', 'In our fictional universe: yes, enclosed delivery to 48 countries with a white-glove handover.'],
          ].map(f => `<details class="faq__item" data-reveal><summary>${f[0]}<i aria-hidden="true"></i></summary><p>${f[1]}</p></details>`).join('')}
        </div>
      </section>`;
    },
    mount(el) {
      const f = $('#contactForm', el);
      f.message.addEventListener('input', () => { $('#msgCount', el).textContent = f.message.value.length; if (f.message.value.length > 1000) f.message.value = f.message.value.slice(0, 1000); });
      f.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!VM.validate(f)) { VM.toast('Please check the highlighted fields.', 'warn'); return; }
        const btn = f.querySelector('button[type=submit]'); btn.classList.add('is-loading'); btn.disabled = true;
        setTimeout(() => {
          const ref = 'VM-' + Math.random().toString(36).slice(2, 8).toUpperCase();
          const msgs = VM.store.get('messages', []);
          msgs.push({ ref, topic: f.topic.value, name: f.name.value, email: f.email.value, car: f.car.value, created: Date.now() });
          VM.store.set('messages', msgs);
          f.outerHTML = `<div class="cform cform--done" role="status"><svg viewBox="0 0 52 52" class="check-anim check-anim--lg"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg>
            <p class="eyebrow">Reference ${ref}</p><h2 class="display">Thank you, ${VM.esc(f.name.value.split(' ')[0])}.</h2>
            <p class="lead">Your ${VM.esc(f.topic.value.toLowerCase())} enquiry has been received. In a real showroom, a concierge would now reply to ${VM.esc(f.email.value)} within the hour. (Demo — nothing was sent.)</p>
            <div class="btn-row"><a class="btn btn--primary" href="#/inventory">Continue browsing</a><a class="btn btn--ghost" href="#/garage">View in My Garage</a></div></div>`;
          VM.toast('Enquiry received — ref ' + ref, 'ok');
        }, 1100);
      });
    },
  };

  /* shared form validation */
  VM.validate = (form) => {
    let ok = true; let first = null;
    $$('input, select, textarea', form).forEach(i => {
      if (!i.willValidate) return;
      const valid = i.checkValidity();
      const holder = i.closest('.field, .check, label');
      i.setAttribute('aria-invalid', !valid);
      holder && holder.classList.toggle('is-invalid', !valid);
      if (!valid) { ok = false; first = first || i; }
    });
    if (first) first.focus();
    return ok;
  };
  document.addEventListener('input', (e) => {
    const i = e.target; if (i.getAttribute && i.getAttribute('aria-invalid') === 'true' && i.checkValidity()) {
      i.setAttribute('aria-invalid', 'false'); const h = i.closest('.field, .check, label'); h && h.classList.remove('is-invalid');
    }
  });

  /* =========================================================== GARAGE */
  VM.pages.garage = {
    title: 'My Garage',
    render() {
      return `
      <section class="phero phero--compact"><div class="container phero__content"><p class="eyebrow" data-reveal>Saved on this device</p><h1 class="display display--xl" data-split>My Garage</h1><p class="lead" data-reveal>Favourites, saved configurations, reservations and enquiries — stored privately in your browser.</p></div></section>
      <section class="garage container" id="garage"></section>`;
    },
    mount(el) {
      const draw = () => {
        const favs = VM.favs.all().map(VM.car).filter(Boolean);
        const builds = VM.store.get('builds', []); const res = VM.store.get('reservations', []);
        const msgs = VM.store.get('messages', []); const appts = VM.store.get('appointments', []);
        const g = $('#garage', el);
        g.innerHTML = `
          <div class="garage__tabs" role="tablist">
            ${[['favs', 'Favourites', favs.length], ['builds', 'Saved builds', builds.length], ['res', 'Reservations', res.length], ['msgs', 'Enquiries', msgs.length + appts.length]].map((t, i) => `<button role="tab" class="${i === (this._tab || 0) ? 'is-on' : ''}" aria-selected="${i === (this._tab || 0)}" data-tab="${i}">${t[1]}<em>${t[2]}</em></button>`).join('')}
          </div>
          <div class="garage__panel" ${(this._tab || 0) === 0 ? '' : 'hidden'}>
            ${favs.length ? `<div class="grid">${favs.map(VM.card).join('')}</div>` : emptyBox('No favourites yet', 'Tap the heart on any vehicle to keep it here.', '#/inventory', 'Browse the collection')}
          </div>
          <div class="garage__panel" ${(this._tab || 0) === 1 ? '' : 'hidden'}>
            ${builds.length ? `<div class="builds">${builds.slice().reverse().map(b => { const c = VM.car(b.car); if (!c) return ''; const paint = VM.options.paint.find(p => p.id === b.cfg.paint) || VM.options.paint[0]; const wh = VM.options.wheels.find(w => w.id === b.cfg.wheels) || VM.options.wheels[0]; const rim = VM.options.rimFinish.find(w => w.id === b.cfg.rim) || VM.options.rimFinish[0]; const cal = VM.options.calipers.find(w => w.id === b.cfg.caliper) || VM.options.calipers[0];
              return `<article class="build"><div class="build__img">${VM.carSVG(c, { paint: paint.hex, wheel: wh.style, rim: rim.hex, caliper: cal.hex, carbon: (b.cfg.packages || []).includes('carbon') })}</div><div><p class="eyebrow">${c.brand} · saved ${new Date(b.created).toLocaleDateString(VM.loc())}</p><h3>${c.model} — ${paint.name}</h3><p class="muted">${wh.name} · ${(b.cfg.packages || []).length} packages</p><strong class="price" data-eur="${b.total}">${VM.money(b.total)}</strong></div><div class="build__actions"><a class="btn btn--ghost btn--sm" href="#/configurator/${c.id}?b=${b.code}">Open</a><a class="btn btn--primary btn--sm" href="#/checkout/${c.id}?b=${b.code}">Reserve</a><button class="link-btn" data-del-build="${b.code}">Delete</button></div></article>`; }).join('')}</div>` : emptyBox('No saved builds', 'Design your car in the configurator and save it here.', '#/configurator', 'Open configurator')}
          </div>
          <div class="garage__panel" ${(this._tab || 0) === 2 ? '' : 'hidden'}>
            ${res.length ? `<div class="reslist">${res.slice().reverse().map(r => { const c = VM.car(r.car); return `<article class="resv ${r.status === 'Cancelled' ? 'is-cancelled' : ''}"><div class="resv__img">${VM.photo(c, 0, 500, 'photo--cover')}</div><div><p class="eyebrow">${r.ref} · ${new Date(r.created).toLocaleDateString(VM.loc())}</p><h3>${c.brand} ${c.model}</h3><p class="muted">${VM.esc(r.showroom)} · ${r.delivery}</p></div><div class="resv__meta"><span class="chip ${r.status === 'Cancelled' ? 'is-reserved' : 'chip--ok'}">${r.status}</span><p><small>Demo deposit</small><b>${VM.money(r.deposit)}</b></p>${r.status !== 'Cancelled' ? `<button class="link-btn" data-cancel-res="${r.ref}">Cancel reservation</button>` : ''}</div></article>`; }).join('')}</div>` : emptyBox('No reservations', 'Reserve a vehicle with our simulated checkout — no real payment involved.', '#/inventory', 'Find a vehicle')}
          </div>
          <div class="garage__panel" ${(this._tab || 0) === 3 ? '' : 'hidden'}>
            ${msgs.length + appts.length ? `<ul class="msglist">${msgs.map(m => `<li><b>${m.ref}</b> ${VM.esc(m.topic)}${m.car ? ' · ' + VM.car(m.car).model : ''}<span>${new Date(m.created).toLocaleString(VM.loc())}</span></li>`).join('')}${appts.map(a => `<li><b>Viewing</b> ${VM.car(a.car).brand} ${VM.car(a.car).model} on ${a.date}<span>${new Date(a.created).toLocaleString(VM.loc())}</span></li>`).join('')}</ul>` : emptyBox('No enquiries', 'Messages you send through the contact form appear here.', '#/contact', 'Contact concierge')}
          </div>
          <div class="garage__foot"><button class="link-btn" id="clearAll">Clear all local data</button></div>`;
        VM.hydratePhotos(g); VM.observe(g); VM.bindTilt(g);
        $$('[data-tab]', g).forEach(b => b.addEventListener('click', () => { this._tab = +b.dataset.tab; draw(); }));
        $$('[data-del-build]', g).forEach(b => b.addEventListener('click', () => { VM.store.set('builds', VM.store.get('builds', []).filter(x => x.code !== b.dataset.delBuild)); VM.toast('Build deleted', 'info'); }));
        $$('[data-cancel-res]', g).forEach(b => b.addEventListener('click', () => {
          if (!confirm('Cancel this demo reservation?')) return;
          VM.store.set('reservations', VM.store.get('reservations', []).map(r => r.ref === b.dataset.cancelRes ? { ...r, status: 'Cancelled' } : r));
          VM.toast('Reservation cancelled — demo deposit released', 'info');
        }));
        $('#clearAll', g).addEventListener('click', () => {
          if (!confirm('Remove all favourites, builds, reservations and enquiries from this browser?')) return;
          ['favs', 'builds', 'reservations', 'messages', 'appointments', 'compare'].forEach(k => VM.store.set(k, []));
          VM.toast('Local data cleared', 'info');
        });
      };
      const emptyBox = (h, p, href, cta) => `<div class="empty"><h3>${h}</h3><p>${p}</p><a class="btn btn--ghost btn--sm" href="${href}">${cta}</a></div>`;
      this._onStore = (e) => { if (['favs', 'builds', 'reservations', 'messages', 'appointments'].includes(e.detail.key)) draw(); };
      document.addEventListener('vm:store', this._onStore);
      draw();
      this._draw = draw;
    },
    unmount() { document.removeEventListener('vm:store', this._onStore); },
    refresh() { this._draw && this._draw(); },
  };

  /* =========================================================== CREDITS / LEGAL / 404 */
  VM.pages.credits = {
    title: 'Credits',
    render() {
      return `<section class="phero phero--compact"><div class="container phero__content"><p class="eyebrow">Attribution</p><h1 class="display display--xl" data-split>Photo credits</h1>
        <p class="lead">Vehicle photographs are fetched at runtime from the free Wikipedia REST API (no API key) and hosted by Wikimedia Commons. Each image remains the work of its author and is used under the licence shown on its file page (typically CC BY-SA or public domain). Studio renderings are original vector illustrations created for this site.</p></div></section>
        <section class="container credits" id="credits"><p class="muted">Loading photo list…</p></section>`;
    },
    mount(el) {
      Promise.all(VM.cars.map(c => VM.photos.get(c).then(l => [c, l]))).then(rows => {
        $('#credits', el).innerHTML = rows.map(([c, l]) => `<div class="credits__car"><h3>${c.brand} ${c.model}</h3>${l.length ? `<ul>${l.map(p => `<li><a href="${p.page}" target="_blank" rel="noopener">${VM.esc(p.title)}</a></li>`).join('')}</ul>` : '<p class="muted">Photos unavailable on this connection — studio rendering shown instead.</p>'}<p class="muted">Source article: <a href="https://en.wikipedia.org/wiki/${c.wiki}" target="_blank" rel="noopener">en.wikipedia.org/wiki/${c.wiki}</a></p></div>`).join('');
      });
    },
  };
  VM.pages.legal = {
    title: 'Legal',
    render() {
      return `<section class="phero phero--compact"><div class="container phero__content"><p class="eyebrow">Please read</p><h1 class="display display--xl">Demo notice</h1></div></section>
      <section class="container prose">
        <p><b>Velocity Motors is a fictional company.</b> This website is a design and engineering demonstration. No vehicles are for sale, no contracts can be formed and no payments are processed.</p>
        <p>All prices are <b>demonstration prices</b> for illustration only. Specifications are based on publicly available manufacturer figures and may be inaccurate or vary by market.</p>
        <p>The simulated checkout never transmits card data; inputs stay in your browser and only a masked summary is stored locally. Please do not enter real card numbers — use the provided test number 4242 4242 4242 4242.</p>
        <p>Brand and model names are trademarks of their respective owners and are used here only to identify the vehicles. This site is not affiliated with, endorsed by or sponsored by any manufacturer.</p>
        <p>Addresses, phone numbers, email addresses and people shown are fictional. The <code>.example</code> domain is reserved and cannot receive email.</p>
      </section>`;
    },
  };
  VM.pages.notfound = {
    title: 'Not found',
    render() {
      return `<section class="phero phero--compact nf"><div class="container phero__content"><p class="eyebrow">Error 404</p><h1 class="display display--xxl">Off the racing line.</h1><p class="lead">The page you were looking for has taken a different exit.</p><div class="btn-row"><a class="btn btn--primary" href="#/">Return home</a><a class="btn btn--ghost" href="#/inventory">View collection</a></div></div></section>`;
    },
  };
})();
