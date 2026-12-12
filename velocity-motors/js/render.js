/* VELOCITY MOTORS — SVG studio renderer + shared templates */
(function () {
  const VM = window.VM;
  let uid = 0;

  /* ---------- colour helpers ---------- */
  const hex2rgb = (h) => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb2hex = (r, g, b) => '#' + [r, g, b].map(v => Math.round(VM.clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  VM.mix = mix;
  VM.lum = (h) => { const [r, g, b] = hex2rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };

  /* ---------- body geometry ---------- */
  const P = {
    super: {
      wheels: [[255, 318, 56], [752, 318, 56]], arch: 70,
      body: (v) => {
        let top;
        if (v === 'nine11') top = 'C 140 262 250 248 360 238 C 400 234 425 230 448 224 C 495 192 535 172 580 166 C 625 161 660 163 700 172 C 770 186 860 210 935 226';
        else if (v === 'chiron') top = 'C 140 270 250 254 360 242 C 400 237 425 232 445 226 C 490 196 520 176 560 166 C 610 158 660 160 700 170 C 770 186 850 204 930 214';
        else if (v === 'wedge') top = 'L 360 242 L 448 226 L 560 168 C 610 160 660 160 700 170 L 905 212 C 930 216 940 220 944 230';
        else top = 'C 140 268 250 252 360 240 C 400 236 425 232 445 226 C 490 196 520 176 560 166 C 610 158 660 160 700 172 C 770 192 840 206 905 214 C 930 218 944 226 946 240';
        return `M 92 330 C 78 326 72 312 78 300 L 92 282 ${top} L 948 292 C 948 312 940 328 922 334 L 820 334 A 70 70 0 1 0 684 334 L 323 334 A 70 70 0 1 0 187 334 L 110 334 C 100 334 94 332 92 330 Z`;
      },
      glass: (v) => v === 'nine11'
        ? 'M 462 226 C 505 198 540 180 580 174 C 625 169 660 171 692 180 C 730 190 760 200 780 208 C 680 216 560 222 462 226 Z'
        : 'M 455 228 C 495 200 525 182 562 174 C 602 168 650 170 690 180 L 714 204 C 650 213 560 221 455 228 Z',
      shoulder: 'M 110 292 C 300 262 600 246 930 250',
      sill: 'M 330 318 C 450 314 580 314 680 318',
      head: 'M 92 286 C 120 276 150 270 176 266 L 170 278 C 145 282 118 288 96 294 Z',
      tail: 'M 930 222 L 946 236 L 946 252 L 928 248 Z',
      intake: 'M 640 252 C 680 248 712 252 724 262 L 712 300 C 690 300 660 296 646 292 Z',
      door: 'M 450 236 L 470 320',
      mirror: 'M 455 226 C 440 214 448 204 470 206 L 478 222 Z',
    },
    saloon: {
      wheels: [[240, 315, 60], [770, 315, 60]], arch: 72,
      body: (v) => {
        let top;
        if (v === 'estate') top = 'C 620 154 760 152 870 158 C 905 162 930 176 945 198 L 952 250';
        else if (v === 'gt') top = 'C 620 154 680 155 722 162 C 800 178 880 206 948 228 L 952 250';
        else top = 'C 620 154 700 154 760 162 C 810 172 850 196 880 214 C 915 218 935 220 948 228 L 952 250';
        return `M 70 322 C 60 316 58 300 62 288 L 70 268 C 120 252 230 244 360 238 C 395 236 410 232 425 228 C 470 196 510 176 560 164 ${top} C 954 290 950 312 935 330 L 840 330 A 72 72 0 1 0 700 330 L 310 330 A 72 72 0 1 0 170 330 L 90 330 C 80 330 74 327 70 322 Z`;
      },
      glass: (v) => v === 'estate'
        ? 'M 440 228 C 480 200 515 182 562 172 C 640 162 780 160 868 166 C 896 170 912 182 922 214 C 760 222 560 226 440 228 Z'
        : v === 'gt'
          ? 'M 440 228 C 480 200 515 182 562 172 C 620 164 680 164 722 170 C 770 180 810 196 836 212 C 720 220 560 226 440 228 Z'
          : 'M 440 228 C 480 200 515 182 562 172 C 620 164 690 164 745 170 C 790 178 830 198 852 216 C 720 222 560 226 440 228 Z',
      pillars: (v) => v === 'estate' ? ['M 650 166 L 646 224', 'M 790 162 L 792 220'] : ['M 650 166 L 646 224'],
      shoulder: 'M 80 280 C 300 258 620 248 945 252',
      sill: 'M 318 314 C 450 310 580 310 692 314',
      head: 'M 66 276 C 100 266 140 260 172 258 L 166 272 C 130 276 98 282 68 290 Z',
      tail: 'M 932 230 L 950 236 L 951 256 L 930 252 Z',
      door: 'M 520 236 L 516 318',
      mirror: 'M 440 226 C 425 214 432 204 456 206 L 464 222 Z',
    },
    suv: {
      wheels: [[235, 305, 68], [775, 305, 68]], arch: 80,
      body: () => 'M 62 318 C 52 300 52 270 58 250 L 66 222 C 120 206 250 198 380 194 C 405 193 420 190 432 186 C 470 150 500 128 540 118 C 620 108 780 106 890 110 C 915 112 928 122 935 140 L 948 210 C 952 260 952 300 945 330 L 851 330 A 80 80 0 1 0 699 330 L 311 330 A 80 80 0 1 0 159 330 L 80 330 C 72 328 66 324 62 318 Z',
      glass: () => 'M 448 188 C 480 156 510 136 545 128 C 620 120 780 118 880 122 L 905 182 C 760 186 600 188 448 188 Z',
      pillars: () => ['M 640 124 L 638 188', 'M 790 121 L 792 186'],
      shoulder: 'M 70 240 C 300 222 620 212 942 214',
      sill: 'M 322 312 C 450 308 580 308 688 312',
      head: 'M 60 226 C 90 218 120 214 150 212 L 146 226 C 115 228 88 232 60 238 Z',
      tail: 'M 936 150 L 946 156 L 948 214 L 938 212 Z',
      door: 'M 560 194 L 556 312',
      grille: 'M 54 236 L 70 234 L 72 292 L 56 294 Z',
      mirror: 'M 452 186 C 436 174 444 162 468 164 L 474 182 Z',
    },
  };

  /* ---------- wheels ---------- */
  VM.wheelSVG = (cx, cy, r, style = 'five', rim = '#c7ccd3', caliper = '#1f8bff', spin = false, id = 'w') => {
    const rimD = mix(rim, '#000000', 0.45); const rimL = mix(rim, '#ffffff', 0.35);
    const R = r * 0.71; let spokes = '';
    const rot = (n, f) => Array.from({ length: n }, (_, i) => f(i * 360 / n)).join('');
    if (style === 'five') {
      spokes = rot(5, a => `<path transform="rotate(${a} ${cx} ${cy})" d="M ${cx - r * .07} ${cy - r * .15} L ${cx - r * .13} ${cy - R} L ${cx + r * .13} ${cy - R} L ${cx + r * .07} ${cy - r * .15} Z" fill="url(#rim-${id})"/>`);
    } else if (style === 'y') {
      spokes = rot(5, a => `<path transform="rotate(${a} ${cx} ${cy})" d="M ${cx - r * .05} ${cy - r * .15} L ${cx - r * .05} ${cy - r * .42} L ${cx - r * .21} ${cy - R} L ${cx - r * .12} ${cy - R - 1} L ${cx} ${cy - r * .5} L ${cx + r * .12} ${cy - R - 1} L ${cx + r * .21} ${cy - R} L ${cx + r * .05} ${cy - r * .42} L ${cx + r * .05} ${cy - r * .15} Z" fill="url(#rim-${id})"/>`);
    } else if (style === 'mesh') {
      spokes = rot(10, a => `<g transform="rotate(${a} ${cx} ${cy})"><line x1="${cx}" y1="${cy - r * .15}" x2="${cx + R * Math.sin(.32)}" y2="${cy - R * Math.cos(.32)}" stroke="url(#rim-${id})" stroke-width="${r * .055}" stroke-linecap="round"/><line x1="${cx}" y1="${cy - r * .15}" x2="${cx - R * Math.sin(.32)}" y2="${cy - R * Math.cos(.32)}" stroke="url(#rim-${id})" stroke-width="${r * .055}" stroke-linecap="round"/></g>`);
    } else if (style === 'turbine') {
      spokes = rot(14, a => `<path transform="rotate(${a} ${cx} ${cy})" d="M ${cx} ${cy - r * .16} Q ${cx + r * .24} ${cy - r * .4} ${cx + r * .13} ${cy - R} L ${cx + r * .03} ${cy - R} Q ${cx + r * .11} ${cy - r * .42} ${cx - r * .03} ${cy - r * .16} Z" fill="url(#rim-${id})"/>`);
    } else { // aero
      spokes = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#rim-${id})"/>` +
        rot(5, a => `<rect transform="rotate(${a} ${cx} ${cy})" x="${cx - r * .07}" y="${cy - R + r * .06}" width="${r * .14}" height="${r * .26}" rx="${r * .07}" fill="#0b0c0e" opacity=".85"/>`) +
        `<circle cx="${cx}" cy="${cy}" r="${R * .55}" fill="none" stroke="${rimD}" stroke-width="${r * .02}"/>`;
    }
    return `<g class="wheel">
      <defs>
        <linearGradient id="rim-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${rimL}"/><stop offset=".5" stop-color="${rim}"/><stop offset="1" stop-color="${rimD}"/></linearGradient>
        <radialGradient id="disc-${id}"><stop offset=".3" stop-color="#5a5e66"/><stop offset=".9" stop-color="#2a2c31"/><stop offset="1" stop-color="#1b1c20"/></radialGradient>
      </defs>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#0a0a0b"/>
      <circle cx="${cx}" cy="${cy}" r="${r * .93}" fill="none" stroke="#1d1e22" stroke-width="${r * .05}"/>
      <circle cx="${cx}" cy="${cy}" r="${r * .76}" fill="${mix(rim, '#000', .75)}"/>
      <circle cx="${cx}" cy="${cy}" r="${r * .6}" fill="url(#disc-${id})"/>
      <path d="M ${cx + r * .3} ${cy - r * .58} A ${r * .62} ${r * .62} 0 0 1 ${cx + r * .62} ${cy - r * .08} L ${cx + r * .44} ${cy - r * .06} A ${r * .44} ${r * .44} 0 0 0 ${cx + r * .2} ${cy - r * .41} Z" fill="${caliper}"/>
      <g class="${spin ? 'spin' : ''}" style="transform-origin:${cx}px ${cy}px">${spokes}
        <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${rimL}" stroke-width="${r * .035}"/>
        <circle cx="${cx}" cy="${cy}" r="${r * .17}" fill="url(#rim-${id})"/>
        <circle cx="${cx}" cy="${cy}" r="${r * .09}" fill="#0d0e10"/>
        <path d="M ${cx - r * .045} ${cy - r * .035} L ${cx} ${cy + r * .045} L ${cx + r * .045} ${cy - r * .035}" fill="none" stroke="#2d8cff" stroke-width="${r * .018}"/>
      </g>
    </g>`;
  };

  /* ---------- whole car ---------- */
  VM.carSVG = (car, o = {}) => {
    const id = 'c' + (++uid);
    const geo = P[car.profile] || P.super; const v = car.variant;
    const paint = o.paint || car.color;
    const rim = o.rim || '#1a1c20'; const cal = o.caliper || '#1f8bff';
    const wheel = o.wheel || 'five';
    const light = mix(paint, '#ffffff', 0.42), dark = mix(paint, '#000000', 0.55), deep = mix(paint, '#000000', 0.8);
    const carbon = o.carbon;
    const pillars = geo.pillars ? geo.pillars(v) : [];
    const ground = car.profile === 'suv' ? 373 : 374;
    const wheels = geo.wheels.map((w, i) => VM.wheelSVG(w[0], w[1], w[2], wheel, rim, cal, o.spin, id + 'w' + i)).join('');
    const wing = v === 'nine11' ? `<path d="M 842 214 L 858 168 L 952 160 L 958 172 L 872 180 L 862 220 Z" fill="${carbon ? '#16171a' : dark}"/><path d="M 850 166 L 958 158 L 960 166 L 852 174 Z" fill="${carbon ? '#25272b' : paint}"/>` : '';
    const cline = v === 'chiron' ? `<path d="M 470 236 C 520 210 610 206 650 232 C 616 280 580 312 470 318" fill="none" stroke="${mix(paint, '#c9ced6', .7)}" stroke-width="7" stroke-linecap="round" opacity=".9"/>` : '';
    const splitter = carbon ? `<path d="M 74 332 L 190 334 L 186 342 L 84 340 Z" fill="#141518"/><path d="M 830 334 L 940 330 L 936 342 L 836 342 Z" fill="#141518"/>` : '';
    return `<svg class="carsvg" viewBox="0 0 1000 420" role="img" aria-label="${VM.esc(o.label || `${car.brand} ${car.model} studio rendering`)}" preserveAspectRatio="xMidYMid meet">
      <defs>
        <linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="${light}"/><stop offset=".32" stop-color="${paint}"/><stop offset=".6" stop-color="${dark}"/><stop offset="1" stop-color="${deep}"/>
        </linearGradient>
        <linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".22"/><stop offset=".55" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4656"/><stop offset=".5" stop-color="#0d1118"/><stop offset="1" stop-color="#05070a"/></linearGradient>
        <radialGradient id="${id}s" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".85"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
        <linearGradient id="${id}h" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#9fd0ff"/></linearGradient>
        <clipPath id="${id}c"><path d="${geo.body(v)}"/></clipPath>
      </defs>
      <ellipse cx="500" cy="${ground}" rx="470" ry="22" fill="url(#${id}s)"/>
      <g class="carsvg__body">
        <path d="${geo.body(v)}" fill="url(#${id}p)"/>
        <g clip-path="url(#${id}c)">
          <rect x="0" y="0" width="1000" height="420" fill="url(#${id}r)" class="carsvg__sheen"/>
          <path d="${geo.shoulder}" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="2.5"/>
          <path d="${geo.sill}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="10"/>
          ${geo.door ? `<path d="${geo.door}" stroke="#000" stroke-opacity=".35" stroke-width="2"/>` : ''}
          ${geo.intake ? `<path d="${geo.intake}" fill="#08090b" opacity=".85"/>` : ''}
          ${cline}
        </g>
        <path d="${geo.glass(v)}" fill="url(#${id}g)"/>
        <path d="${geo.glass(v)}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="3"/>
        ${pillars.map(p => `<path d="${p}" stroke="${deep}" stroke-width="9"/>`).join('')}
        ${geo.mirror ? `<path d="${geo.mirror}" fill="${carbon ? '#151619' : dark}"/>` : ''}
        ${geo.grille ? `<path d="${geo.grille}" fill="#d9dde2"/><path d="M 58 244 L 69 243 M 58 256 L 69 255 M 58 268 L 70 267 M 58 280 L 70 279" stroke="#7d838b" stroke-width="2"/>` : ''}
        <path d="${geo.head}" fill="url(#${id}h)" class="carsvg__head"/>
        <path d="${geo.tail}" fill="#ff2a36" class="carsvg__tail"/>
        ${wing}${splitter}
      </g>
      ${wheels}
    </svg>`;
  };

  /* ---------- interior composition ---------- */
  VM.interiorSVG = (opt) => {
    const id = 'i' + (++uid);
    const L = opt.leather, S = opt.stitch;
    const Ld = mix(L, '#000', .45), Ll = mix(L, '#fff', .18);
    const trim = opt.trim === 'wood'
      ? `<linearGradient id="${id}t" x1="0" x2="1" y1="0" y2=".2"><stop offset="0" stop-color="#3b2314"/><stop offset=".2" stop-color="#6b4026"/><stop offset=".35" stop-color="#4a2c19"/><stop offset=".6" stop-color="#7a4b2c"/><stop offset=".8" stop-color="#4b2d1a"/><stop offset="1" stop-color="#6a3f24"/></linearGradient>`
      : opt.trim === 'aluminium'
        ? `<linearGradient id="${id}t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#d9dde2"/><stop offset=".5" stop-color="#9aa1aa"/><stop offset="1" stop-color="#c3c8cf"/></linearGradient>`
        : `<pattern id="${id}t" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#141518"/><rect width="7" height="7" fill="#24262b"/><rect x="7" y="7" width="7" height="7" fill="#24262b"/></pattern>`;
    return `<svg class="intsvg" viewBox="0 0 1000 560" role="img" aria-label="Interior: ${VM.esc(opt.name)} with ${opt.trim} trim">
      <defs>
        ${trim}
        <linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="${Ld}"/><stop offset=".5" stop-color="${Ll}"/><stop offset="1" stop-color="${Ld}"/></linearGradient>
        <pattern id="${id}q" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="34" height="34" fill="${L}"/><rect width="34" height="34" fill="url(#${id}l)" opacity=".25"/>
          <path d="M0 0 H34 M0 0 V34" stroke="${S}" stroke-width="1.6" stroke-dasharray="3 3"/>
        </pattern>
        <radialGradient id="${id}v" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#1b2230"/><stop offset="1" stop-color="#050608"/></radialGradient>
      </defs>
      <rect width="1000" height="560" fill="url(#${id}v)"/>
      <rect x="0" y="470" width="1000" height="90" fill="url(#${id}t)"/>
      <rect x="0" y="466" width="1000" height="4" fill="${S}" opacity=".6"/>
      <g>
        <path d="M 500 60 C 560 60 590 80 595 120 L 598 170 C 598 185 590 192 600 200 C 650 215 668 250 665 300 L 650 430 C 645 470 640 490 610 500 L 390 500 C 360 490 355 470 350 430 L 335 300 C 332 250 350 215 400 200 C 410 192 402 185 402 170 L 405 120 C 410 80 440 60 500 60 Z" fill="url(#${id}l)"/>
        <path d="M 500 60 C 560 60 590 80 595 120 L 598 170 C 598 185 590 192 600 200 C 650 215 668 250 665 300 L 650 430 C 645 470 640 490 610 500 L 390 500 C 360 490 355 470 350 430 L 335 300 C 332 250 350 215 400 200 C 410 192 402 185 402 170 L 405 120 C 410 80 440 60 500 60 Z" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="5 4" transform="translate(500 280) scale(.965) translate(-500 -280)"/>
        <path d="M 500 215 C 545 215 572 225 575 260 L 568 420 C 566 445 550 455 500 455 C 450 455 434 445 432 420 L 425 260 C 428 225 455 215 500 215 Z" fill="url(#${id}q)"/>
        <path d="M 500 215 C 545 215 572 225 575 260 L 568 420 C 566 445 550 455 500 455 C 450 455 434 445 432 420 L 425 260 C 428 225 455 215 500 215 Z" fill="none" stroke="${S}" stroke-width="2.4" stroke-dasharray="5 4"/>
        <ellipse cx="452" cy="182" rx="14" ry="24" fill="#050608"/><ellipse cx="548" cy="182" rx="14" ry="24" fill="#050608"/>
        <path d="M 484 112 L 500 140 L 516 112" fill="none" stroke="${S}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M 380 500 L 620 500 C 630 520 620 540 600 545 L 400 545 C 380 540 370 520 380 500 Z" fill="${Ld}"/>
      </g>
      <g transform="translate(90 120)">
        <rect width="190" height="260" rx="18" fill="url(#${id}t)" stroke="#2a2d33"/>
        <text x="95" y="290" fill="#8a929d" font-family="Michroma, sans-serif" font-size="13" text-anchor="middle" letter-spacing="2">${opt.trim.toUpperCase()} TRIM</text>
      </g>
      <g transform="translate(720 120)">
        <rect width="190" height="260" rx="18" fill="${L}" stroke="#2a2d33"/>
        <rect x="14" y="14" width="162" height="232" rx="10" fill="none" stroke="${S}" stroke-width="2" stroke-dasharray="6 5"/>
        <text x="95" y="290" fill="#8a929d" font-family="Michroma, sans-serif" font-size="13" text-anchor="middle" letter-spacing="2">LEATHER · STITCH</text>
      </g>
    </svg>`;
  };

  /* ---------- shared templates ---------- */
  VM.photo = (car, idx = 0, w = 960, extra = '', o = {}) =>
    `<div class="photo ${extra}" data-car="${car.id}" data-idx="${idx}" data-w="${w}" ${o.eager ? 'data-eager="1"' : ''} data-alt="${VM.esc(o.alt || `${car.brand} ${car.model}${idx ? ' — photo ' + (idx + 1) : ''}`)}">
      <div class="photo__fallback" style="--accent:${car.accent}">${VM.carSVG(car, { label: `${car.brand} ${car.model}` })}</div>
    </div>`;

  VM.heart = (id) => `<button class="fav-btn ${VM.favs.has(id) ? 'is-on' : ''}" data-fav="${id}" aria-pressed="${VM.favs.has(id)}" aria-label="Save to favourites" data-cursor="Save">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg></button>`;

  VM.card = (car, i = 0) => `
    <article class="vcard" data-tilt data-reveal style="--d:${(i % 4) * 80}ms; --accent:${car.accent}">
      <div class="vcard__inner">
        <a class="vcard__media" href="#/vehicle/${car.id}" aria-label="View ${VM.esc(car.brand + ' ' + car.model)}" data-cursor="View">
          ${VM.photo(car, 0, 960)}
          <span class="chip chip--status ${car.status === 'Reserved' ? 'is-reserved' : ''}">${car.status}</span>
        </a>
        <div class="vcard__tools">
          ${VM.heart(car.id)}
          <button class="cmp-btn ${VM.compare.has(car.id) ? 'is-on' : ''}" data-cmp="${car.id}" aria-pressed="${VM.compare.has(car.id)}" aria-label="Add ${VM.esc(car.model)} to compare" data-cursor="Compare">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 4v16M16 4v16M4 8h8M12 16h8"/></svg>
          </button>
        </div>
        <div class="vcard__body">
          <p class="eyebrow">${car.brand} · ${car.year}</p>
          <h3 class="vcard__title"><a href="#/vehicle/${car.id}">${car.model}</a></h3>
          <ul class="vcard__specs">
            <li><b>${VM.num(car.hp)}</b><span>hp</span></li>
            <li><b>${car.accel}s</b><span>0–100</span></li>
            <li><b>${car.top}</b><span>km/h</span></li>
          </ul>
          <div class="vcard__foot">
            <div><small>Demo price</small><strong class="price" data-eur="${car.price}">${VM.money(car.price)}</strong></div>
            <a class="arrow-link" href="#/vehicle/${car.id}" aria-hidden="true" tabindex="-1"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
          </div>
        </div>
        <span class="vcard__shine" aria-hidden="true"></span>
      </div>
    </article>`;

  VM.footer = () => `
    <div class="footer__cta">
      <p class="eyebrow">Private viewing</p>
      <h2 class="display">Your next chapter<br><em>starts with a key.</em></h2>
      <div class="btn-row"><a class="btn btn--primary" href="#/contact" data-magnetic>Book a private viewing</a><a class="btn btn--ghost" href="#/inventory" data-magnetic>Explore the collection</a></div>
    </div>
    <div class="footer__grid">
      <div class="footer__brand">
        <a href="#/" class="logo" aria-label="Velocity Motors home"><svg viewBox="0 0 40 40" class="logo__mark" aria-hidden="true"><path d="M6 9h7l7 16 7-16h7L23 33h-6z"/><path d="M20 25l7-16h7" class="logo__accent"/></svg><span class="logo__word">VELOCITY<em>MOTORS</em></span></a>
        <p>A fictional house of exceptional automobiles. Curated, certified and delivered with obsessive care.</p>
        <form class="newsletter" data-newsletter novalidate>
          <label for="nl-email" class="visually-hidden">Email address</label>
          <input id="nl-email" type="email" placeholder="Your email for private allocations" required>
          <button class="btn btn--primary btn--sm" type="submit">Subscribe</button>
        </form>
      </div>
      <nav aria-label="Footer: collection"><h4>Collection</h4>${VM.cars.slice(0, 8).map(c => `<a href="#/vehicle/${c.id}">${c.brand} ${c.model}</a>`).join('')}</nav>
      <nav aria-label="Footer: experience"><h4>Experience</h4><a href="#/configurator">Configurator</a><a href="#/compare">Compare</a><a href="#/garage">My Garage</a><a href="#/checkout">Reserve</a><a href="#/about">Showrooms</a></nav>
      <nav aria-label="Footer: house"><h4>House</h4><a href="#/about">About us</a><a href="#/contact">Contact</a><a href="#/credits">Photo credits</a><a href="#/legal">Legal &amp; demo notice</a></nav>
    </div>
    <div class="footer__base">
      <span>© ${new Date().getFullYear()} Velocity Motors B.V. (fictional company). Demonstration website — no real sales or payments.</span>
      <span class="open-status" data-open-status>—</span>
      <button class="to-top" data-to-top aria-label="Back to top">↑ Top</button>
    </div>
    <div class="footer__mega" aria-hidden="true">VELOCITY</div>`;
})();
