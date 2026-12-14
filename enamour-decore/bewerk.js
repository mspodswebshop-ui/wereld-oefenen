// Bewerkmodus: klik op teksten en foto's van de website om ze direct aan te passen.
(async () => {
  const api = async (u, o = {}) => {
    const r = await fetch(u, { ...o, headers: { 'Content-Type': 'application/json', ...(o.headers || {}) }, credentials: 'same-origin' });
    if (r.status === 401) { location.href = '/beheer'; throw new Error('auth'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.fout || 'Er ging iets mis.');
    return j;
  };
  try { await api('/api/admin/check'); } catch { return; }
  const site = await api('/api/admin/site');
  const F = (k) => site.velden.find((f) => f.key === k);
  const cur = (k) => site.velden.find((f) => f.key === k).waarde || F(k).origineel;

  const textCh = {}, imgCh = {}, cfgCh = {};
  const count = () => Object.keys(textCh).length + Object.keys(imgCh).length + Object.keys(cfgCh).length;

  /* ---------- stijl ---------- */
  const css = document.createElement('style');
  css.textContent = `
  html.bw .rv{opacity:1!important;transform:none!important}
  html.bw .callbar{display:none!important}
  html.bw body{padding-bottom:110px!important}
  html.bw [data-edit]{outline:2px dashed transparent;outline-offset:4px;border-radius:4px;cursor:text;transition:outline-color .2s;min-width:1em}
  html.bw [data-edit]:hover{outline-color:rgba(184,149,90,.75)}
  html.bw [data-edit]:focus{outline:2px solid #b8955a;background:rgba(255,253,249,.7)}
  html.bw [data-edit].bw-ch{outline:2px solid #b8955a}
  html.bw img[data-img]{cursor:pointer;transition:filter .2s,outline-color .2s;outline:3px solid transparent;outline-offset:-3px}
  html.bw img[data-img]:hover{filter:brightness(.82);outline-color:#b8955a}
  html.bw img[data-img].bw-ch{outline-color:#b8955a}
  .bw-tip{position:fixed;z-index:9998;pointer-events:none;background:#3a2e25;color:#fff;font:500 13px/1 Jost,system-ui,sans-serif;padding:8px 12px;border-radius:999px;opacity:0;transition:opacity .15s;white-space:nowrap}
  .bw-bar{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;width:min(980px,calc(100vw - 20px));background:#2c231c;color:#fff;border-radius:20px;padding:10px 12px;box-shadow:0 14px 40px rgba(0,0,0,.35);font:15px/1.3 Jost,system-ui,sans-serif}
  .bw-bar b{font-weight:600;margin-right:4px;display:flex;align-items:center;gap:8px}
  .bw-bar b i{width:9px;height:9px;border-radius:50%;background:#7fd19b;display:inline-block}
  .bw-bar .sp{flex:1}
  .bw-bar button,.bw-bar a{font:500 14px Jost,system-ui,sans-serif;border:1px solid rgba(255,255,255,.25);background:transparent;color:#fff;border-radius:999px;min-height:38px;padding:0 14px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px}
  .bw-bar button:hover,.bw-bar a:hover{border-color:#fff}
  .bw-bar .pri{background:#b8955a;border-color:#b8955a}
  .bw-bar .pri:disabled{opacity:.5;cursor:default}
  .bw-bar .cnt{background:#fff;color:#2c231c;border-radius:999px;font-size:12px;padding:1px 7px;font-weight:600}
  .bw-pop{position:fixed;left:50%;bottom:calc(max(14px,env(safe-area-inset-bottom)) + 76px);transform:translateX(-50%);z-index:9999;width:min(460px,calc(100vw - 20px));max-height:70vh;overflow:auto;background:#fffdf9;color:#3a2e25;border-radius:18px;padding:18px 20px;box-shadow:0 14px 40px rgba(0,0,0,.3);font:15px/1.4 Jost,system-ui,sans-serif}
  .bw-pop h4{font:500 22px "Cormorant Garamond",serif;margin:0 0 12px}
  .bw-pop label{display:grid;gap:5px;margin-bottom:12px;font-weight:500;font-size:14px}
  .bw-pop input[type=text]{padding:10px 12px;border:1px solid #e6dacb;border-radius:10px;font:15px Jost,sans-serif;background:#faf6f0;color:#3a2e25}
  .bw-pop .cl{display:flex;gap:10px;align-items:center;margin-bottom:12px}
  .bw-pop .cl input[type=color]{width:48px;height:40px;border:1px solid #e6dacb;border-radius:10px;padding:2px;background:none;cursor:pointer}
  .bw-pop .cl span{flex:1;font-size:14px;font-weight:500}
  .bw-pop .x{float:right;border:0;background:none;font-size:22px;cursor:pointer;color:#76665a;line-height:1}
  .bw-pop .lk{border:1px solid #e6dacb;background:#faf6f0;border-radius:999px;padding:8px 14px;cursor:pointer;font:500 14px Jost,sans-serif;color:#3a2e25}
  .bw-gal{position:relative}
  .bw-gal::after{content:"Galerij: foto's toevoegen of verwijderen doe je via Meer instellingen";position:absolute;top:-10px;right:0;background:#b8955a;color:#fff;font:500 13px Jost,sans-serif;padding:6px 12px;border-radius:999px}
  .bw-busy{opacity:.5}
  @media(max-width:640px){.bw-bar{border-radius:16px;gap:6px}.bw-bar .hide-s{display:none}.bw-bar button,.bw-bar a{padding:0 11px;min-height:36px}.bw-gal::after{position:static;display:inline-block;margin-bottom:8px}}
  `;
  document.head.append(css);
  document.documentElement.classList.add('bw');
  document.querySelectorAll('.rv').forEach((e) => e.classList.add('in'));
  document.querySelectorAll('details').forEach((d) => (d.open = true));
  document.getElementById('galerij')?.querySelector('.ghead')?.classList.add('bw-gal');

  /* ---------- teksten ---------- */
  const textOf = (el) => {
    const c = el.cloneNode(true);
    const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/[\s\u00a0]+/g, ' ');
    c.querySelectorAll('em,i').forEach((e) => e.replaceWith('*' + e.textContent + '*'));
    c.querySelectorAll('br').forEach((e) => e.replaceWith('\n'));
    c.querySelectorAll('div,p').forEach((e) => e.before('\n'));
    return c.textContent.split('\n').map((l) => l.replace(/ {2,}/g, ' ').trim()).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  };
  const orig = {};
  document.querySelectorAll('[data-edit]').forEach((el) => {
    orig[el.dataset.edit] = textOf(el);
    el.contentEditable = 'true';
    el.spellcheck = true;
    el.addEventListener('input', () => {
      const t = textOf(el);
      if (t !== orig[el.dataset.edit]) { textCh[el.dataset.edit] = t; el.classList.add('bw-ch'); } else { delete textCh[el.dataset.edit]; el.classList.remove('bw-ch'); }
      upd();
    });
    el.addEventListener('paste', (e) => { e.preventDefault(); document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain')); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' && /^H\d|SUMMARY|B$|SPAN/.test(el.tagName)) { e.preventDefault(); el.blur(); } });
  });
  // links en vragen niet laten springen tijdens het typen
  document.addEventListener('click', (e) => {
    if (e.target.closest('.bw-bar,.bw-pop')) return;
    const ed = e.target.closest('[data-edit]');
    if (ed) { if (e.target.closest('a,summary')) e.preventDefault(); return; }
    const im = e.target.closest('img[data-img]');
    if (im) { e.preventDefault(); e.stopPropagation(); pickImg(im.dataset.img); }
  }, true);
  document.querySelectorAll('summary').forEach((s) => s.addEventListener('keyup', (e) => { if (e.key === ' ') e.preventDefault(); }));

  /* ---------- tip bij muis ---------- */
  const tip = document.createElement('div'); tip.className = 'bw-tip'; document.body.append(tip);
  document.addEventListener('mousemove', (e) => {
    const im = e.target.closest('img[data-img]'), ed = e.target.closest('[data-edit]');
    if (!im && !ed) { tip.style.opacity = 0; return; }
    tip.textContent = im ? 'Klik om deze foto te vervangen' : 'Klik om te typen';
    tip.style.left = Math.min(e.clientX + 14, innerWidth - tip.offsetWidth - 8) + 'px'; tip.style.top = e.clientY + 18 + 'px'; tip.style.opacity = 1;
  });

  /* ---------- foto's ---------- */
  const file = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true }); document.body.append(file);
  let target = null;
  function pickImg(key) { target = key; file.value = ''; file.click(); }
  async function prep(f, max, logo) {
    const url = URL.createObjectURL(f);
    try {
      const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Deze foto kan niet gelezen worden.')); i.src = url; });
      const r = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * r); c.height = Math.round(im.naturalHeight * r);
      const x = c.getContext('2d'); if (!logo) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.drawImage(im, 0, 0, c.width, c.height);
      const tb = (t, q) => new Promise((ok) => c.toBlob(ok, t, q));
      let b = await tb('image/webp', 0.84); if (!b || b.type !== 'image/webp') b = logo ? await tb('image/png') : await tb('image/jpeg', 0.85);
      return b;
    } finally { URL.revokeObjectURL(url); }
  }
  file.addEventListener('change', async () => {
    const f = file.files[0], key = target; if (!f || !key) return;
    const logo = /^(logo|icoon)/.test(key);
    const els = document.querySelectorAll(`[data-img="${key}"]`);
    els.forEach((e) => e.classList.add('bw-busy'));
    try {
      const b = await prep(f, key === 'icoon' ? 512 : logo ? 1200 : 1800, logo);
      const r = await fetch('/api/admin/media', { method: 'POST', headers: { 'Content-Type': b.type }, body: b, credentials: 'same-origin' });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.fout || 'Uploaden lukte niet.');
      imgCh[key] = j.url;
      els.forEach((e) => { if (e.tagName === 'LINK') e.href = j.url; else { e.src = j.url; e.removeAttribute('width'); e.removeAttribute('height'); e.classList.add('bw-ch'); } });
      upd();
    } catch (err) { alert(err.message); }
    els.forEach((e) => e.classList.remove('bw-busy'));
  });

  /* ---------- balk ---------- */
  const bar = document.createElement('div'); bar.className = 'bw-bar';
  bar.innerHTML = `<b><i></i>Bewerkmodus</b><span class="sp hide-s" style="opacity:.75;font-size:14px">Klik op een tekst of foto</span>
    <button data-p="kleur">Kleuren</button><button data-p="info">Gegevens</button><button data-p="logo" class="hide-s">Icoon</button>
    <a href="/beheer#ontwerp">Meer instellingen</a><span class="sp"></span>
    <button data-a="stop">Stoppen</button><button class="pri" data-a="save" disabled>Opslaan <span class="cnt" hidden>0</span></button>`;
  document.body.append(bar);
  const saveB = bar.querySelector('[data-a=save]'), cnt = saveB.querySelector('.cnt');
  function upd() { const n = count(); saveB.disabled = !n; cnt.hidden = !n; cnt.textContent = n; }
  let pop = null;
  const closePop = () => { pop?.remove(); pop = null; };
  const root = document.documentElement.style;
  const COLORS = [['accent', 'Accentkleur (goud)'], ['donker', 'Donkere kleur'], ['achtergrond', 'Achtergrond']];
  function applyColors() {
    const a = cfgCh.accent ?? cur('accent'), d = cfgCh.donker ?? cur('donker'), b = cfgCh.achtergrond ?? cur('achtergrond');
    const set = (k, v) => root.setProperty(k, v);
    set('--gold', a); set('--ink', d); set('--bg', b);
    set('--paper', `color-mix(in srgb,#fff 62%,${b})`); set('--sand', `color-mix(in srgb,${a} 16%,${b})`); set('--sand2', `color-mix(in srgb,${a} 28%,${b})`);
    set('--line', `color-mix(in srgb,${a} 24%,${b})`); set('--soft', `color-mix(in srgb,${d} 72%,${b})`); set('--brown', `color-mix(in srgb,${a} 50%,${d})`);
  }
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function openPop(kind) {
    if (pop && pop.dataset.k === kind) return closePop();
    closePop(); pop = document.createElement('div'); pop.className = 'bw-pop'; pop.dataset.k = kind;
    if (kind === 'kleur') {
      pop.innerHTML = `<button class="x" aria-label="Sluiten">×</button><h4>Kleuren</h4>${COLORS.map(([k, l]) => `<div class="cl"><span>${l}</span><input type="color" data-col="${k}" value="${esc(cfgCh[k] ?? cur(k))}"></div>`).join('')}<button class="lk" data-reset>Standaardkleuren</button>`;
      pop.addEventListener('input', (e) => { const k = e.target.dataset.col; if (!k) return; if (e.target.value === cur(k)) delete cfgCh[k]; else cfgCh[k] = e.target.value; applyColors(); upd(); });
      pop.querySelector('[data-reset]').onclick = () => { COLORS.forEach(([k]) => { const o = F(k).origineel; if (o === cur(k)) delete cfgCh[k]; else cfgCh[k] = o; pop.querySelector(`[data-col=${k}]`).value = o; }); applyColors(); upd(); };
    } else if (kind === 'info') {
      const K = ['naam', 'telefoon', 'whatsapp', 'instagram', 'stad'];
      pop.innerHTML = `<button class="x" aria-label="Sluiten">×</button><h4>Gegevens</h4>${K.map((k) => `<label>${esc(F(k).label)}<input type="text" data-cf="${k}" value="${esc(cfgCh[k] ?? site.velden.find((f) => f.key === k).waarde)}" placeholder="${esc(F(k).origineel)}"></label>`).join('')}<p style="margin:0;color:#76665a;font-size:13px">Na opslaan worden deze overal op de site aangepast.</p>`;
      pop.addEventListener('input', (e) => { const k = e.target.dataset.cf; if (!k) return; if (e.target.value === site.velden.find((f) => f.key === k).waarde) delete cfgCh[k]; else cfgCh[k] = e.target.value; upd(); });
    } else if (kind === 'logo') {
      pop.innerHTML = `<button class="x" aria-label="Sluiten">×</button><h4>Icoon</h4><p style="margin:0 0 12px">Het kleine plaatje in het tabblad van de browser en op het beginscherm van een telefoon.</p><button class="lk" data-ic>Icoon vervangen</button>`;
      pop.querySelector('[data-ic]').onclick = () => pickImg('icoon');
    }
    pop.querySelector('.x').onclick = closePop;
    document.body.append(pop);
  }
  bar.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.p) return openPop(b.dataset.p);
    if (b.dataset.a === 'stop') { if (count() && !confirm('Je hebt wijzigingen die nog niet zijn opgeslagen. Toch stoppen?')) return; location.href = '/'; }
    if (b.dataset.a === 'save') {
      saveB.disabled = true; saveB.firstChild.textContent = 'Opslaan... ';
      try {
        if (Object.keys(textCh).length) await api('/api/admin/teksten', { method: 'PUT', body: JSON.stringify(textCh) });
        if (Object.keys(imgCh).length || Object.keys(cfgCh).length) await api('/api/admin/site', { method: 'PUT', body: JSON.stringify({ cfg: cfgCh, img: imgCh }) });
        for (const o of [textCh, imgCh, cfgCh]) for (const k in o) delete o[k];
        location.reload();
      } catch (err) { if (err.message !== 'auth') alert('Opslaan lukte niet: ' + err.message); saveB.firstChild.textContent = 'Opslaan '; upd(); }
    }
  });
  addEventListener('beforeunload', (e) => { if (count()) { e.preventDefault(); e.returnValue = ''; } });
})();
