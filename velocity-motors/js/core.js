/* VELOCITY MOTORS — core utilities, storage, photos, motion, sound */
(function () {
  const VM = window.VM;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  VM.$ = $; VM.$$ = $$;
  VM.reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  VM.finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  VM.esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  VM.car = (id) => VM.cars.find(c => c.id === id);
  VM.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  VM.lerp = (a, b, t) => a + (b - a) * t;
  VM.tier = (car) => VM.clamp(car.price / 220000, 0.7, 4);
  VM.optPrice = (car, base) => Math.round((base * VM.tier(car)) / 100) * 100;

  /* ---------------- storage ---------------- */
  const mem = {};
  VM.store = {
    get(k, d) {
      try { const v = localStorage.getItem('vm.' + k); return v == null ? d : JSON.parse(v); }
      catch (e) { return k in mem ? mem[k] : d; }
    },
    set(k, v) {
      try { localStorage.setItem('vm.' + k, JSON.stringify(v)); } catch (e) { mem[k] = v; }
      document.dispatchEvent(new CustomEvent('vm:store', { detail: { key: k } }));
    },
  };

  VM.favs = {
    all: () => VM.store.get('favs', []),
    has: (id) => VM.favs.all().includes(id),
    toggle(id) {
      const f = VM.favs.all(); const i = f.indexOf(id);
      if (i > -1) f.splice(i, 1); else f.push(id);
      VM.store.set('favs', f);
      const c = VM.car(id);
      VM.toast(i > -1 ? `${c.brand} ${c.model} removed from favourites` : `${c.brand} ${c.model} saved to your garage`, i > -1 ? 'info' : 'ok');
      return i === -1;
    },
  };
  VM.compare = {
    all: () => VM.store.get('compare', []),
    has: (id) => VM.compare.all().includes(id),
    toggle(id) {
      const f = VM.compare.all(); const i = f.indexOf(id);
      if (i > -1) f.splice(i, 1);
      else {
        if (f.length >= 3) { VM.toast('Compare holds up to three vehicles. Remove one first.', 'warn'); return false; }
        f.push(id);
      }
      VM.store.set('compare', f);
      return i === -1;
    },
    set(list) { VM.store.set('compare', list.slice(0, 3)); },
  };

  /* ---------------- money ---------------- */
  VM.currency = () => VM.store.get('currency', 'EUR');
  VM.money = (eur, opts = {}) => {
    const code = VM.currency(); const cur = VM.currencies[code];
    const v = eur * cur.rate;
    try {
      return new Intl.NumberFormat(cur.locale, { style: 'currency', currency: code, maximumFractionDigits: 0 }).format(v);
    } catch (e) { return cur.symbol + ' ' + Math.round(v).toLocaleString(); }
  };
  VM.num = (n, d = 0) => Number(n).toLocaleString('en-GB', { maximumFractionDigits: d, minimumFractionDigits: d });

  /* ---------------- toasts ---------------- */
  VM.toast = (msg, type = 'ok') => {
    const wrap = $('#toasts'); if (!wrap) return;
    const t = document.createElement('div');
    t.className = 'toast toast--' + type;
    t.innerHTML = `<span class="toast__bar"></span><p>${VM.esc(msg)}</p>`;
    wrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add('is-in'));
    setTimeout(() => { t.classList.remove('is-in'); setTimeout(() => t.remove(), 500); }, 3600);
  };

  /* ---------------- photos (Wikipedia REST API, no key needed) ---------------- */
  const PHOTO_TTL = 1000 * 60 * 60 * 24 * 7;
  const pending = {};
  const BAD = /logo|emblem|badge|map|diagram|chart|icon|signature|flag|wordmark|crest|\.svg|\.gif|\.tif/i;
  const absol = (u) => (u && u.startsWith('//') ? 'https:' + u : u);
  VM.sized = (url, w) => {
    if (!url) return url;
    if (/\/thumb\//.test(url)) return url.replace(/\/(\d+)px-([^/]+)$/, `/${w}px-$2`);
    return url;
  };
  VM.photos = {
    cached(id) {
      const c = VM.store.get('photos.' + id, null);
      if (c && Date.now() - c.t < PHOTO_TTL && c.list && c.list.length) return c.list;
      return null;
    },
    get(car) {
      const hit = this.cached(car.id);
      if (hit) return Promise.resolve(hit);
      if (pending[car.id]) return pending[car.id];
      const base = 'https://en.wikipedia.org/api/rest_v1/page/';
      const t = encodeURIComponent(car.wiki);
      const j = (u) => fetch(u, { headers: { Accept: 'application/json' } }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
      pending[car.id] = Promise.allSettled([j(base + 'summary/' + t), j(base + 'media-list/' + t)]).then(([s, m]) => {
        const list = []; const seen = new Set();
        const push = (src, title, w, h) => {
          if (!src || !title) return;
          const key = title.replace(/^File:/, '').replace(/_/g, ' ');
          if (seen.has(key) || BAD.test(key)) return;
          seen.add(key);
          list.push({ src: absol(src), title: key, page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(key.replace(/ /g, '_')), w, h });
        };
        if (s.status === 'fulfilled' && s.value.thumbnail) {
          const th = s.value.thumbnail; const orig = s.value.originalimage || {};
          const name = decodeURIComponent((orig.source || th.source).split('/').pop()).replace(/^\d+px-/, '');
          push(th.source, name, orig.width, orig.height);
        }
        if (m.status === 'fulfilled' && Array.isArray(m.value.items)) {
          m.value.items
            .filter(it => it.type === 'image' && it.srcset && it.srcset.length && it.showInGallery !== false)
            .forEach(it => push(it.srcset[0].src, it.title, it.original && it.original.width, it.original && it.original.height));
        }
        const out = list.slice(0, 8);
        if (out.length) VM.store.set('photos.' + car.id, { t: Date.now(), list: out });
        delete pending[car.id];
        return out;
      });
      return pending[car.id];
    },
  };

  /* Hydrate any .photo[data-car] inside root with real photographs */
  VM.hydratePhotos = (root = document) => {
    $$('.photo[data-car]:not([data-hydrated])', root).forEach(el => {
      el.dataset.hydrated = '1';
      const car = VM.car(el.dataset.car); if (!car) return;
      const idx = +el.dataset.idx || 0; const w = +el.dataset.w || 960;
      VM.photos.get(car).then(list => {
        if (!list.length) return;
        const p = list[idx % list.length];
        const img = new Image();
        img.decoding = 'async';
        img.alt = el.dataset.alt || `${car.brand} ${car.model}`;
        if (el.dataset.eager !== '1') img.loading = 'lazy';
        if (el.dataset.eager === '1') img.fetchPriority = 'high';
        let tries = 0;
        img.onerror = () => {
          tries++;
          if (tries === 1) img.src = p.src; // fall back to the API-provided size
          else img.remove();
        };
        img.onload = () => { el.classList.add('has-img'); };
        img.src = VM.sized(p.src, w);
        el.appendChild(img);
      });
    });
  };

  /* ---------------- reveal / counters / split ---------------- */
  let io;
  VM.observe = (root = document) => {
    if (!io) {
      io = new IntersectionObserver((entries) => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          const el = e.target;
          el.classList.add('is-in');
          if (el.dataset.count) VM.countUp(el);
          io.unobserve(el);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    }
    $$('[data-split]:not(.is-split)', root).forEach(VM.split);
    $$('[data-scrub]:not(.is-split)', root).forEach(VM.split);
    $$('[data-reveal], [data-count], [data-split]', root).forEach(el => io.observe(el));
  };
  VM.split = (el) => {
    el.classList.add('is-split');
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${VM.esc(w)}</span></span>`).join(' ');
  };
  VM.countUp = (el) => {
    const end = parseFloat(el.dataset.count); const dec = +(el.dataset.dec || 0);
    if (VM.reduced) { el.textContent = VM.num(end, dec); return; }
    const t0 = performance.now(); const dur = 1800;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur); const e = 1 - Math.pow(1 - p, 4);
      el.textContent = VM.num(end * e, dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------------- smooth scroll + parallax loop ---------------- */
  VM.initScroll = () => {
    if (window.Lenis && !VM.reduced) {
      VM.lenis = new window.Lenis({ lerp: 0.09, wheelMultiplier: 1, smoothWheel: true });
      document.documentElement.classList.add('lenis');
    }
    const header = $('#header');
    let lastY = -1;
    const loop = (t) => {
      if (VM.lenis) VM.lenis.raf(t);
      const y = window.scrollY;
      if (y !== lastY) {
        header.classList.toggle('is-scrolled', y > 40);
        header.classList.toggle('is-hidden', y > 400 && y > lastY + 2 && !document.body.classList.contains('menu-open'));
        if (y < lastY - 2) header.classList.remove('is-hidden');
        VM.updateParallax();
        lastY = y;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
    window.addEventListener('resize', () => VM.updateParallax());
  };
  VM.scrollTop = () => { if (VM.lenis) VM.lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0); };
  VM.scrollTo = (target) => {
    const el = typeof target === 'string' ? $(target) : target; if (!el) return;
    if (VM.lenis) VM.lenis.scrollTo(el, { offset: -80 }); else el.scrollIntoView({ behavior: VM.reduced ? 'auto' : 'smooth' });
  };
  VM.updateParallax = () => {
    if (VM.reduced) return;
    const vh = window.innerHeight;
    $$('[data-parallax]').forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      const speed = parseFloat(el.dataset.parallax);
      const center = r.top + r.height / 2 - vh / 2;
      el.style.transform = `translate3d(0, ${(-center * speed).toFixed(1)}px, 0) scale(${el.dataset.scale || 1.15})`;
    });
    $$('[data-hscroll]').forEach(sec => {
      const track = $('.hs__track', sec); if (!track) return;
      const r = sec.getBoundingClientRect();
      const dist = track.scrollWidth - window.innerWidth;
      sec.style.height = (dist + vh) + 'px';
      const p = VM.clamp(-r.top / (sec.offsetHeight - vh), 0, 1);
      track.style.transform = `translate3d(${-dist * p}px,0,0)`;
      const bar = $('.hs__progress i', sec); if (bar) bar.style.transform = `scaleX(${p})`;
    });
    $$('[data-scrub].is-split').forEach(el => {
      const r = el.getBoundingClientRect(); const words = el._w || (el._w = $$('.w', el));
      const p = VM.clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3), 0, 1);
      const n = Math.round(p * words.length);
      if (el._n === n) return; el._n = n;
      words.forEach((w, i) => w.classList.toggle('lit', i < n));
    });
    $$('[data-zoom-scroll]').forEach(el => {
      const r = el.getBoundingClientRect();
      const p = VM.clamp(1 - (r.top + r.height * 0.3) / vh, 0, 1);
      el.style.setProperty('--zp', p.toFixed(3));
    });
  };

  /* ---------------- tilt + magnetic ---------------- */
  VM.bindTilt = (root = document) => {
    if (!VM.finePointer || VM.reduced) return;
    $$('[data-tilt]', root).forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', ((0.5 - y) * 8).toFixed(2) + 'deg');
        el.style.setProperty('--ry', ((x - 0.5) * 10).toFixed(2) + 'deg');
        el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
    $$('[data-magnetic]', root).forEach(el => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  };

  /* ---------------- custom cursor ---------------- */
  VM.initCursor = () => {
    if (!VM.finePointer) return;
    const c = $('#cursor'); const dot = $('.cursor__dot', c); const ring = $('.cursor__ring', c); const label = $('.cursor__label', c);
    document.body.classList.add('has-cursor');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; c.classList.add('is-on'); }, { passive: true });
    document.addEventListener('pointerleave', () => c.classList.remove('is-on'));
    document.addEventListener('pointerover', (e) => {
      const t = e.target.closest('a, button, [data-cursor], input, select, textarea, label, .swatch');
      c.classList.toggle('is-hover', !!t);
      const l = t && t.dataset.cursor;
      label.textContent = l || '';
      c.classList.toggle('has-label', !!l);
    });
    addEventListener('pointerdown', () => c.classList.add('is-down'));
    addEventListener('pointerup', () => c.classList.remove('is-down'));
    const tick = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      requestAnimationFrame(tick);
    };
    tick();
  };

  /* ---------------- lightbox ---------------- */
  const lb = { list: [], i: 0, last: null };
  VM.openLightbox = (list, i = 0) => {
    lb.list = list; lb.i = i; lb.last = document.activeElement;
    const box = $('#lightbox'); box.hidden = false;
    requestAnimationFrame(() => box.classList.add('is-open'));
    VM.lockScroll(true); showLb(); $('[data-lb="close"]', box).focus();
  };
  const showLb = () => {
    const p = lb.list[lb.i]; const img = $('#lightboxImg');
    img.classList.remove('is-loaded');
    img.onload = () => img.classList.add('is-loaded');
    img.onerror = () => { if (img.src !== p.src) img.src = p.src; };
    img.src = VM.sized(p.src, 1920); img.alt = p.alt || p.title;
    $('#lightboxCap').innerHTML = `<span>${String(lb.i + 1).padStart(2, '0')} / ${String(lb.list.length).padStart(2, '0')}</span> ${VM.esc(p.caption || '')} <a href="${p.page}" target="_blank" rel="noopener">Photo: Wikimedia Commons — ${VM.esc(p.title)}</a>`;
  };
  VM.closeLightbox = () => {
    const box = $('#lightbox'); box.classList.remove('is-open');
    setTimeout(() => { box.hidden = true; }, 400); VM.lockScroll(false);
    if (lb.last) lb.last.focus();
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lb]'); if (!b) return;
    const a = b.dataset.lb;
    if (a === 'close') VM.closeLightbox();
    if (a === 'prev') { lb.i = (lb.i - 1 + lb.list.length) % lb.list.length; showLb(); }
    if (a === 'next') { lb.i = (lb.i + 1) % lb.list.length; showLb(); }
  });
  document.addEventListener('keydown', (e) => {
    if ($('#lightbox').hidden) return;
    if (e.key === 'Escape') VM.closeLightbox();
    if (e.key === 'ArrowLeft') $('[data-lb="prev"]').click();
    if (e.key === 'ArrowRight') $('[data-lb="next"]').click();
  });

  VM.lockScroll = (on) => {
    document.documentElement.classList.toggle('no-scroll', on);
    if (VM.lenis) on ? VM.lenis.stop() : VM.lenis.start();
  };

  /* ---------------- engine sound synthesis (Web Audio, no samples) ---------------- */
  VM.engine = {
    ctx: null, playing: false,
    start(car, onRpm) {
      if (this.playing) return this.stop();
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) { VM.toast('Web Audio is not supported in this browser.', 'warn'); return; }
      const ctx = this.ctx || (this.ctx = new AC());
      ctx.resume();
      const s = car.sound; const now = ctx.currentTime;
      const master = ctx.createGain(); master.gain.value = 0.0001;
      const comp = ctx.createDynamicsCompressor();
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 6;
      const shaper = ctx.createWaveShaper();
      const curve = new Float32Array(1024); const k = 8 + s.grit * 60;
      for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = ((1 + k) * x) / (1 + k * Math.abs(x)); }
      shaper.curve = curve;
      const o1 = ctx.createOscillator(); o1.type = s.type;
      const o2 = ctx.createOscillator(); o2.type = 'square';
      const o3 = ctx.createOscillator(); o3.type = 'sine';
      const g1 = ctx.createGain(); g1.gain.value = 0.5;
      const g2 = ctx.createGain(); g2.gain.value = 0.22;
      const g3 = ctx.createGain(); g3.gain.value = 0.6;
      // burble noise
      const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
      const noise = ctx.createBufferSource(); noise.buffer = nb; noise.loop = true;
      const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.Q.value = 1.2;
      const ng = ctx.createGain(); ng.gain.value = s.grit * 0.5;
      o1.connect(g1); o2.connect(g2); o3.connect(g3);
      [g1, g2, g3].forEach(g => g.connect(shaper));
      noise.connect(nf); nf.connect(ng); ng.connect(lp);
      shaper.connect(lp); lp.connect(comp); comp.connect(master); master.connect(ctx.destination);
      [o1, o2, o3, noise].forEach(o => o.start(now));
      const idle = 950; const peak = s.peak;
      // rpm script: crank, idle, two blips, full rev, settle
      const script = [[0, 0], [0.35, 1500], [0.8, idle], [1.6, idle], [1.85, peak * 0.55], [2.3, idle * 1.1], [2.9, idle], [3.3, peak * 0.7], [3.65, idle * 1.2], [4.3, idle], [5.4, peak], [6.4, idle * 1.4], [7.6, idle], [8.4, idle]];
      const rpmAt = (t) => {
        for (let i = 1; i < script.length; i++) {
          if (t <= script[i][0]) {
            const [t0, r0] = script[i - 1]; const [t1, r1] = script[i];
            const p = (t - t0) / (t1 - t0); const e = r1 > r0 ? 1 - Math.pow(1 - p, 2) : p * p * (3 - 2 * p);
            return r0 + (r1 - r0) * e;
          }
        }
        return idle;
      };
      master.gain.setTargetAtTime(0.35, now, 0.08);
      this.playing = true;
      const t0 = performance.now();
      const step = () => {
        if (!this.playing) return;
        const t = (performance.now() - t0) / 1000;
        const rpm = Math.max(300, rpmAt(t));
        const f = (rpm / 60) * (s.cyl / 2);
        const ct = ctx.currentTime;
        o1.frequency.setTargetAtTime(f, ct, 0.02);
        o2.frequency.setTargetAtTime(f / 2, ct, 0.02);
        o3.frequency.setTargetAtTime(f / 4 + s.base * 0.3, ct, 0.02);
        lp.frequency.setTargetAtTime(400 + rpm * 0.55, ct, 0.03);
        nf.frequency.setTargetAtTime(f * 1.5, ct, 0.03);
        master.gain.setTargetAtTime(0.18 + 0.32 * (rpm / peak), ct, 0.05);
        onRpm && onRpm(rpm, peak);
        if (t > 8.4) { this.stop(); return; }
        requestAnimationFrame(step);
      };
      step();
      this._nodes = { o1, o2, o3, noise, master };
      this._onRpm = onRpm;
    },
    stop() {
      if (!this.playing) return;
      this.playing = false;
      const n = this._nodes; const ct = this.ctx.currentTime;
      n.master.gain.setTargetAtTime(0.0001, ct, 0.15);
      setTimeout(() => { try { [n.o1, n.o2, n.o3, n.noise].forEach(o => o.stop()); } catch (e) {} }, 700);
      this._onRpm && this._onRpm(0, 1, true);
    },
  };

  /* ---------------- showroom open status ---------------- */
  VM.openStatus = () => {
    const d = new Date(); const h = d.getHours() + d.getMinutes() / 60; const day = d.getDay();
    const open = day !== 0 && h >= 10 && h < 19;
    return open ? '<span class="dot dot--on"></span> Amsterdam showroom open now' : '<span class="dot"></span> Closed — opens 10:00';
  };
})();
