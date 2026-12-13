/* VELOCITY MOTORS — app shell: loader, router, transitions, menu, palette */
(function () {
  const VM = window.VM; const $ = VM.$, $$ = VM.$$;
  const main = $('#main');
  let current = null; let firstRender = true; let busy = false;

  /* ---------------- routing ---------------- */
  const parse = () => {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    const parts = path.split('/').filter(Boolean);
    const name = parts[0] || 'home';
    const query = Object.fromEntries(new URLSearchParams(qs || ''));
    return { name: VM.pages[name] ? name : 'notfound', params: parts.slice(1), query, key: path };
  };

  const render = (r) => {
    if (current && current.page.unmount) current.page.unmount();
    const page = VM.pages[r.name];
    main.innerHTML = `<div class="page page--${r.name}">${page.render(r.params, r.query)}</div>`;
    VM.i18n.apply(main); // translate before mount splits headings into words
    current = { page, r };
    document.title = r.name === 'home' ? (VM.lang === 'nl' ? 'Velocity Motors — Pure emotie' : 'Velocity Motors — Engineered Emotion') : `${VM.t(page.title)} — Velocity Motors`;
    $$('[data-nav]').forEach(a => a.classList.toggle('is-active', a.dataset.nav === r.name));
    $$('.menu__nav a').forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#/' + (r.name === 'home' ? '' : r.name)));
    $('#footer').hidden = r.name === 'configurator';
    page.mount && page.mount(main.firstElementChild, r.params, r.query);
    VM.hydratePhotos(main); VM.observe(main); VM.bindTilt(main);
    paintStatus();
    requestAnimationFrame(() => VM.updateParallax());
  };

  const navigate = () => {
    const r = parse();
    // configurator rewrites its own query string with replaceState: ignore same-page query updates
    if (current && current.r.key === r.key && r.name === 'configurator' && !firstRender) return;
    closeMenu(true);
    if (firstRender || VM.reduced) {
      const wasFirst = firstRender;
      render(r); VM.scrollTop(); firstRender = false;
      if (!wasFirst) main.focus({ preventScroll: true });
      return;
    }
    if (busy) { render(r); VM.scrollTop(); return; }
    busy = true;
    const t = $('#transition');
    $('#transitionLabel').textContent = VM.t(VM.pages[r.name].title || 'Velocity').toUpperCase();
    t.classList.remove('is-out'); t.classList.add('is-in');
    setTimeout(() => {
      render(r); VM.scrollTop();
      main.focus({ preventScroll: true });
      t.classList.add('is-out');
      setTimeout(() => { t.classList.remove('is-in', 'is-out'); busy = false; }, 750);
    }, 620);
  };
  window.addEventListener('hashchange', navigate);
  VM.go = (hash) => { if (location.hash === hash) navigate(); else location.hash = hash; };

  /* ---------------- menu ---------------- */
  const menu = $('#menu'); const menuBtn = $('#menuBtn');
  const openMenu = () => {
    menu.classList.add('is-open'); menu.setAttribute('aria-hidden', 'false'); document.body.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true'); menuBtn.setAttribute('aria-label', 'Close menu'); VM.lockScroll(true);
    setTimeout(() => $('.menu__nav a', menu).focus(), 400);
  };
  const closeMenu = (silent) => {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); menu.setAttribute('aria-hidden', 'true'); document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.setAttribute('aria-label', 'Open menu'); VM.lockScroll(false);
    if (!silent) menuBtn.focus();
  };
  menuBtn.addEventListener('click', () => (menu.classList.contains('is-open') ? closeMenu() : openMenu()));
  $$('.menu__quick a').forEach(a => a.addEventListener('click', () => { if (a.getAttribute('href') === location.hash) closeMenu(); }));
  $$('.menu__nav a').forEach(a => {
    const show = () => {
      const car = VM.cars[+a.dataset.preview]; const pv = $('#menuPreview');
      pv.innerHTML = VM.photo(car, 0, 1280, 'photo--cover'); VM.hydratePhotos(pv);
      menu.classList.add('has-preview');
    };
    a.addEventListener('mouseenter', show); a.addEventListener('focus', show);
    a.addEventListener('click', () => { if (a.getAttribute('href') === location.hash || (a.getAttribute('href') === '#/' && !location.hash)) closeMenu(); });
  });

  /* ---------------- command palette ---------------- */
  const pal = $('#palette'); const pin = $('#paletteInput'); const plist = $('#paletteList');
  let pItems = []; let pIdx = 0; let pLast = null;
  const actions = [
    { label: 'Home', hint: 'Page', href: '#/' }, { label: 'Collection', hint: 'Page', href: '#/inventory' },
    { label: 'Configurator', hint: 'Page', href: '#/configurator' }, { label: 'Compare vehicles', hint: 'Page', href: '#/compare' },
    { label: 'Showroom & about us', hint: 'Page', href: '#/about' }, { label: 'Contact concierge', hint: 'Page', href: '#/contact' },
    { label: 'My Garage', hint: 'Favourites & builds', href: '#/garage' }, { label: 'Start a reservation', hint: 'Checkout', href: '#/checkout' },
    { label: 'Photo credits', hint: 'Page', href: '#/credits' },
  ];
  const palDraw = () => {
    const q = pin.value.trim().toLowerCase();
    const cars = VM.cars.filter(c => !q || `${c.brand} ${c.model} ${c.body} ${c.cylinders}`.toLowerCase().includes(q))
      .flatMap(c => [{ label: `${c.brand} ${c.model}`, hint: `${VM.num(c.hp)} hp · ${VM.money(c.price)} demo`, href: '#/vehicle/' + c.id, car: c }]);
    const cfgs = q ? VM.cars.filter(c => `${c.brand} ${c.model}`.toLowerCase().includes(q)).map(c => ({ label: `Configure ${c.model}`, hint: 'Configurator', href: '#/configurator/' + c.id })) : [];
    const acts = actions.filter(a => !q || a.label.toLowerCase().includes(q));
    pItems = [...cars, ...cfgs, ...acts].slice(0, 12); pIdx = 0;
    plist.innerHTML = pItems.length ? pItems.map((it, i) => `<li role="option" id="pi${i}" aria-selected="${i === 0}" data-i="${i}" class="${i === 0 ? 'is-on' : ''}">
      <span class="palette__icon" style="--accent:${it.car ? it.car.accent : '#2d8cff'}">${it.car ? it.car.brand[0] : '→'}</span><span>${VM.esc(it.label)}</span><small>${VM.esc(it.hint)}</small></li>`).join('') : '<li class="palette__empty">No results</li>';
    pin.setAttribute('aria-activedescendant', pItems.length ? 'pi0' : '');
  };
  const palSel = (i) => { pIdx = (i + pItems.length) % pItems.length; $$('li[data-i]', plist).forEach((li, k) => { li.classList.toggle('is-on', k === pIdx); li.setAttribute('aria-selected', k === pIdx); }); pin.setAttribute('aria-activedescendant', 'pi' + pIdx); const el = $('#pi' + pIdx); el && el.scrollIntoView({ block: 'nearest' }); };
  const palOpen = () => { pLast = document.activeElement; pal.hidden = false; requestAnimationFrame(() => pal.classList.add('is-open')); pin.value = ''; palDraw(); pin.focus(); VM.lockScroll(true); };
  const palClose = () => { pal.classList.remove('is-open'); setTimeout(() => (pal.hidden = true), 250); VM.lockScroll(false); pLast && pLast.focus && pLast.focus(); };
  const palGo = (i) => { const it = pItems[i]; if (!it) return; palClose(); VM.go(it.href); };
  $('#searchBtn').addEventListener('click', palOpen);
  pin.addEventListener('input', palDraw);
  pin.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); palSel(pIdx + 1); }
    if (e.key === 'ArrowUp') { e.preventDefault(); palSel(pIdx - 1); }
    if (e.key === 'Enter') { e.preventDefault(); palGo(pIdx); }
  });
  plist.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) palGo(+li.dataset.i); });
  pal.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) palClose(); });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? palOpen() : palClose(); return; }
    if (e.key === 'Escape') { if (!pal.hidden) palClose(); else if (menu.classList.contains('is-open')) closeMenu(); }
    if (e.key === '/' && pal.hidden && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); palOpen(); }
    // focus trap for open dialogs
    if (e.key === 'Tab') {
      const box = !pal.hidden ? pal : menu.classList.contains('is-open') ? menu : !$('#lightbox').hidden ? $('#lightbox') : null;
      if (!box) return;
      const f = $$('a[href], button:not([disabled]), input, select, textarea', box).filter(x => x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (box === menu) f.unshift(menuBtn);
      if (e.shiftKey && document.activeElement === (box === menu ? menuBtn : first)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); (box === menu ? menuBtn : first).focus(); }
    }
  });

  /* ---------------- global delegates ---------------- */
  document.addEventListener('click', (e) => {
    const fav = e.target.closest('[data-fav]');
    if (fav) {
      e.preventDefault(); const on = VM.favs.toggle(fav.dataset.fav);
      $$(`[data-fav="${fav.dataset.fav}"]`).forEach(b => { b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); });
      return;
    }
    const cmp = e.target.closest('[data-cmp]');
    if (cmp) {
      e.preventDefault(); const id = cmp.dataset.cmp; const on = VM.compare.toggle(id);
      $$(`[data-cmp="${id}"]`).forEach(b => { b.classList.toggle('is-on', VM.compare.has(id)); b.setAttribute('aria-pressed', VM.compare.has(id)); });
      if (on) VM.toast(`${VM.car(id).model} added to compare`, 'ok');
      return;
    }
    const st = e.target.closest('[data-scroll-to]'); if (st) { e.preventDefault(); VM.scrollTo(st.dataset.scrollTo); return; }
    if (e.target.closest('[data-to-top]')) { if (VM.lenis) VM.lenis.scrollTo(0); else window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const rm = e.target.closest('[data-tray-rm]'); if (rm) { VM.compare.toggle(rm.dataset.trayRm); return; }
    if (e.target.closest('[data-tray-clear]')) { VM.compare.set([]); return; }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-newsletter]'); if (!f) return;
    e.preventDefault(); const i = f.querySelector('input');
    if (!i.checkValidity()) { i.setAttribute('aria-invalid', 'true'); VM.toast('Please enter a valid email address.', 'warn'); i.focus(); return; }
    i.value = ''; i.setAttribute('aria-invalid', 'false'); VM.toast('Welcome to the private allocation list (demo).', 'ok');
  });

  /* ---------------- compare tray + badges ---------------- */
  const drawTray = () => {
    const ids = VM.compare.all(); const tray = $('#tray');
    const onCompare = current && current.r.name === 'compare';
    tray.classList.toggle('is-open', ids.length > 0 && !onCompare && !(current && ['configurator', 'checkout'].includes(current.r.name)));
    tray.innerHTML = `<div class="tray__inner"><span class="tray__label">Compare <b>${ids.length}/3</b></span>
      <div class="tray__cars">${ids.map(id => { const c = VM.car(id); return `<span class="tray__car" style="--accent:${c.accent}">${c.model}<button data-tray-rm="${id}" aria-label="Remove ${VM.esc(c.model)} from compare">✕</button></span>`; }).join('')}</div>
      <button class="link-btn" data-tray-clear>Clear</button>
      <a class="btn btn--primary btn--sm" href="#/compare">${ids.length > 1 ? 'Compare now' : 'Add one more'}</a></div>`;
  };
  const drawBadge = () => { const n = VM.favs.all().length; const b = $('#favBadge'); b.hidden = !n; b.textContent = n; };
  document.addEventListener('vm:store', (e) => {
    if (e.detail.key === 'compare') { drawTray(); $$('[data-cmp]').forEach(b => { const on = VM.compare.has(b.dataset.cmp); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); }); }
    if (e.detail.key === 'favs') drawBadge();
  });
  window.addEventListener('hashchange', () => setTimeout(drawTray, 700));

  /* ---------------- currency ---------------- */
  const cs = $('#currencySelect'); const mcs = $('#menuCurrency');
  cs.value = mcs.value = VM.currency();
  mcs.addEventListener('change', () => { cs.value = mcs.value; cs.dispatchEvent(new Event('change')); });
  cs.addEventListener('change', () => {
    mcs.value = cs.value;
    VM.store.set('currency', cs.value);
    $$('.price[data-eur]').forEach(p => (p.textContent = VM.money(+p.dataset.eur)));
    if (current && current.page.refresh) current.page.refresh();
    else if (current && ['inventory'].includes(current.r.name) && current.page._apply) current.page._apply();
    VM.toast(`Prices now shown in ${cs.value} (indicative demo rates)`, 'info');
  });

  const paintStatus = () => $$('[data-open-status]').forEach(n => (n.innerHTML = VM.openStatus()));

  /* ---------------- loader ---------------- */
  const runLoader = () => new Promise((resolve) => {
    const loader = $('#loader'); const count = $('#loaderCount');
    const ticks = $('.loader__ticks');
    ticks.innerHTML = Array.from({ length: 41 }, (_, i) => { const a = (-225 + i * 270 / 40) * Math.PI / 180; const r1 = i % 5 ? 74 : 68, r2 = 80; return `<line x1="${100 + Math.cos(a) * r1}" y1="${100 + Math.sin(a) * r1}" x2="${100 + Math.cos(a) * r2}" y2="${100 + Math.sin(a) * r2}" class="${i > 32 ? 'red' : ''}"/>`; }).join('');
    let seen = false; try { seen = sessionStorage.getItem('vm.seen') === '1'; sessionStorage.setItem('vm.seen', '1'); } catch (e) {}
    const dur = VM.reduced ? 300 : seen ? 1300 : 2600;
    // warm the first hero photograph while the loader runs
    VM.photos.get(VM.car('bugatti-chiron')).catch(() => {});
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur); const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      count.textContent = String(Math.round(e * 900)).padStart(3, '0');
      loader.style.setProperty('--p', e.toFixed(3));
      if (p < 1) requestAnimationFrame(step);
      else {
        loader.classList.add('is-done');
        setTimeout(() => { document.body.classList.remove('is-loading'); document.body.classList.add('is-ready'); resolve(); }, VM.reduced ? 0 : 500);
        setTimeout(() => loader.remove(), VM.reduced ? 100 : 1700);
      }
    };
    requestAnimationFrame(step);
  });

  /* ---------------- boot ---------------- */
  const boot = () => {
    $('#footer').innerHTML = VM.footer(); VM.i18n.apply($('#footer'));
    VM.initScroll();
    drawBadge();
    navigate();
    drawTray();
    VM.bindTilt($('#footer'));
    runLoader();
    setInterval(paintStatus, 60000);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
