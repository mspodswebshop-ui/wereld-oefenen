/* VELOCITY MOTORS — simulated reservation checkout (no real payments) */
(function () {
  const VM = window.VM; const $ = VM.$, $$ = VM.$$;

  const luhn = (num) => { const d = num.replace(/\D/g, ''); if (d.length < 13) return false; let s = 0; for (let i = 0; i < d.length; i++) { let n = +d[d.length - 1 - i]; if (i % 2) { n *= 2; if (n > 9) n -= 9; } s += n; } return s % 10 === 0; };
  const brandOf = (n) => /^4/.test(n) ? 'VISA' : /^(5[1-5]|2[2-7])/.test(n) ? 'MASTERCARD' : /^3[47]/.test(n) ? 'AMEX' : 'CARD';

  VM.pages.checkout = {
    title: 'Reserve',
    render(params, query) {
      const car = VM.car(params[0]);
      if (!car) {
        return `<section class="phero phero--compact"><div class="container phero__content"><p class="eyebrow">Simulated reservation</p><h1 class="display display--xl" data-split>Choose your vehicle</h1><p class="lead">Select a car to begin a demo reservation. No real payment is ever taken.</p></div></section>
        <section class="container"><div class="grid">${VM.cars.map((c, i) => VM.card(c, i).replace(`href="#/vehicle/${c.id}" aria-label`, `href="#/checkout/${c.id}" aria-label`)).join('')}</div></section>`;
      }
      this._car = car; this._cfg = VM.cfg.decode(query.b, car); this._hasBuild = !!query.b;
      this._st = { step: 0, delivery: 'collect', care: false, showroom: VM.showrooms.find(s => s.city === car.location) ? VM.showrooms.find(s => s.city === car.location).id : 'ams', date: null, slot: '11:00', pay: 'card' };
      return `
      <section class="co container" style="--accent:${car.accent}">
        <div class="demo-banner" role="note"><b>DEMO CHECKOUT</b> No real payment is processed. Use test card <code>4242 4242 4242 4242</code>, any future date, any CVC.</div>
        <div class="co__head">
          <div><p class="eyebrow">Reservation · ${car.brand}</p><h1 class="display">${car.model}</h1></div>
          <ol class="steps" id="coSteps">${['Build', 'Details', 'Handover', 'Deposit', 'Confirmed'].map((s, i) => `<li data-step="${i}"><i>${i + 1}</i><span>${s}</span></li>`).join('')}</ol>
        </div>
        <div class="co__layout">
          <div class="co__main" id="coMain"></div>
          <aside class="co__sum" id="coSum" aria-label="Order summary"></aside>
        </div>
      </section>`;
    },
    mount(el) {
      const car = this._car; if (!car) { VM.hydratePhotos(el); VM.observe(el); return; }
      const st = this._st; const cfg = this._cfg;
      const deposit = Math.max(5000, Math.round(car.price * 0.02 / 1000) * 1000);
      const deliveryFee = () => st.delivery === 'home' ? VM.optPrice(car, 2900) : 0;
      const careFee = () => st.care ? VM.optPrice(car, 4900) : 0;
      const total = () => VM.cfg.total(car, cfg) + deliveryFee() + careFee();
      const v = VM.cfg.visual(cfg);

      const summary = () => {
        const lines = VM.cfg.lines(car, cfg).filter(l => l.price);
        $('#coSum', el).innerHTML = `
          <div class="co__sumcar"><div class="stage-floor"></div>${VM.carSVG(car, { ...v })}</div>
          <h3>${car.brand} ${car.model}</h3>
          <p class="muted">${VM.options.paint.find(p => p.id === cfg.paint).name} · ${VM.options.wheels.find(w => w.id === cfg.wheels).name}</p>
          <ul class="co__lines">
            <li><span>Vehicle (demo price)</span><b>${VM.money(car.price)}</b></li>
            ${lines.map(l => `<li><span>${l.name}</span><b>+${VM.money(l.price)}</b></li>`).join('')}
            ${deliveryFee() ? `<li><span>Enclosed home delivery</span><b>+${VM.money(deliveryFee())}</b></li>` : ''}
            ${careFee() ? `<li><span>Velocity Care 3 years</span><b>+${VM.money(careFee())}</b></li>` : ''}
            <li class="is-total"><span>Total (demo)</span><b>${VM.money(total())}</b></li>
            <li class="is-dep"><span>Refundable deposit due today</span><b>${VM.money(deposit)}</b></li>
          </ul>
          ${this._hasBuild ? '' : `<a class="link-btn" href="#/configurator/${car.id}">Personalise in the configurator →</a>`}
          <p class="fineprint">Demonstration only. No contract is formed and no money is charged.</p>`;
      };

      const steps = () => $$('#coSteps li', el).forEach((li, i) => { li.classList.toggle('is-on', i === st.step); li.classList.toggle('is-done', i < st.step); li.setAttribute('aria-current', i === st.step ? 'step' : 'false'); });

      const views = [
        () => `<h2>Your build</h2>
          <div class="co__build">${VM.cfg.lines(car, cfg).map(l => `<div><small>${l.k}</small><b>${l.name}</b></div>`).join('')}</div>
          <fieldset class="co__choice"><legend>Delivery</legend>
            <label class="radiocard"><input type="radio" name="delivery" value="collect" ${st.delivery === 'collect' ? 'checked' : ''}><span><b>Gallery collection</b><small>A private unveiling at your chosen gallery.</small><em>Included</em></span></label>
            <label class="radiocard"><input type="radio" name="delivery" value="home" ${st.delivery === 'home' ? 'checked' : ''}><span><b>Enclosed home delivery</b><small>Climate-controlled transport to your door, anywhere in Europe.</small><em>+${VM.money(VM.optPrice(car, 2900))}</em></span></label>
          </fieldset>
          <label class="toggle toggle--card"><input type="checkbox" name="care" ${st.care ? 'checked' : ''}><span></span><div><b>Velocity Care · 3 years</b><small>Scheduled maintenance, tyres and 24/7 roadside concierge. +${VM.money(VM.optPrice(car, 4900))}</small></div></label>
          <div class="co__nav"><a class="btn btn--ghost" href="#/vehicle/${car.id}">Back to vehicle</a><button class="btn btn--primary" data-next>Continue to details</button></div>`,
        () => `<h2>Your details</h2>
          <form class="cform__grid" id="coDetails" novalidate>
            <label class="field"><span>First name *</span><input name="first" required autocomplete="given-name" value="${VM.esc(st.first || '')}"><em class="err">Required.</em></label>
            <label class="field"><span>Last name *</span><input name="last" required autocomplete="family-name" value="${VM.esc(st.last || '')}"><em class="err">Required.</em></label>
            <label class="field"><span>Email *</span><input name="email" type="email" required autocomplete="email" value="${VM.esc(st.email || '')}"><em class="err">Enter a valid email.</em></label>
            <label class="field"><span>Phone *</span><input name="phone" type="tel" required pattern="[0-9+ \\(\\)\\-]{7,}" autocomplete="tel" value="${VM.esc(st.phone || '')}"><em class="err">Enter a valid phone number.</em></label>
            <label class="field field--full"><span>Address *</span><input name="address" required autocomplete="street-address" value="${VM.esc(st.address || '')}"><em class="err">Required.</em></label>
            <label class="field"><span>City *</span><input name="city" required autocomplete="address-level2" value="${VM.esc(st.city || '')}"><em class="err">Required.</em></label>
            <label class="field"><span>Country</span><select name="country" autocomplete="country-name">${['Netherlands', 'Belgium', 'Germany', 'France', 'Monaco', 'Switzerland', 'United Kingdom', 'United Arab Emirates', 'Other'].map(c => `<option ${st.country === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
          </form>
          <div class="co__nav"><button class="btn btn--ghost" data-prev>Back</button><button class="btn btn--primary" data-next>Continue to handover</button></div>`,
        () => {
          const days = Array.from({ length: 21 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 7); return d; }).filter(d => d.getDay() !== 0);
          return `<h2>Handover</h2>
          <fieldset class="co__choice"><legend>${st.delivery === 'home' ? 'Dispatching gallery' : 'Collection gallery'}</legend><div class="co__shows">
            ${VM.showrooms.map(s => `<label class="radiocard radiocard--sm"><input type="radio" name="showroom" value="${s.id}" ${st.showroom === s.id ? 'checked' : ''}><span><b>${s.city}</b><small>${s.name}</small></span></label>`).join('')}
          </div></fieldset>
          <fieldset class="co__choice"><legend>Date</legend><div class="dates" role="radiogroup" aria-label="Handover date">
            ${days.map(d => { const iso = d.toISOString().slice(0, 10); return `<label class="date"><input type="radio" name="date" value="${iso}" ${st.date === iso ? 'checked' : ''}><span><small>${d.toLocaleDateString(VM.loc(), { weekday: 'short' })}</small><b>${d.getDate()}</b><small>${d.toLocaleDateString(VM.loc(), { month: 'short' })}</small></span></label>`; }).join('')}
          </div><p class="err-msg" id="dateErr" hidden>Please choose a date.</p></fieldset>
          <fieldset class="co__choice"><legend>Time</legend><div class="chips">
            ${['10:00', '11:00', '13:30', '15:00', '17:00'].map(t => `<label class="chipcheck"><input type="radio" name="slot" value="${t}" ${st.slot === t ? 'checked' : ''}><span>${t}</span></label>`).join('')}
          </div></fieldset>
          <div class="co__nav"><button class="btn btn--ghost" data-prev>Back</button><button class="btn btn--primary" data-next>Continue to deposit</button></div>`;
        },
        () => `<h2>Refundable deposit</h2>
          <p class="muted">Secure your allocation with a fully refundable demo deposit of <b>${VM.money(deposit)}</b>.</p>
          <div class="seg seg--pay" role="tablist" aria-label="Payment method"><button role="tab" data-pay="card" class="${st.pay === 'card' ? 'is-on' : ''}" aria-selected="${st.pay === 'card'}">Card</button><button role="tab" data-pay="bank" class="${st.pay === 'bank' ? 'is-on' : ''}" aria-selected="${st.pay === 'bank'}">Bank transfer</button></div>
          ${st.pay === 'card' ? `
          <div class="paycard">
            <div class="ccard" id="ccard"><div class="ccard__inner">
              <div class="ccard__front"><div class="ccard__chip"></div><span class="ccard__brand" id="ccBrand">CARD</span><div class="ccard__num" id="ccNum">•••• •••• •••• ••••</div><div class="ccard__row"><div><small>Card holder</small><span id="ccName">YOUR NAME</span></div><div><small>Expires</small><span id="ccExp">MM/YY</span></div></div><span class="ccard__demo">DEMO</span></div>
              <div class="ccard__back"><div class="ccard__strip"></div><div class="ccard__cvc"><small>CVC</small><span id="ccCvc">•••</span></div><p>Simulated card for demonstration purposes only.</p></div>
            </div></div>
            <form class="cform__grid" id="coPay" novalidate autocomplete="off">
              <label class="field field--full"><span>Card number</span><input name="num" inputmode="numeric" required maxlength="23" placeholder="4242 4242 4242 4242" autocomplete="off"><em class="err">Enter a valid card number (try 4242 4242 4242 4242).</em></label>
              <label class="field field--full"><span>Name on card</span><input name="holder" required autocomplete="off" value="${VM.esc(((st.first || '') + ' ' + (st.last || '')).trim())}"><em class="err">Required.</em></label>
              <label class="field"><span>Expiry (MM/YY)</span><input name="exp" required inputmode="numeric" maxlength="5" placeholder="12/29" autocomplete="off"><em class="err">Enter a future date.</em></label>
              <label class="field"><span>CVC</span><input name="cvc" required inputmode="numeric" maxlength="4" pattern="^[0-9]{3,4}$" placeholder="123" autocomplete="off"><em class="err">3 or 4 digits.</em></label>
            </form>
          </div>` : `
          <div class="bank"><dl><div><dt>Beneficiary</dt><dd>Velocity Motors B.V. (fictional)</dd></div><div><dt>IBAN</dt><dd>NL00 DEMO 0000 0000 00</dd></div><div><dt>Reference</dt><dd>${car.id.toUpperCase().slice(0, 10)}-${(st.last || 'CLIENT').toUpperCase()}</dd></div><div><dt>Amount</dt><dd>${VM.money(deposit)}</dd></div></dl><p class="fineprint">This IBAN is not real. Do not transfer money.</p></div>`}
          <label class="check check--consent"><input type="checkbox" id="coTerms" required><span></span>I understand this is a demonstration and no payment will be taken.<em class="err">Please confirm.</em></label>
          <div class="co__nav"><button class="btn btn--ghost" data-prev>Back</button><button class="btn btn--primary" data-pay-now>${st.pay === 'card' ? 'Pay ' + VM.money(deposit) + ' (demo)' : 'Confirm reservation (demo)'}</button></div>
          <div class="processing" id="processing" hidden><div class="processing__ring"></div><p id="procMsg">Contacting issuing bank…</p></div>`,
        () => {
          const r = this._res; const show = VM.showrooms.find(s => s.id === r.showroomId);
          return `<div class="confirm">
            <svg viewBox="0 0 52 52" class="check-anim check-anim--lg" aria-hidden="true"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-15"/></svg>
            <p class="eyebrow">Reservation ${r.ref}</p>
            <h2 class="display">It’s yours, ${VM.esc(st.first)}.</h2>
            <p class="lead">Your ${car.brand} ${car.model} is reserved (demo). A confirmation would be sent to ${VM.esc(st.email)}.</p>
            <div class="countdown" id="countdown" aria-label="Time until handover"></div>
            <ol class="next-steps">
              <li><b>Today</b><span>Deposit authorised (simulated) · ${r.payment}</span></li>
              <li><b>Within 24 h</b><span>Your personal delivery specialist calls to finalise specification.</span></li>
              <li><b>${new Date(r.date).toLocaleDateString(VM.loc(), { weekday: 'long', day: 'numeric', month: 'long' })} · ${r.slot}</b><span>${r.delivery} — ${show.name}, ${show.city}.</span></li>
            </ol>
            <div class="btn-row">
              <button class="btn btn--primary" id="icsBtn">Add to calendar</button>
              <button class="btn btn--ghost" id="receiptBtn">Download confirmation</button>
              <a class="btn btn--ghost" href="#/garage">View in My Garage</a>
            </div>
          </div>`;
        },
      ];

      const go = (n) => {
        st.step = n; steps(); const main = $('#coMain', el);
        main.classList.remove('is-in'); void main.offsetWidth;
        main.innerHTML = views[n](); main.classList.add('is-in'); summary();
        bind(n);
        if (n > 0) VM.scrollTo('#coSteps');
      };

      const bind = (n) => {
        const main = $('#coMain', el);
        main.querySelectorAll('[data-prev]').forEach(b => b.addEventListener('click', () => go(n - 1)));
        if (n === 0) {
          main.addEventListener('change', (e) => {
            if (e.target.name === 'delivery') st.delivery = e.target.value;
            if (e.target.name === 'care') st.care = e.target.checked;
            summary();
          });
          $('[data-next]', main).addEventListener('click', () => go(1));
        }
        if (n === 1) {
          $('[data-next]', main).addEventListener('click', () => {
            const f = $('#coDetails', main); if (!VM.validate(f)) return;
            ['first', 'last', 'email', 'phone', 'address', 'city', 'country'].forEach(k => (st[k] = f[k].value.trim()));
            go(2);
          });
        }
        if (n === 2) {
          main.addEventListener('change', (e) => { if (['showroom', 'date', 'slot'].includes(e.target.name)) st[e.target.name] = e.target.value; if (e.target.name === 'date') $('#dateErr', main).hidden = true; });
          $('[data-next]', main).addEventListener('click', () => { if (!st.date) { $('#dateErr', main).hidden = false; $('.dates input', main).focus(); return; } go(3); });
        }
        if (n === 3) {
          $$('[data-pay]', main).forEach(b => b.addEventListener('click', () => { st.pay = b.dataset.pay; go(3); }));
          const f = $('#coPay', main);
          if (f) {
            const card = $('#ccard', main);
            f.num.addEventListener('input', () => {
              const d = f.num.value.replace(/\D/g, '').slice(0, 19); f.num.value = d.replace(/(.{4})/g, '$1 ').trim();
              $('#ccNum', main).textContent = (d + '•'.repeat(Math.max(0, 16 - d.length))).replace(/(.{4})/g, '$1 ').trim();
              $('#ccBrand', main).textContent = brandOf(d);
              f.num.setCustomValidity(luhn(d) ? '' : 'invalid');
            });
            f.holder.addEventListener('input', () => ($('#ccName', main).textContent = f.holder.value.toUpperCase() || 'YOUR NAME'));
            $('#ccName', main).textContent = f.holder.value.toUpperCase() || 'YOUR NAME';
            f.exp.addEventListener('input', () => {
              let d = f.exp.value.replace(/\D/g, '').slice(0, 4); if (d.length > 2) d = d.slice(0, 2) + '/' + d.slice(2); f.exp.value = d;
              $('#ccExp', main).textContent = d || 'MM/YY';
              const [m, y] = d.split('/').map(Number); const now = new Date();
              const valid = m >= 1 && m <= 12 && y >= 0 && new Date(2000 + y, m, 0) >= new Date(now.getFullYear(), now.getMonth(), 1) && d.length === 5;
              f.exp.setCustomValidity(valid ? '' : 'invalid');
            });
            f.cvc.addEventListener('input', () => { f.cvc.value = f.cvc.value.replace(/\D/g, '').slice(0, 4); $('#ccCvc', main).textContent = f.cvc.value || '•••'; });
            f.cvc.addEventListener('focus', () => card.classList.add('is-flipped'));
            f.cvc.addEventListener('blur', () => card.classList.remove('is-flipped'));
            f.num.setCustomValidity('invalid'); f.exp.setCustomValidity('invalid');
          }
          $('[data-pay-now]', main).addEventListener('click', () => {
            const terms = $('#coTerms', main); const okTerms = terms.checked;
            terms.closest('.check').classList.toggle('is-invalid', !okTerms);
            if (f && !VM.validate(f)) return;
            if (!okTerms) { terms.focus(); return; }
            const proc = $('#processing', main); proc.hidden = false;
            const msgs = ['Contacting issuing bank…', 'Running 3-D Secure check (simulated)…', 'Authorising demo deposit…', 'Allocating your vehicle…'];
            msgs.forEach((m, i) => setTimeout(() => { const p = $('#procMsg', main); if (p) p.textContent = m; }, i * 750));
            setTimeout(() => {
              const show = VM.showrooms.find(s => s.id === st.showroom);
              const digits = f ? f.num.value.replace(/\D/g, '') : '';
              this._res = {
                ref: 'VMR-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 4).toUpperCase(),
                car: car.id, code: VM.cfg.encode(cfg), total: total(), deposit, showroom: `${show.name}, ${show.city}`, showroomId: show.id,
                delivery: st.delivery === 'home' ? 'Enclosed home delivery' : 'Gallery collection', date: st.date, slot: st.slot,
                name: `${st.first} ${st.last}`, email: st.email, payment: f ? `${brandOf(digits)} •••• ${digits.slice(-4)}` : 'Bank transfer (pending, demo)',
                status: 'Confirmed', created: Date.now(),
              };
              const all = VM.store.get('reservations', []); all.push(this._res); VM.store.set('reservations', all);
              VM.toast('Reservation confirmed (demo)', 'ok');
              go(4);
            }, msgs.length * 750 + 300);
          });
        }
        if (n === 4) {
          const r = this._res; const target = new Date(`${r.date}T${r.slot}:00`);
          const tick = () => {
            const cd = $('#countdown', el); if (!cd) return clearInterval(this._cd);
            const ms = Math.max(0, target - Date.now()); const d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60, s = Math.floor(ms / 1000) % 60;
            cd.innerHTML = [[d, 'days'], [h, 'hours'], [m, 'min'], [s, 'sec']].map(([v, l]) => `<div><b>${String(v).padStart(2, '0')}</b><span>${l}</span></div>`).join('');
          };
          tick(); this._cd = setInterval(tick, 1000);
          $('#icsBtn', el).addEventListener('click', () => {
            const show = VM.showrooms.find(s => s.id === r.showroomId);
            const dt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
            const end = new Date(target.getTime() + 2 * 36e5);
            const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Velocity Motors//Demo//EN', 'BEGIN:VEVENT', `UID:${r.ref}@velocity-motors.example`, `DTSTAMP:${dt(new Date())}`, `DTSTART:${dt(target)}`, `DTEND:${dt(end)}`, `SUMMARY:Handover — ${car.brand} ${car.model} (demo)`, `LOCATION:${show.name}, ${show.address}`, `DESCRIPTION:Reservation ${r.ref}. Demonstration only.`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
            VM.download(`velocity-handover-${r.ref}.ics`, ics, 'text/calendar');
          });
          $('#receiptBtn', el).addEventListener('click', () => {
            const lines = VM.cfg.lines(car, cfg);
            const html = `<!doctype html><html><head><meta charset="utf-8"><title>Reservation ${r.ref}</title><style>body{font:15px/1.6 Inter,Helvetica,Arial,sans-serif;max-width:720px;margin:48px auto;padding:0 24px;color:#111}h1{font-weight:300;letter-spacing:-.02em}table{width:100%;border-collapse:collapse}td{padding:8px 0;border-bottom:1px solid #ddd}td:last-child{text-align:right}.demo{background:#eef4ff;border:1px solid #2d8cff;padding:12px 16px;border-radius:8px}</style></head><body>
              <p style="letter-spacing:.3em;font-size:12px">VELOCITY MOTORS</p><h1>Reservation confirmation</h1><p class="demo"><b>DEMONSTRATION DOCUMENT.</b> Velocity Motors is fictional. No contract exists and no payment was taken.</p>
              <p><b>Reference:</b> ${r.ref}<br><b>Client:</b> ${VM.esc(r.name)} (${VM.esc(r.email)})<br><b>Handover:</b> ${r.date} ${r.slot} — ${VM.esc(r.showroom)} (${r.delivery})<br><b>Payment:</b> ${r.payment}</p>
              <table><tr><td>${car.brand} ${car.model} (demo price)</td><td>${VM.money(car.price)}</td></tr>${lines.map(l => `<tr><td>${l.k}: ${l.name}</td><td>${l.price ? '+' + VM.money(l.price) : 'Incl.'}</td></tr>`).join('')}<tr><td><b>Total (demo)</b></td><td><b>${VM.money(r.total)}</b></td></tr><tr><td>Refundable deposit (simulated)</td><td>${VM.money(r.deposit)}</td></tr></table>
              <p style="color:#777;font-size:12px;margin-top:32px">Generated ${new Date().toLocaleString(VM.loc())} · velocity-motors.example</p></body></html>`;
            VM.download(`velocity-reservation-${r.ref}.html`, html, 'text/html');
          });
        }
      };

      this._summary = summary;
      go(0);
    },
    unmount() { clearInterval(this._cd); },
    refresh() { this._car && this._summary && this._summary(); },
  };

  VM.download = (name, content, type) => {
    const blob = new Blob([content], { type }); const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    VM.toast('Downloaded ' + name, 'ok');
  };
})();
