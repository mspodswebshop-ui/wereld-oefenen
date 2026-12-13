/* VELOCITY MOTORS — configurator */
(function () {
  const VM = window.VM; const $ = VM.$, $$ = VM.$$;
  const O = VM.options;

  VM.cfg = {
    factoryPaint(car) {
      const rgb = (h) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
      const c = rgb(car.color);
      return O.paint.reduce((best, p) => { const d = rgb(p.hex).reduce((a, v, i) => a + (v - c[i]) ** 2, 0); return d < best.d ? { d, p } : best; }, { d: Infinity, p: O.paint[0] }).p;
    },
    defaults(car) { return { paint: this.factoryPaint(car).id, wheels: 'five', rim: 'gloss', caliper: 'black', interior: 'onyx', packages: [] }; },
    encode: (s) => [s.paint, s.wheels, s.rim, s.caliper, s.interior, s.packages.join('+')].join('.'),
    decode(code, car) {
      const d = this.defaults(car); if (!code) return d;
      const [paint, wheels, rim, caliper, interior, pk] = String(code).split('.');
      const ok = (list, v, fb) => (list.some(x => x.id === v) ? v : fb);
      return {
        paint: ok(O.paint, paint, d.paint), wheels: ok(O.wheels, wheels, d.wheels), rim: ok(O.rimFinish, rim, d.rim),
        caliper: ok(O.calipers, caliper, d.caliper), interior: ok(O.interior, interior, d.interior),
        packages: (pk || '').split('+').filter(p => O.packages.some(x => x.id === p)),
      };
    },
    lines(car, s) {
      const f = (list, id) => list.find(x => x.id === id);
      const items = [
        ['Paint', f(O.paint, s.paint)], ['Wheels', f(O.wheels, s.wheels)], ['Wheel finish', f(O.rimFinish, s.rim)],
        ['Brake calipers', f(O.calipers, s.caliper)], ['Interior', f(O.interior, s.interior)],
        ...s.packages.map(p => ['Package', f(O.packages, p)]),
      ];
      const fp = this.factoryPaint(car).id;
      return items.map(([k, o]) => ({ k, name: o.name, price: (k === 'Paint' && o.id === fp) ? 0 : VM.optPrice(car, o.price) }));
    },
    total(car, s) { return car.price + this.lines(car, s).reduce((a, l) => a + l.price, 0); },
    visual(s) {
      const f = (list, id) => list.find(x => x.id === id);
      return { paint: f(O.paint, s.paint).hex, wheel: f(O.wheels, s.wheels).style, rim: f(O.rimFinish, s.rim).hex, caliper: f(O.calipers, s.caliper).hex, carbon: s.packages.includes('carbon') };
    },
  };

  VM.pages.configurator = {
    title: 'Configurator',
    render(params, query) {
      const car = VM.car(params[0]) || VM.car('lamborghini-revuelto');
      this._car = car; this._s = VM.cfg.decode(query.b, car); this._view = 'studio'; this._env = 'studio';
      return `
      <section class="cfg" style="--accent:${car.accent}">
        <div class="cfg__stage env-studio" id="cfgStage">
          <div class="cfg__top">
            <div class="cfg__title"><p class="eyebrow">Configurator · ${car.brand}</p><h1 id="cfgName">${car.model}</h1></div>
            <div class="seg seg--views" role="tablist" aria-label="Preview view">
              ${[['studio', 'Exterior'], ['wheel', 'Wheel'], ['interior', 'Interior'], ['photo', 'Photo']].map((v, i) => `<button role="tab" data-v="${v[0]}" class="${i === 0 ? 'is-on' : ''}" aria-selected="${i === 0}">${v[1]}</button>`).join('')}
            </div>
          </div>
          <div class="cfg__view" id="cfgView" aria-live="polite"></div>
          <div class="cfg__envs" role="group" aria-label="Lighting environment">
            ${[['studio', 'Studio'], ['night', 'Night'], ['dawn', 'Dawn']].map((e, i) => `<button data-env="${e[0]}" class="${i === 0 ? 'is-on' : ''}" aria-pressed="${i === 0}">${e[1]}</button>`).join('')}
          </div>
          <div class="cfg__caption" id="cfgCaption"></div>
        </div>
        <aside class="cfg__panel" aria-label="Configuration options">
          <div class="cfg__models" role="radiogroup" aria-label="Choose model">
            ${VM.cars.map(c => `<a href="#/configurator/${c.id}" role="radio" aria-checked="${c.id === car.id}" class="cfg__model ${c.id === car.id ? 'is-on' : ''}" style="--accent:${c.accent}"><small>${c.brand}</small>${c.model}</a>`).join('')}
          </div>
          <div class="cfg__groups" id="cfgGroups" data-lenis-prevent></div>
        </aside>
        <div class="cfg__bar">
          <div class="cfg__total"><small>Your build · demo price</small><strong id="cfgTotal" aria-live="polite">—</strong><span id="cfgMonthly" class="muted"></span></div>
          <div class="cfg__actions">
            <button class="btn btn--ghost btn--sm" id="cfgReset">Reset</button>
            <button class="btn btn--ghost btn--sm" id="cfgShare">Copy link</button>
            <button class="btn btn--ghost btn--sm" id="cfgSave"><span>Save<span class="hide-sm"> build</span></span></button>
            <a class="btn btn--primary btn--sm" id="cfgReserve" href="#"><span>Reserve<span class="hide-sm"> this build</span></span></a>
          </div>
        </div>
      </section>`;
    },
    mount(el) {
      const car = this._car;
      const groups = $('#cfgGroups', el);
      const swatchGroup = (key, title, list, render) => `
        <details class="cfg__group" ${key === 'paint' ? 'open' : ''} data-group="${key}">
          <summary><span>${title}</span><em data-sel="${key}"></em><i aria-hidden="true"></i></summary>
          <div class="cfg__opts cfg__opts--${key}" role="radiogroup" aria-label="${title}">${list.map(render).join('')}</div>
        </details>`;
      groups.innerHTML =
        swatchGroup('paint', 'Paint', O.paint, p => `<button class="opt opt--swatch" role="radio" data-k="paint" data-id="${p.id}" style="--c:${p.hex}" aria-label="${p.name}, ${p.type}"><span class="opt__sw"></span><span class="opt__name">${p.name}<small>${p.type} · ${p.id === VM.cfg.factoryPaint(car).id ? 'Factory colour · Included' : p.price ? '+' + VM.money(VM.optPrice(car, p.price)) : 'Included'}</small></span></button>`) +
        swatchGroup('wheels', 'Wheels', O.wheels, w => `<button class="opt opt--wheel" role="radio" data-k="wheels" data-id="${w.id}" aria-label="${w.name}"><svg viewBox="0 0 100 100" aria-hidden="true">${VM.wheelSVG(50, 50, 46, w.style, '#c7ccd3', '#2d8cff', false, 'o' + w.id)}</svg><span class="opt__name">${w.name}<small>${w.price ? '+' + VM.money(VM.optPrice(car, w.price)) : 'Included'}</small></span></button>`) +
        swatchGroup('rim', 'Wheel finish', O.rimFinish, p => `<button class="opt opt--swatch" role="radio" data-k="rim" data-id="${p.id}" style="--c:${p.hex}" aria-label="${p.name}"><span class="opt__sw"></span><span class="opt__name">${p.name}<small>${p.price ? '+' + VM.money(VM.optPrice(car, p.price)) : 'Included'}</small></span></button>`) +
        swatchGroup('caliper', 'Brake calipers', O.calipers, p => `<button class="opt opt--swatch" role="radio" data-k="caliper" data-id="${p.id}" style="--c:${p.hex}" aria-label="${p.name} calipers"><span class="opt__sw"></span><span class="opt__name">${p.name}<small>${p.price ? '+' + VM.money(VM.optPrice(car, p.price)) : 'Included'}</small></span></button>`) +
        swatchGroup('interior', 'Interior', O.interior, p => `<button class="opt opt--int" role="radio" data-k="interior" data-id="${p.id}" style="--c:${p.leather}; --s:${p.stitch}" aria-label="${p.name}"><span class="opt__sw opt__sw--int"></span><span class="opt__name">${p.name}<small>${p.trim} trim · ${p.price ? '+' + VM.money(VM.optPrice(car, p.price)) : 'Included'}</small></span></button>`) +
        `<details class="cfg__group" data-group="packages"><summary><span>Packages</span><em data-sel="packages"></em><i aria-hidden="true"></i></summary>
          <div class="cfg__opts cfg__opts--pk">${O.packages.map(p => `<label class="pk"><input type="checkbox" data-pk="${p.id}"><span class="pk__box"></span><span class="pk__txt"><b>${p.name}</b><small>${p.desc}</small></span><em>+${VM.money(VM.optPrice(car, p.price))}</em></label>`).join('')}</div></details>` +
        `<div class="cfg__summary"><h3>Summary</h3><ul id="cfgLines"></ul></div>`;

      let shown = 0;
      const tween = (to) => {
        const from = shown; const t0 = performance.now(); const out = $('#cfgTotal', el);
        const step = (t) => { const p = Math.min(1, (t - t0) / 600); const e = 1 - Math.pow(1 - p, 3); shown = from + (to - from) * e; if (out) out.textContent = VM.money(shown); if (p < 1) requestAnimationFrame(step); };
        if (VM.reduced) { shown = to; out.textContent = VM.money(to); } else requestAnimationFrame(step);
      };

      const drawView = (changed) => {
        const s = this._s; const v = VM.cfg.visual(s); const view = $('#cfgView', el);
        const cap = $('#cfgCaption', el);
        const intr = O.interior.find(x => x.id === s.interior);
        let html = '';
        if (this._view === 'studio') {
          html = `<div class="cfg__car ${changed === 'paint' ? 'is-paint' : ''}"><div class="stage-floor"></div>${VM.carSVG(car, { ...v, spin: changed === 'wheels' || changed === 'rim', label: `${car.model} in ${O.paint.find(p => p.id === s.paint).name}` })}<div class="cfg__reflect" aria-hidden="true">${VM.carSVG(car, v)}</div></div>`;
          cap.textContent = `${O.paint.find(p => p.id === s.paint).name} · ${O.wheels.find(w => w.id === s.wheels).name} · ${O.calipers.find(w => w.id === s.caliper).name} calipers`;
        } else if (this._view === 'wheel') {
          html = `<div class="cfg__wheel"><svg viewBox="0 0 400 400" role="img" aria-label="Wheel close-up">${VM.wheelSVG(200, 200, 180, v.wheel, v.rim, v.caliper, true, 'big')}</svg></div>`;
          cap.textContent = `${O.wheels.find(w => w.id === s.wheels).name} in ${O.rimFinish.find(w => w.id === s.rim).name}`;
        } else if (this._view === 'interior') {
          html = `<div class="cfg__int">${VM.interiorSVG(intr)}</div>`;
          cap.textContent = `${intr.name} · contrast stitching · ${intr.trim} trim`;
        } else {
          html = `<div class="cfg__photo">${VM.photo(car, 0, 1280, 'photo--contain')}</div>`;
          cap.textContent = 'Factory photograph for reference (Wikimedia Commons). Your configuration is shown in the Exterior view.';
        }
        view.innerHTML = html;
        if (this._view === 'photo') VM.hydratePhotos(view);
      };

      const sync = (changed) => {
        const s = this._s;
        $$('.opt[data-k]', el).forEach(b => { const on = s[b.dataset.k] === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-checked', on); });
        $$('[data-pk]', el).forEach(i => (i.checked = s.packages.includes(i.dataset.pk)));
        const nm = (list, id) => list.find(x => x.id === id).name;
        $('[data-sel=paint]', el).textContent = nm(O.paint, s.paint);
        $('[data-sel=wheels]', el).textContent = nm(O.wheels, s.wheels);
        $('[data-sel=rim]', el).textContent = nm(O.rimFinish, s.rim);
        $('[data-sel=caliper]', el).textContent = nm(O.calipers, s.caliper);
        $('[data-sel=interior]', el).textContent = nm(O.interior, s.interior);
        $('[data-sel=packages]', el).textContent = s.packages.length ? s.packages.length + ' selected' : 'None';
        const lines = VM.cfg.lines(car, s);
        $('#cfgLines', el).innerHTML = `<li><span>${car.brand} ${car.model}</span><b>${VM.money(car.price)}</b></li>` + lines.map(l => `<li><span>${l.k}: ${l.name}</span><b>${l.price ? '+' + VM.money(l.price) : 'Incl.'}</b></li>`).join('') + `<li class="is-total"><span>Total (demo)</span><b>${VM.money(VM.cfg.total(car, s))}</b></li>`;
        const total = VM.cfg.total(car, s);
        tween(total);
        const r = 0.049 / 12, n = 48, P0 = total * 0.7, B = total * 0.35;
        $('#cfgMonthly', el).textContent = `or approx. ${VM.money((P0 - B / Math.pow(1 + r, n)) * r / (1 - Math.pow(1 + r, -n)))}/mo (illustrative)`;
        const code = VM.cfg.encode(s);
        $('#cfgReserve', el).href = `#/checkout/${car.id}?b=${code}`;
        history.replaceState(null, '', `#/configurator/${car.id}?b=${code}`);
        if (changed !== 'packages' || this._view === 'studio') drawView(changed);
      };

      groups.addEventListener('click', (e) => {
        const b = e.target.closest('.opt[data-k]'); if (!b) return;
        this._s[b.dataset.k] = b.dataset.id;
        if (b.dataset.k === 'interior' && this._view !== 'interior') setView('interior');
        else if ((b.dataset.k === 'wheels' || b.dataset.k === 'rim') && this._view === 'photo') setView('studio');
        else if ((b.dataset.k === 'paint' || b.dataset.k === 'caliper') && (this._view === 'interior' || this._view === 'photo')) setView('studio');
        sync(b.dataset.k);
      });
      groups.addEventListener('change', (e) => {
        const i = e.target.closest('[data-pk]'); if (!i) return;
        const set = new Set(this._s.packages); i.checked ? set.add(i.dataset.pk) : set.delete(i.dataset.pk);
        this._s.packages = O.packages.map(p => p.id).filter(id => set.has(id));
        sync('packages');
      });
      // keyboard arrows in radio groups
      groups.addEventListener('keydown', (e) => {
        const b = e.target.closest('.opt[data-k]'); if (!b || !['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(e.key)) return;
        e.preventDefault(); const sib = $$(`.opt[data-k="${b.dataset.k}"]`, el); const i = sib.indexOf(b);
        const n = sib[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1) + sib.length) % sib.length]; n.focus(); n.click();
      });
      const setView = (v) => {
        this._view = v;
        $$('[data-v]', el).forEach(b => { b.classList.toggle('is-on', b.dataset.v === v); b.setAttribute('aria-selected', b.dataset.v === v); });
        drawView();
      };
      $$('[data-v]', el).forEach(b => b.addEventListener('click', () => setView(b.dataset.v)));
      $$('[data-env]', el).forEach(b => b.addEventListener('click', () => {
        $$('[data-env]', el).forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
        const st = $('#cfgStage', el); st.classList.remove('env-studio', 'env-night', 'env-dawn'); st.classList.add('env-' + b.dataset.env);
      }));
      $('#cfgReset', el).addEventListener('click', () => { this._s = VM.cfg.defaults(car); sync('paint'); VM.toast('Configuration reset', 'info'); });
      $('#cfgSave', el).addEventListener('click', () => {
        const code = VM.cfg.encode(this._s); const builds = VM.store.get('builds', []).filter(b => !(b.car === car.id && b.code === code));
        builds.push({ car: car.id, code, cfg: JSON.parse(JSON.stringify(this._s)), total: VM.cfg.total(car, this._s), created: Date.now() });
        VM.store.set('builds', builds.slice(-12));
        VM.toast('Build saved to My Garage', 'ok');
      });
      $('#cfgShare', el).addEventListener('click', () => {
        const url = location.href;
        const done = () => VM.toast('Shareable link copied to clipboard', 'ok');
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(done, () => prompt('Copy this link:', url));
        else prompt('Copy this link:', url);
      });
      this._sync = sync;
      sync('paint');
    },
    refresh() { this._sync && this._sync('packages'); },
  };
})();
