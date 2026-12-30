// Stanze virtuali della vista AR: stili, misure e arredi. Unità: metri. La parete di fondo è a z = -0,30.
const Stanze = (() => {
  // limiti delle misure di mobile e stanza (mm)
  const MISURE = { mL: [600, 4000], mP: [250, 900], mH: [150, 1200], sL: [2000, 10000], sP: [2000, 10000], sH: [2100, 5000] };
  // arredi: n nome, d misure di partenza L P H (mm), min, max, muro = appeso a una parete, y altezza da terra, fisso = arredo di serie dello stile
  const TIPI = {
    divano: { n: 'Divano a 3 posti', d: [2100, 880, 800], min: [1500, 700, 550], max: [3500, 1300, 1200] },
    poltrona: { n: 'Poltrona', d: [800, 800, 820], min: [550, 550, 550], max: [1300, 1200, 1200] },
    sedia: { n: 'Sedia', d: [450, 520, 850], min: [350, 380, 600], max: [700, 750, 1300] },
    tavolo: { n: 'Tavolo da cucina', d: [1400, 800, 750], min: [500, 500, 600], max: [3500, 1500, 1100] },
    tavolino: { n: 'Tavolino da caffè', d: [1000, 600, 400], min: [300, 300, 200], max: [2000, 1300, 650] },
    credenza: { n: 'Mobile basso', d: [1200, 420, 800], min: [400, 250, 200], max: [4000, 900, 1400] },
    libreria: { n: 'Libreria', d: [900, 320, 1900], min: [300, 200, 600], max: [4000, 700, 3000] },
    pensile: { n: 'Pensile', d: [800, 330, 600], min: [300, 150, 200], max: [4000, 700, 1500], muro: true, y: 1500 },
    mensola: { n: 'Mensola', d: [900, 240, 40], min: [200, 100, 15], max: [4000, 600, 120], muro: true, y: 1500 },
    pianta: { n: 'Pianta', d: [460, 460, 1100], min: [200, 200, 300], max: [1200, 1200, 2600] },
    lampada: { n: 'Lampada da terra', d: [400, 400, 1600], min: [200, 200, 800], max: [800, 800, 2200] },
    tappeto: { n: 'Tappeto', d: [2600, 1700, 8], min: [500, 500, 8], max: [6000, 6000, 8], piatto: true },
    porta: { n: 'Porta', d: [800, 30, 2100], min: [500, 30, 1600], max: [2600, 30, 3500], muro: true, y: 0, aterra: true },
    finestra: { n: 'Finestra', d: [1600, 12, 1400], min: [300, 12, 300], max: [5000, 12, 3500], muro: true, y: 900 },
    quadro: { n: 'Quadro', d: [840, 12, 1040], min: [150, 12, 150], max: [3500, 12, 2500], muro: true, y: 1100 },
    tv: { n: 'TV', d: [1230, 50, 710], min: [500, 20, 300], max: [2600, 150, 1500], muro: true, y: 900 }
  };
  const PARETI = { fondo: 'Di fondo', sx: 'Sinistra', dx: 'Destra', davanti: 'Davanti' };
  const PAVIMENTI = { cemento: 'Cemento', assi: 'Parquet a tavole', spina: 'Parquet a spina', tatami: 'Tatami', moquette: 'Moquette' };
  const MURI = { intonaco: 'Intonaco', mattoni: 'Mattoni', boiserie: 'Boiserie', pannelli: 'Pannelli', doghe: 'Doghe di legno', cemento: 'Cemento' };
  const S = {
    salotto: { nome: 'Salotto', mis: { mL: 1900, mP: 450, mH: 620, sL: 5400, sP: 4600, sH: 2700 }, div: [2200, 920, 800],
      par: ['intonaco', '#5f7466'], lati: ['intonaco', '#5f7466'], pav: ['assi', '#7d4a2a'], zoc: '#efe9dc', sof: '#d9d6cc', luce: ['#fff1dc', 0.62, 0.62],
      mob: { eff: 'noce', col: '#84502c', scuro: '#4a2a17', gambe: 'metallo', man: '#c9a85a', metallo: true, moduli: ['vano', 'vano', 'anta'] },
      quadro: 'trittico', tappeto: ['cornice', '#9c4122', 'rett'], divano: ['imbottito', '#8c4320'], poltrona: '#d08f3a', pianta: ['foglie', '#f2efe8'], lampada: ['cono', '#f3dfc6'], finestra: 'giorno' },
    anni60: { nome: 'Anni \'60', mis: { mL: 1800, mP: 450, mH: 620, sL: 5200, sP: 4200, sH: 2800 }, div: [2100, 880, 800],
      par: ['intonaco', '#d9d6d0'], lati: ['intonaco', '#d9d6d0'], pav: ['cemento', '#8e8a84'], zoc: '#e2dccf', sof: '#efece6', luce: ['#fffaf2', 0.62, 0.62],
      mob: { eff: 'noce', col: '#7a4b2a', scuro: '#3a2416', gambe: 'coniche', man: '#c9a85a', metallo: true, moduli: ['cassetti', 'anta', 'anta', 'vano'] },
      quadro: 'strisce', tappeto: ['juta', '#9c8763', 'rett'], divano: ['gambe', '#b5663a'], poltrona: '#cdc3b2', pianta: ['foglie', '#d8d2c6'], lampada: ['globo', '#f4ead2'], finestra: 'giorno' },
    nordica: { nome: 'Nordica', mis: { mL: 2000, mP: 420, mH: 500, sL: 4800, sP: 4500, sH: 2700 }, div: [2300, 920, 820],
      par: ['intonaco', '#c9d3cb'], lati: ['intonaco', '#f3f2ee'], pav: ['assi', '#d8bd94'], zoc: '#ffffff', sof: '#fbfaf7', luce: ['#ffffff', 0.45, 0.66],
      mob: { eff: 'rovere', col: '#f1efea', piano: '#d9b98a', scuro: '#d9b98a', gambe: 'coniche', man: '#d9b98a', liscio: true, moduli: ['anta', 'cassetti', 'vano', 'anta'] },
      quadro: 'trittico', tappeto: ['lana', '#ece7dc', 'tondo'], divano: ['gambe', '#a9b1b5'], poltrona: '#e3b94f', pianta: ['foglie', '#ffffff'], lampada: ['cono', '#ffffff'], finestra: 'giorno' },
    industriale: { nome: 'Industriale', mis: { mL: 2000, mP: 450, mH: 650, sL: 6400, sP: 5200, sH: 3400 }, div: [2200, 950, 780],
      par: ['mattoni', '#8f4a35'], lati: ['cemento', '#a39e97'], pav: ['cemento', '#5f5c58'], zoc: '#2a2a2a', sof: '#4a4745', luce: ['#ffe6c4', 0.6, 0.5],
      mob: { eff: 'rovere', col: '#8a5c36', scuro: '#1c1c1c', gambe: 'metallo', man: '#1c1c1c', moduli: ['vano', 'anta', 'vano'] },
      quadro: 'orologio', tappeto: ['lana', '#4b4a48', 'rett'], divano: ['chester', '#6b3a22'], poltrona: '#2f2f31', pianta: ['lame', '#3a3a3a'], lampada: ['lampadine', '#ffb45e'], finestra: 'fabbrica' },
    classica: { nome: 'Classica', mis: { mL: 1700, mP: 480, mH: 800, sL: 5600, sP: 4800, sH: 3200 }, div: [2150, 900, 880],
      par: ['boiserie', '#4f6350'], lati: ['boiserie', '#4f6350'], pav: ['spina', '#a06a3c'], zoc: '#e9e2d0', sof: '#f6f1e4', luce: ['#fff0d8', 0.6, 0.6],
      mob: { eff: 'ciliegio', col: '#5b2a1a', scuro: '#3a190f', gambe: 'zoccolo', man: '#d4ac4e', metallo: true, moduli: ['anta', 'cassetti', 'anta'], pannello: true },
      quadro: 'paesaggio', tappeto: ['persiano', '#7c1f24', 'rett'], divano: ['chester', '#7a2630'], poltrona: '#d8c79c', pianta: ['foglie', '#b5542f'], lampada: ['lampadario', '#ffe2a8'], finestra: 'giorno' },
    cinema: { nome: 'Sala cinema', mis: { mL: 2400, mP: 450, mH: 400, sL: 4800, sP: 5600, sH: 2600 }, div: [2400, 1000, 900],
      par: ['pannelli', '#2b3040'], lati: ['pannelli', '#2b3040'], pav: ['moquette', '#3a3642'], zoc: '#17181d', sof: '#1d1f26', luce: ['#c9d6ff', 0.4, 0.62],
      mob: { eff: 'tinta', col: '#17171a', scuro: '#0d0d0f', gambe: 'sospeso', man: '#17171a', liscio: true, moduli: ['anta', 'anta', 'anta', 'anta'] },
      quadro: 'schermo', tappeto: ['lana', '#26262d', 'rett'], divano: ['imbottito', '#2a2a2f'], poltrona: '#8a2230', pianta: ['lame', '#22242b'], lampada: ['faretti', '#ffd9a0'], finestra: null },
    giapponese: { nome: 'Giapponese', mis: { mL: 1900, mP: 400, mH: 350, sL: 4600, sP: 4200, sH: 2500 }, div: [2100, 900, 650],
      par: ['doghe', '#b98a5a'], lati: ['intonaco', '#efe8da'], pav: ['tatami', '#c9bd86'], zoc: '#6b4a2e', sof: '#f2ecdf', luce: ['#fff3e0', 0.58, 0.68],
      mob: { eff: 'rovere', col: '#c79a66', scuro: '#5a3d26', gambe: 'zoccolo', man: '#5a3d26', moduli: ['doghe', 'vano', 'doghe'] },
      quadro: 'sole', tappeto: ['juta', '#b7a67c', 'tondo'], divano: ['basso', '#d9cfbb'], poltrona: '#7d8a6a', pianta: ['bonsai', '#3b4a55'], lampada: ['carta', '#fff1d6'], finestra: 'shoji' }
  };
  const dati = k => S[k] || S.salotto;
  const rnd = seed => { let x = seed || 1; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const tono = (h, f, a) => { const c = rgb(h).map(v => Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))); return `rgba(${c[0]},${c[1]},${c[2]},${a == null ? 1 : a})`; };

  // ---- disegni delle superfici: [larghezza, altezza in metri di un modulo, funzione]; altezza 0 = tutta la parete ----
  const punti = (c, w, h, r, col, n, amp, z) => { for (let i = 0; i < n; i++) { c.fillStyle = tono(col, (r() - 0.5) * amp, 0.25); c.fillRect(r() * w, r() * h, 1 + r() * z, 1 + r() * z); } };
  const vene = (c, x, y, w, h, r, col, vert) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < 9; i++) { c.fillStyle = tono(col, (r() - 0.6) * 0.5, 0.25); const t = r(); if (vert) c.fillRect(x + t * w, y, 0.6 + r() * 1.6, h); else c.fillRect(x, y + t * h, w, 0.6 + r() * 1.6); } c.restore(); };
  const SUP = {
    intonaco: [2, 2, (c, w, h, r, col) => punti(c, w, h, r, col, 5000, 0.12, 4)],
    cemento: [2, 2, (c, w, h, r, col) => { punti(c, w, h, r, col, 12000, 0.5, 4); for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * h, q = 30 + r() * 80, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, tono(col, r() < 0.5 ? -0.25 : 0.2, 0.22)); g.addColorStop(1, tono(col, 0, 0)); c.fillStyle = g; c.fillRect(0, 0, w, h); } }],
    mattoni: [1.04, 0.6, (c, w, h, r, col) => { c.fillStyle = '#b3a797'; c.fillRect(0, 0, w, h); const nx = 4, ny = 8, a = w / nx, b = h / ny; for (let j = 0; j < ny; j++) for (let i = -1; i < nx; i++) { const t = (r() - 0.5) * 0.5, f = tono(col, t), xs = i * a + (j % 2 ? a / 2 : 0); if (j % 2 && i === nx - 1) continue; c.fillStyle = f; c.fillRect(xs + 2, j * b + 2, a - 4, b - 4); if (j % 2 && i === -1) c.fillRect(w - a / 2 + 2, j * b + 2, a, b - 4); } punti(c, w, h, r, col, 3000, 0.7, 3); }],
    assi: [1.44, 2.4, (c, w, h, r, col) => { const n = 8, a = w / n; for (let i = 0; i < n; i++) { const y0 = r() * h; for (let k = 0; k < 2; k++) { c.fillStyle = tono(col, (r() - 0.5) * 0.22); const ya = k ? y0 : 0, yb = k ? h : y0; c.fillRect(i * a, ya, a, yb - ya); vene(c, i * a, ya, a, yb - ya, r, col, true); c.fillStyle = tono(col, -0.55, 0.6); c.fillRect(i * a, yb - 1, a, 2); } c.fillRect(i * a, 0, 1.6, h); } }],
    spina: [0.8, 0.8, (c, w, h, r, col) => { const q = w / 8; for (let y = -8; y < 16; y++) for (let k = -2; k < 4; k++) { // spina di pesce: tavolette 1×4 alternate
        const ox = (y + k * 8) * q, oy = y * q; [[ox, oy, 4 * q, q], [ox + 4 * q, oy, q, 4 * q]].forEach(([x, yy, a, b], v) => { const s = rnd(((y % 8 + 8) % 8) * 31 + v * 7 + 3); c.fillStyle = tono(col, (s() - 0.5) * 0.4); c.fillRect(x, yy, a, b); c.strokeStyle = tono(col, -0.6, 0.7); c.lineWidth = 1.4; c.strokeRect(x, yy, a, b); }); } }],
    moquette: [1, 1, (c, w, h, r, col) => punti(c, w, h, r, col, 26000, 0.9, 2)],
    lana: [1, 1, (c, w, h, r, col) => { for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { c.fillStyle = tono(col, ((x + y) / 8 % 2 ? -0.1 : 0.12) + (r() - 0.5) * 0.12, 0.6); c.beginPath(); c.ellipse(x + 4, y + 4, 4, 3, 0.6, 0, 7); c.fill(); } }],
    juta: [0.45, 0.45, (c, w, h, r, col) => { for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) { c.fillStyle = tono(col, (x + y) / 8 % 2 ? -0.25 : 0.2, 0.5); c.fillRect(x, y, 8, 8); } }],
    tatami: [1.8, 1.8, (c, w, h, r, col) => { for (let i = 0; i < 2; i++) { c.fillStyle = tono(col, i ? 0.05 : -0.04); c.fillRect(i * w / 2, 0, w / 2, h); for (let y = 0; y < h; y += 3) { c.fillStyle = tono(col, (r() - 0.5) * 0.3, 0.35); c.fillRect(i * w / 2, y, w / 2, 1.5); } c.fillStyle = '#3f4a38'; c.fillRect(i * w / 2, 0, 9, h); c.fillRect((i + 1) * w / 2 - 9, 0, 9, h); } c.fillStyle = 'rgba(40,40,30,.6)'; c.fillRect(0, 0, w, 3); }],
    doghe: [0.48, 1.2, (c, w, h, r, col) => { const n = 8, a = w / n; for (let i = 0; i < n; i++) { c.fillStyle = tono(col, (r() - 0.5) * 0.16); c.fillRect(i * a, 0, a, h); vene(c, i * a, 0, a, h, r, col, true); const g = c.createLinearGradient(i * a, 0, (i + 0.32) * a, 0); g.addColorStop(0, '#2a1c12'); g.addColorStop(1, '#3a281a'); c.fillStyle = g; c.fillRect(i * a, 0, a * 0.3, h); } }],
    boiserie: [1, 0, (c, w, h, r, col) => { const y = h * 0.64, cor = (x, yy, a, b) => { c.strokeStyle = tono(col, 0.35); c.lineWidth = 5; c.strokeRect(x, yy, a, b); c.strokeStyle = tono(col, -0.4); c.lineWidth = 2; c.strokeRect(x + 4, yy + 4, a - 8, b - 8); };
        punti(c, w, h, r, col, 2500, 0.1, 3); c.fillStyle = tono(col, 0.3); c.fillRect(0, y - 8, w, 10); c.fillStyle = tono(col, -0.4); c.fillRect(0, y + 2, w, 3); cor(w * 0.1, y + h * 0.05, w * 0.8, h * 0.23); cor(w * 0.1, h * 0.08, w * 0.8, y - h * 0.15); c.fillStyle = '#efe9da'; c.fillRect(0, 0, w, h * 0.03); }],
    pannelli: [1.2, 0, (c, w, h, r, col) => { const m = 3; for (let j = 0; j < m; j++) for (let i = 0; i < 2; i++) { const x = i * w / 2, y = j * h / m, a = w / 2, b = h / m; c.fillStyle = tono(col, (i + j) % 2 ? 0.05 : -0.08); c.fillRect(x, y, a, b); const g = c.createLinearGradient(x, y, x + a, y + b); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fillRect(x + 3, y + 3, a - 6, b - 6); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 3; c.strokeRect(x, y, a, b); } punti(c, w, h, r, col, 9000, 0.35, 2); }],
    cornice: [0, 0, (c, w, h, r, col) => { punti(c, w, h, r, col, 9000, 0.3, 2); c.strokeStyle = '#ead9bd'; c.lineWidth = 9; c.strokeRect(34, 44, w - 68, h - 88); }],
    persiano: [0, 0, (c, w, h, r, col) => { const oro = '#d9b872', blu = '#1f2f4d', cr = '#efe0bf'; const bordo = (d, f) => { c.fillStyle = f; c.fillRect(d, d, w - 2 * d, h - 2 * d); };
        bordo(0, cr); bordo(8, blu); bordo(48, oro); bordo(54, col); c.fillStyle = oro; for (let x = 28; x < w - 14; x += 26) [28, h - 28].forEach(y => { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); }); for (let y = 54; y < h - 40; y += 26) [28, w - 28].forEach(x => { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); });
        const cx = w / 2, cy = h / 2; [[0.32, blu], [0.27, oro], [0.24, blu], [0.15, col], [0.08, cr]].forEach(([k, f]) => { c.fillStyle = f; c.beginPath(); for (let a = 0; a <= 64; a++) { const t = a / 64 * 6.283, q = k * h * (1 + 0.12 * Math.cos(8 * t)); c.lineTo(cx + Math.cos(t) * q * 1.35, cy + Math.sin(t) * q); } c.fill(); });
        for (let i = 0; i < 90; i++) { const x = 70 + r() * (w - 140), y = 70 + r() * (h - 140); if (Math.hypot((x - cx) / 1.35, y - cy) < 0.38 * h) continue; c.fillStyle = [cr, oro, '#3f6b57'][i % 3]; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.57) * 5, y + Math.sin(k * 1.57) * 5, 3.2, 0, 7); c.fill(); } } }]
  };
  const QUADRI = { // [larghezza, altezza, cornice, disegno]
    strisce: [0.84, 1.04, '#2a241e', (c, w, h, r) => { c.fillStyle = '#efe7d6'; c.fillRect(0, 0, w, h); const col = ['#e0662a', '#1f1f1f', '#3f7a52', '#2f5f9e', '#f0a03a', '#d64a2a', '#1f1f1f', '#4f8f6a'];
      for (let i = 0; i < 16; i++) { c.fillStyle = col[i % 8]; c.save(); c.translate(w * (0.15 + r() * 0.7), h * (0.1 + r() * 0.8)); c.rotate((r() - 0.5) * 0.6); c.fillRect(-w * (0.1 + r() * 0.3), -6 - r() * 18, w * (0.2 + r() * 0.5), 12 + r() * 30); c.restore(); } }],
    trittico: [1.7, 0.7, null, (c, w, h) => { const f = [['#e8d9c3', '#7d9488', '#c98f6b'], ['#f2ede2', '#d9a441', '#5e7480'], ['#dfe5e1', '#b9674a', '#8fa39a']]; f.forEach((p, i) => { const x = i * w / 3 + (i ? 14 : 0) - (i === 1 ? 7 : 0), a = w / 3 - 14; c.fillStyle = '#d9b98a'; c.fillRect(x, 0, a, h); c.fillStyle = '#fff'; c.fillRect(x + 7, 7, a - 14, h - 14); c.save(); c.beginPath(); c.rect(x + 26, 26, a - 52, h - 52); c.clip(); c.fillStyle = p[0]; c.fillRect(x, 0, a, h); c.fillStyle = p[1]; c.beginPath(); c.arc(x + a * 0.45, h * 0.4, a * 0.26, 0, 7); c.fill(); c.fillStyle = p[2]; c.beginPath(); c.ellipse(x + a * 0.6, h * 0.85, a * 0.45, h * 0.28, -0.3, 0, 7); c.fill(); c.restore(); }); }, true],
    orologio: [0.9, 0.9, null, (c, w, h) => { c.translate(w / 2, h / 2); c.strokeStyle = '#161616'; c.lineWidth = w * 0.05; [0.46, 0.27].forEach(k => { c.beginPath(); c.arc(0, 0, w * k, 0, 7); c.stroke(); }); c.fillStyle = '#161616'; for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * Math.PI / 6); c.fillRect(-w * 0.014, -w * 0.45, w * 0.028, w * 0.18); c.restore(); } [[0.9, 0.24], [-1.05, 0.36]].forEach(([a, l]) => { c.save(); c.rotate(a); c.fillRect(-w * 0.014, -w * l, w * 0.028, w * (l + 0.05)); c.restore(); }); }, true],
    paesaggio: [1.2, 0.85, '#b88d36', (c, w, h, r) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7f9db5'); g.addColorStop(0.45, '#f0d9a8'); g.addColorStop(0.6, '#8a8a5a'); g.addColorStop(1, '#3f4a28'); c.fillStyle = g; c.fillRect(0, 0, w, h); ['#7d8f86', '#5d7258', '#46582f'].forEach((f, k) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += 8) c.lineTo(x, h * (0.45 + k * 0.13) + Math.sin(x / w * (5 + k * 3) + k * 2) * h * 0.06); c.lineTo(w, h); c.fill(); }); for (let i = 0; i < 9; i++) { const x = r() * w, y = h * (0.62 + r() * 0.25); c.fillStyle = '#26331c'; c.beginPath(); c.ellipse(x, y, 7, 38, 0, 0, 7); c.fill(); } }],
    schermo: [2.0, 1.125, '#0a0a0c', (c, w, h, r) => { const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#10183c'); g.addColorStop(0.5, '#6a2a6e'); g.addColorStop(1, '#f08a4a'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9b8'; c.beginPath(); c.arc(w * 0.68, h * 0.55, h * 0.13, 0, 7); c.fill(); ['#3a1f50', '#22143a', '#100a20'].forEach((f, k) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, h); for (let x = 0; x <= w; x += w / 14) c.lineTo(x, h * (0.6 + k * 0.12) - r() * h * 0.13); c.lineTo(w, h); c.fill(); }); }],
    sole: [0.6, 1.2, '#3a281a', (c, w, h) => { c.fillStyle = '#f3ead6'; c.fillRect(0, 0, w, h); c.fillStyle = '#b8352a'; c.beginPath(); c.arc(w * 0.5, h * 0.3, w * 0.26, 0, 7); c.fill(); c.strokeStyle = '#2b2b2b'; [0.62, 0.7, 0.78, 0.86].forEach((y, i) => { c.lineWidth = 9 - i * 2; c.beginPath(); for (let x = 0; x <= w; x += 6) c.lineTo(x, h * y + Math.sin(x / w * 6 + i) * h * 0.018); c.stroke(); }); }]
  };

  const cache = {}; // texture e materiali restano pronti: cambiando una misura si rifà solo la forma
  let T = null, legno = null;
  const memo = (k, f) => cache[k] || (cache[k] = f());
  function tela(w, h, f, seme) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; f(cv.getContext('2d'), w, h, rnd(seme || 11)); const t = new T.CanvasTexture(cv); t.anisotropy = 4; t.wrapS = t.wrapT = T.RepeatWrapping; return t; }
  const mat = (col, ru, me) => memo('m' + col + ru + me, () => new T.MeshStandardMaterial({ color: col, roughness: ru == null ? 0.8 : ru, metalness: me || 0 }));
  const luminoso = col => memo('l' + col, () => new T.MeshBasicMaterial({ color: col }));
  const matSup = ([tipo, col]) => memo('s' + tipo + col, () => new T.MeshStandardMaterial({ roughness: tipo === 'spina' || tipo === 'assi' ? 0.6 : 0.95, map: tela(512, 512, (c, w, h, r) => { c.fillStyle = col; c.fillRect(0, 0, w, h); SUP[tipo][2](c, w, h, r, col); }) }));
  const matLegno = (eff, col) => eff === 'tinta' ? mat(col, 0.35) : memo('w' + eff + col, () => { const t = new T.CanvasTexture(legno(eff, col).image); t.anisotropy = 4; return new T.MeshStandardMaterial({ map: t, roughness: 0.55 }); });
  // piano con il disegno in scala reale
  function piano(w, h, sup) { const g = new T.PlaneGeometry(w, h), [a, b] = SUP[sup[0]], uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (a ? w / a : 1), uv.getY(i) * (b ? h / b : 1)); const m = new T.Mesh(g, matSup(sup)); m.receiveShadow = true; return m; }
  function box(g, w, h, d, x, y, z, m) { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; }
  function cil(g, r1, r2, h, x, y, z, m, seg) { const b = new T.Mesh(new T.CylinderGeometry(r1, r2, h, seg || 16), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; g.add(b); return b; }

  function guscio(d, M) { // pavimento, pareti e soffitto: i muri si vedono solo dall'interno
    const g = new T.Group(), Z0 = -0.3, W = M.sL, D = M.sP, H = M.sH, zc = Z0 + D / 2;
    const pv = piano(W, D, M.pav || d.pav); pv.userData.faccia = 'pavimento'; pv.rotation.x = -Math.PI / 2; pv.position.set(0, 0, zc); g.add(pv);
    const pf = piano(W, H, M.muri.fondo || M.par || d.par); pf.userData.faccia = 'parete-fondo'; pf.position.set(0, H / 2, Z0); g.add(pf);
    [[-1, Math.PI / 2], [1, -Math.PI / 2]].forEach(([s, a]) => { const w = s < 0 ? 'sx' : 'dx', p = piano(D, H, M.muri[w] || M.lati || d.lati); p.userData.faccia = 'parete-' + w; p.rotation.y = a; p.position.set(s * W / 2, H / 2, zc); g.add(p); });
    const fr = piano(W, H, M.muri.davanti || M.lati || d.lati); fr.userData.faccia = 'parete-davanti'; fr.rotation.y = Math.PI; fr.position.set(0, H / 2, Z0 + D); g.add(fr);
    const sf = new T.Mesh(new T.PlaneGeometry(W, D), mat(M.sofC || d.sof, 0.95)); sf.userData.faccia = 'soffitto'; sf.rotation.x = Math.PI / 2; sf.position.set(0, H, zc); g.add(sf);
    const zoc = (w, x, z, a) => { const p = new T.Mesh(new T.PlaneGeometry(w, 0.07), mat(d.zoc)); p.position.set(x, 0.035, z); p.rotation.y = a; g.add(p); };
    zoc(W, 0, Z0 + 0.004, 0); zoc(D, -W / 2 + 0.004, zc, Math.PI / 2); zoc(D, W / 2 - 0.004, zc, -Math.PI / 2);
    lampada(g, d.lampada, H, Math.min(zc, 1.7), W);
    return g;
  }
  function lampada(g, [tipo, col], H, z, W) {
    const l = Math.max(0.1, Math.min(0.55, H - 2.15)), y = H - l, nero = mat('#1a1a1a', 0.5), lum = luminoso(col), filo = (x, zz, a) => cil(g, 0.004, 0.004, a, x, H - a / 2, zz, nero, 6);
    const sfera = (r, x, yy, zz) => { const s = new T.Mesh(new T.SphereGeometry(r, 20, 14), lum); s.position.set(x, yy, zz); g.add(s); return s; };
    if (tipo === 'faretti') { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const p = new T.Mesh(new T.CircleGeometry(0.045, 20), lum); p.rotation.x = Math.PI / 2; p.position.set(s * W * 0.3, H - 0.004, 0.2 + i * z * 0.8); g.add(p); } return; }
    if (tipo === 'lampadine') { [-0.5, 0, 0.5].forEach((x, i) => { const a = l * (0.75 + 0.25 * (i % 2)); filo(x, z, a); cil(g, 0.02, 0.02, 0.05, x, H - a, z, nero); sfera(0.045, x, H - a - 0.06, z); }); return; }
    filo(0, z, l);
    if (tipo === 'globo') sfera(0.15, 0, y, z);
    if (tipo === 'carta') { const s = sfera(0.24, 0, y, z); s.scale.y = 0.75; for (let i = -3; i <= 3; i++) { const q = i * 0.05, r = 0.24 * Math.sqrt(1 - (q / 0.18) ** 2); const t = new T.Mesh(new T.TorusGeometry(r, 0.0025, 6, 40), mat('#cdbb98')); t.rotation.x = Math.PI / 2; t.position.set(0, y + q, z); g.add(t); } }
    if (tipo === 'cono') { const c = cil(g, 0.04, 0.22, 0.2, 0, y, z, mat(col, 0.5), 32); c.castShadow = false; const p = new T.Mesh(new T.CircleGeometry(0.2, 24), luminoso('#fff3d8')); p.rotation.x = Math.PI / 2; p.position.set(0, y - 0.101, z); g.add(p); }
    if (tipo === 'lampadario') { const oro = mat('#d4ac4e', 0.3, 0.8); cil(g, 0.03, 0.05, 0.14, 0, y, z, oro); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, x = Math.cos(a) * 0.28, zz = z + Math.sin(a) * 0.28; const b = cil(g, 0.008, 0.008, 0.28, x / 2, y - 0.04, z + Math.sin(a) * 0.14, oro, 8); b.rotation.order = 'YXZ'; b.rotation.y = -a; b.rotation.z = Math.PI / 2; cil(g, 0.015, 0.015, 0.09, x, y + 0.01, zz, mat('#f5efe0')); sfera(0.022, x, y + 0.075, zz); } }
  }

  // ---- arredi: origine al centro dell'ingombro, a terra (o al bordo basso), davanti verso +z ----
  function quadro(chi, L, H, col) {
    const g = new T.Group(), [ql, qh, corn, dis, alfa] = QUADRI[chi], c = col || corn;
    if (c && !alfa) box(g, L, H, 0.008, 0, H / 2, -0.002, mat(c, 0.45, c === '#b88d36' ? 0.6 : 0));
    const mt = memo('q' + chi, () => { const o = { map: tela(512, Math.round(512 * qh / ql), dis) }; if (alfa) { o.transparent = true; o.alphaTest = 0.3; } return chi === 'schermo' ? new T.MeshBasicMaterial(o) : new T.MeshStandardMaterial(Object.assign(o, { roughness: 0.85 })); });
    const b = alfa ? 0 : Math.min(0.05, L * 0.08), q = new T.Mesh(new T.PlaneGeometry(L - b, H - b), mt); q.position.set(0, H / 2, 0.0045); g.add(q); return g;
  }
  function finestra(tp, L, H, col) {
    const g = new T.Group(), q = L / H, nx = Math.max(1, Math.round(L / (tp === 'giorno' ? 0.85 : 0.42))), ny = Math.max(1, Math.round(H / (tp === 'giorno' ? 1.9 : tp === 'shoji' ? 0.3 : 0.5))), c = col || (tp === 'giorno' ? '#ffffff' : tp === 'shoji' ? '#5a3d26' : '#1c1c1c'), sp = tp === 'giorno' ? 0.06 : 0.028;
    const m = memo('f' + (tp === 'shoji'), () => new T.MeshBasicMaterial({ map: tela(256, 256, (k, w, h) => { if (tp === 'shoji') { k.fillStyle = '#fbf4e2'; k.fillRect(0, 0, w, h); return; } const s = k.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#8fc0ea'); s.addColorStop(0.65, '#e6f1f8'); s.addColorStop(0.66, '#8fae7c'); s.addColorStop(1, '#6d9060'); k.fillStyle = s; k.fillRect(0, 0, w, h); }) }));
    const v = new T.Mesh(new T.PlaneGeometry(L - 0.01, H - 0.01), m); v.position.set(0, H / 2, -0.003); g.add(v); const f = mat(c, 0.6);
    for (let i = 0; i <= nx; i++) box(g, i % nx ? sp * 0.8 : sp, H, 0.01, -L / 2 + sp / 2 + i * (L - sp) / nx, H / 2, 0, f).castShadow = false;
    for (let j = 0; j <= ny; j++) box(g, L, j % ny ? sp * 0.8 : sp, 0.01, 0, sp / 2 + j * (H - sp) / ny, 0, f).castShadow = false; return g;
  }
  function porta(d, L, H, col) {
    const g = new T.Group(), tel = 0.06, leg = col ? mat(col, 0.5) : matLegno(d.mob.eff, d.mob.col), cor = mat(d.zoc, 0.6), due = L > 1.25, n = due ? 2 : 1, a = (L - 2 * tel) / n, h = H - tel;
    [-1, 1].forEach(s => box(g, tel, H, 0.03, s * (L / 2 - tel / 2), H / 2, 0, cor)); box(g, L - 2 * tel, tel, 0.03, 0, H - tel / 2, 0, cor);
    for (let i = 0; i < n; i++) { const x = -L / 2 + tel + a * (i + 0.5); box(g, a - 0.004, h - 0.008, 0.012, x, h / 2, -0.008, leg);
      [[0.13, 0.38], [0.45, 0.93]].forEach(([p, q]) => box(g, a * 0.68, h * (q - p), 0.006, x, h * (p + q) / 2, 0.001, leg)); const mx = x + (due && i ? -1 : 1) * (a / 2 - 0.06); box(g, 0.02, 0.12, 0.004, mx, 1.02, 0.001, mat('#c9c9c9', 0.3, 0.8)); box(g, 0.1, 0.016, 0.01, mx - (due && i ? -1 : 1) * 0.03, 1.05, 0.009, mat('#c9c9c9', 0.3, 0.8)); }
    return g;
  }
  function tappeto(tp, L, P, col) { const [tt, tc, fo] = tp, sup = [tt, col || tc], g = new T.Group(); let m;
    if (fo === 'tondo') { m = new T.Mesh(new T.CircleGeometry(0.5, 56), matSup(sup)); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / (SUP[tt][0] || L), uv.getY(i) * P / (SUP[tt][1] || P)); m.scale.set(L, P, 1); m.receiveShadow = true; } else m = piano(L, P, sup);
    m.rotation.x = -Math.PI / 2; m.position.y = 0.006; g.add(m); return g; }
  const legnoCol = (d, col) => col ? matLegno('rovere', col) : matLegno(d.mob.eff === 'tinta' ? 'tinta' : d.mob.eff, d.mob.piano || d.mob.col);
  function tavolo(d, L, P, H, col) { const g = new T.Group(), m = legnoCol(d, col), sc = d.mob.gambe === 'metallo' ? mat('#1c1c1c', 0.5) : m, st = Math.min(0.04, H * 0.09), q = Math.min(0.06, L * 0.08);
    box(g, L, st, P, 0, H - st / 2, 0, m); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => box(g, q, H - st, q, a * (L / 2 - q / 2 - 0.01), (H - st) / 2, b * (P / 2 - q / 2 - 0.01), sc)); return g; }
  function sedia(d, L, P, H, col) { const g = new T.Group(), m = legnoCol(d, null), cu = mat(col || d.poltrona, 0.9), hs = Math.min(0.46, H * 0.55), q = 0.032;
    box(g, L, 0.03, P - 0.01, 0, hs - 0.045, 0.005, m); morbido(g, L - 0.02, 0.035, P - 0.05, 0, hs - 0.0175, 0.02, cu);
    [-1, 1].forEach(s => { box(g, q, hs - 0.06, q, s * (L / 2 - q / 2), (hs - 0.06) / 2, P / 2 - q / 2, m); box(g, q, H, q, s * (L / 2 - q / 2), H / 2, -P / 2 + q / 2, m); }); const hb = (H - hs) * 0.55; box(g, L - 2 * q, hb, 0.022, 0, H - hb / 2 - 0.01, -P / 2 + q / 2, cu); return g; }
  function libreria(d, L, P, H, col) { const g = new T.Group(), m = legnoCol(d, col), n = Math.max(2, Math.round(H / 0.36)), c = Math.max(1, Math.round(L / 0.9)), st = 0.022, r = rnd(23), passo = (H - st) / n;
    box(g, L, H, 0.008, 0, H / 2, -P / 2 + 0.004, m); for (let i = 0; i <= c; i++) box(g, st, H, P, -L / 2 + st / 2 + i * (L - st) / c, H / 2, 0, m); for (let j = 0; j <= n; j++) box(g, L - st, st, P - 0.01, 0, st / 2 + j * passo, 0, m);
    for (let i = 0; i < c; i++) for (let j = 0; j < n; j++) { const x0 = -L / 2 + st + i * (L - st) / c, w = (L - st) / c - st; for (let x = 0.01, fino = w * (0.35 + r() * 0.6); x < fino - 0.03;) { const sp = 0.018 + r() * 0.024, hh = Math.min(passo - st - 0.02, 0.18 + r() * 0.13); box(g, sp - 0.002, hh, Math.min(0.2, P * 0.7), x0 + x + sp / 2, st + j * passo + hh / 2, -P * 0.08, mat(['#7a3b2e', '#c9b48a', '#2f4858', '#40533b', '#1f1f22', '#b56a35', '#e2ddd2', '#5c2e46'][r() * 8 | 0], 0.7)); x += sp; } }
    return g; }
  function pensile(d, L, P, H, col) { const g = new T.Group(), m = col ? matLegno('rovere', col) : matLegno(d.mob.eff, d.mob.col), n = Math.max(1, Math.round(L / 0.45)), a = L / n; box(g, L, H, P - 0.02, 0, H / 2, -0.01, m);
    for (let i = 0; i < n; i++) { const x = -L / 2 + a * (i + 0.5); box(g, a - 0.006, H - 0.006, 0.014, x, H / 2, P / 2 - 0.012, m); box(g, 0.012, Math.min(0.1, H * 0.3), 0.005, x + (i % 2 ? -1 : 1) * (a / 2 - 0.03), Math.min(0.12, H * 0.3), P / 2 - 0.003, mat(d.mob.liscio ? '#b9b9b9' : d.mob.man, 0.4, 0.5)); } return g; }
  function lampTerra(d, L, P, H, col) { const g = new T.Group(), n = mat('#1f1f1f', 0.5), q = Math.min(L, P) / 2, hp = Math.min(0.28, H * 0.22); cil(g, q * 0.65, q * 0.7, 0.025, 0, 0.0125, 0, n, 32); cil(g, 0.011, 0.011, H - hp, 0, (H - hp) / 2, 0, n, 10); const s = cil(g, q * 0.72, q, hp, 0, H - hp / 2, 0, luminoso(col || '#ffe9c4'), 36); s.castShadow = s.receiveShadow = false; return g; }

  function mobile(d, M) { // origine al centro della pianta, a terra
    const g = new T.Group(), o = d.mob, L = M.mL, P = M.mP, H = M.mH, corpo = M.mC ? matLegno('rovere', M.mC) : matLegno(o.eff, o.col), top = o.piano && !M.mC ? matLegno('rovere', o.piano) : corpo, scuro = mat(o.scuro, 0.7), man = mat(o.man, o.metallo ? 0.3 : 0.7, o.metallo ? 0.8 : 0);
    const r = rnd(5), leg = o.gambe === 'zoccolo' ? Math.min(0.06, H * 0.2) : o.gambe === 'sospeso' ? Math.min(0.1, H * 0.25) : Math.min(0.2, H * 0.33), st = 0.02, hb = H - leg - st, y0 = leg, Pc = P - 0.03;
    box(g, L, st, P, 0, H - st / 2, 0, top); box(g, L - 0.01, hb, Pc, 0, y0 + hb / 2, -0.014, corpo);
    if (o.gambe === 'zoccolo') box(g, L - 0.06, leg, P - 0.08, 0, leg / 2, -0.01, scuro);
    else if (o.gambe === 'coniche') [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => cil(g, 0.02, 0.011, leg, a * (L / 2 - 0.08), leg / 2, b * (P / 2 - 0.05), scuro));
    else if (o.gambe === 'metallo') { [-1, 1].forEach(a => { [-1, 1].forEach(b => box(g, 0.03, leg, 0.03, a * (L / 2 - 0.03), leg / 2, b * (P / 2 - 0.03), scuro)); box(g, 0.03, 0.02, P - 0.03, a * (L / 2 - 0.03), 0.01, 0, scuro); }); }
    else { const lu = new T.Mesh(new T.PlaneGeometry(L - 0.1, P - 0.05), luminoso('#5b7dff')); lu.rotation.x = -Math.PI / 2; lu.position.set(0, 0.004, 0); lu.material.transparent = true; lu.material.opacity = 0.35; g.add(lu); box(g, L - 0.2, leg, 0.03, 0, leg / 2, -P / 2 + 0.03, scuro); }
    const n = Math.max(1, Math.round(L / 0.48)), a = L / n, zf = P / 2 - 0.022;
    for (let i = 0; i < n; i++) {
      const t = o.moduli[n >= o.moduli.length ? Math.floor(i * o.moduli.length / n) : i], x = -L / 2 + a * (i + 0.5), fw = a - 0.012, fh = hb - 0.014, fy = y0 + hb / 2;
      if (t === 'cassetti') { const q = Math.max(1, Math.min(4, Math.round(hb / 0.14))), h = fh / q; for (let k = 0; k < q; k++) { const y = y0 + 0.007 + h * (k + 0.5); box(g, fw, h - 0.006, 0.014, x, y, zf, corpo); if (!o.liscio) box(g, Math.min(0.13, fw * 0.4), 0.012, 0.008, x, y + h * 0.18, zf + 0.011, man); } }
      else if (t === 'vano') { box(g, fw, fh, 0.01, x, fy, zf - 0.002, mat('#241a14', 0.95)); const due = hb > 0.26; if (due) box(g, fw, 0.014, 0.014, x, fy, zf + 0.002, corpo); const hr = (due ? fh / 2 : fh) - 0.02, hd = Math.min(hr * 0.88, 0.31);
        for (let rr = 0; rr < (due ? 2 : 1); rr++) { const yb = y0 + 0.007 + rr * (fh / 2 + 0.007); for (let cx = 0.02; cx < fw * (rr ? 0.55 : 0.9); cx += 0.013) { const hh = hd * (0.93 + r() * 0.07); box(g, 0.011, hh, 0.01, x - fw / 2 + cx, yb + hh / 2, zf + 0.004, mat(['#7a3b2e', '#c9b48a', '#2f4858', '#40533b', '#1f1f22', '#b56a35', '#e2ddd2', '#5c2e46'][r() * 8 | 0], 0.6)); } } }
      else if (t === 'doghe') { box(g, fw, fh, 0.008, x, fy, zf - 0.004, scuro); const q = Math.round(fw / 0.03); for (let k = 0; k < q; k++) box(g, fw / q * 0.62, fh, 0.012, x - fw / 2 + fw / q * (k + 0.5), fy, zf + 0.004, corpo); }
      else { box(g, fw, fh, 0.014, x, fy, zf, corpo); if (o.pannello && fw > 0.2 && fh > 0.2) { const c = 0.045; [[fw - 2 * c, 0.01, 0, fh / 2 - c], [fw - 2 * c, 0.01, 0, -fh / 2 + c]].forEach(([w, h, dx, dy]) => box(g, w, h, 0.006, x + dx, fy + dy, zf + 0.01, scuro)); [-1, 1].forEach(s => box(g, 0.01, fh - 2 * c, 0.006, x + s * (fw / 2 - c), fy, zf + 0.01, scuro)); }
        if (!o.liscio) box(g, 0.012, Math.min(0.1, fh * 0.4), 0.008, x + (i % 2 ? -1 : 1) * (fw / 2 - 0.022), fy, zf + 0.011, man); }
    }
    return g;
  }

  function seduta(L, P, H, posti, stile, col) { // davanti verso +z, origine al centro a terra
    const g = new T.Group(), st = mat(col, stile === 'chester' ? 0.45 : 0.95), cu = mat(tonoHex(col, 0.08), stile === 'chester' ? 0.42 : 1), legnoS = mat('#3a2416', 0.7);
    const basso = stile === 'basso', leg = basso ? 0.03 : stile === 'imbottito' ? 0.04 : 0.12, hs = Math.min(0.45, H * 0.54), br = Math.min(stile === 'imbottito' ? 0.24 : stile === 'chester' ? 0.2 : 0.15, L * 0.18), sch = Math.min(0.22, P * 0.26), hbr = stile === 'chester' ? H * 0.88 : Math.min(H * 0.76, hs + 0.2), base = hs - leg - 0.13;
    box(g, L - (basso ? 0 : 0.02), base, P - 0.02, 0, leg + base / 2, 0, basso ? mat('#a77d50', 0.6) : st);
    const hv = H - leg;
    if (stile === 'chester') { const R = 0.075; box(g, L - 0.04, hv - R, sch - 0.05, 0, leg + (hv - R) / 2, -P / 2 + sch / 2, st); const c = cil(g, R, R, L, 0, H - R, -P / 2 + R + 0.005, st, 24); c.rotation.z = Math.PI / 2;
      [-1, 1].forEach(s => { box(g, br - 0.05, hbr - leg - R, P - 0.04, s * (L / 2 - br / 2), leg + (hbr - leg - R) / 2, 0, st); const b = cil(g, R, R, P - 0.03, s * (L / 2 - R - 0.002), hbr - R, 0, st, 24); b.rotation.x = Math.PI / 2; });
      for (let i = 0; i < Math.round(L / 0.16); i++) for (let k = 0; k < 2; k++) { const s = new T.Mesh(new T.SphereGeometry(0.011, 8, 6), mat(tonoHex(col, -0.4), 0.4)); const x = -L / 2 + br + 0.06 + i * 0.16 + k * 0.08; if (x > L / 2 - br - 0.03) continue; s.position.set(x, hs + 0.09 + k * 0.11, -P / 2 + sch - 0.024); if (s.position.y < H - 0.12) g.add(s); } }
    else { box(g, L - 0.02, hv, sch * 0.7, 0, leg + hv / 2, -P / 2 + sch * 0.35 + 0.005, basso ? mat('#a77d50', 0.6) : st); if (!basso) [-1, 1].forEach(s => box(g, br, hbr - leg, P - 0.01, s * (L / 2 - br / 2), leg + (hbr - leg) / 2, 0, st)); }
    const li = basso ? L - 0.04 : L - 2 * br, a = li / posti, pz = stile === 'chester' ? sch : sch * 0.7;
    for (let i = 0; i < posti; i++) { const x = -li / 2 + a * (i + 0.5); morbido(g, a - 0.008, 0.14, P - pz - 0.02, x, hs - 0.065, (pz) / 2 - 0.005, cu); if (stile !== 'chester') { const hc = Math.max(0.12, H - hs - 0.03); morbido(g, a - 0.012, hc, 0.13, x, hs + hc / 2 + 0.005, -P / 2 + pz + 0.075, cu).rotation.x = -0.1; } }
    if (!basso) [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([s, t]) => cil(g, 0.02, 0.013, leg, s * (L / 2 - 0.08), leg / 2, t * (P / 2 - 0.08), legnoS, 10));
    return g;
  }
  const tonoHex = (h, f) => '#' + rgb(h).map(v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f)))).toString(16).padStart(2, '0')).join('');
  function morbido(g, w, h, d, x, y, z, m) { // cuscino con gli spigoli arrotondati
    const b = Math.min(0.03, h * 0.22, d * 0.22), s = new T.Shape(), a = w / 2 - b, e = h / 2 - b, r = 0.012; s.moveTo(-a + r, -e); s.lineTo(a - r, -e); s.quadraticCurveTo(a, -e, a, -e + r); s.lineTo(a, e - r); s.quadraticCurveTo(a, e, a - r, e); s.lineTo(-a + r, e); s.quadraticCurveTo(-a, e, -a, e - r); s.lineTo(-a, -e + r); s.quadraticCurveTo(-a, -e, -a + r, -e);
    const q = new T.ExtrudeGeometry(s, { depth: Math.max(0.01, d - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 3 }); q.translate(0, 0, -(d - 2 * b) / 2); const k = new T.Mesh(q, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; g.add(k); return k; }

  function pianta([tipo, vaso]) { // ingombro 0,46 × 0,46
    const g = new T.Group(), r = rnd(11), verde = memo('verde', () => new T.MeshStandardMaterial({ color: 0x3d6b35, roughness: 0.7, side: T.DoubleSide })), terra = mat('#3a2a1c', 1), foglia = (sx, sy, sz, x, y, z, a, inc) => { const f = new T.Mesh(new T.SphereGeometry(0.1, 10, 6), verde); f.scale.set(sx, sy, sz); f.position.set(x, y, z); f.rotation.set(Math.sin(a) * inc, a, -Math.cos(a) * inc); f.castShadow = true; g.add(f); };
    if (tipo === 'bonsai') { box(g, 0.34, 0.42, 0.34, 0, 0.21, 0, mat('#6b4a2e', 0.7)); box(g, 0.3, 0.08, 0.22, 0, 0.46, 0, mat(vaso, 0.5)); const t1 = cil(g, 0.016, 0.026, 0.2, 0.02, 0.59, 0, terra); t1.rotation.z = -0.35; const t2 = cil(g, 0.011, 0.016, 0.16, 0.02, 0.73, 0, terra); t2.rotation.z = 0.5; [[-0.06, 0.82, 0, 0.12], [0.1, 0.72, 0.03, 0.09], [-0.09, 0.68, -0.03, 0.08]].forEach(([x, y, z, q]) => { const s = new T.Mesh(new T.IcosahedronGeometry(q, 1), verde); s.scale.y = 0.45; s.position.set(x, y, z); s.castShadow = true; g.add(s); }); return g; }
    cil(g, 0.16, 0.12, 0.34, 0, 0.17, 0, mat(vaso, 0.8), 28); cil(g, 0.145, 0.145, 0.01, 0, 0.338, 0, terra, 24);
    if (tipo === 'lame') for (let i = 0; i < 15; i++) { const a = r() * 6.28, q = r() * 0.08; foglia(0.28, 2.8 + r() * 1.8, 0.05, Math.cos(a) * q, 0.62 + r() * 0.1, Math.sin(a) * q, a, 0.06 + r() * 0.1); }
    else for (let i = 0; i < 18; i++) { const a = r() * 6.28; foglia(0.35, 1.5 + r() * 0.8, 0.08, Math.cos(a) * 0.075, 0.55 + r() * 0.35, Math.sin(a) * 0.075, a, 0.2 + r() * 0.4); }
    return g;
  }
  // misure di partenza di un arredo per lo stile scelto (mm)
  function predef(t, d, M) {
    if (t === 'divano') return d.div;
    if (t === 'quadro') { const q = QUADRI[d.quadro], y = Math.max(M.mH + 0.14, 1.6 - q[1] / 2), k = Math.max(0.3, Math.min(1, (M.sH - 0.12 - y) / q[1], (M.sL - 0.4) / q[0])); return [Math.round(q[0] * k * 1000), 12, Math.round(q[1] * k * 1000)]; }
    if (t === 'finestra') return [Math.max(300, Math.min(1600, M.sP * 1000 - 900)), 12, Math.max(300, Math.min(1400, M.sH * 1000 - 1250))].map(Math.round);
    if (t === 'tappeto') { const tondo = d.tappeto[2] === 'tondo', a = Math.min(2600, (M.sL - 0.5) * 1000), b = Math.min(1800, (M.sP - M.mP - 0.4) * 1000), m = Math.max(500, Math.min(a, b)); return [tondo ? m : Math.max(500, a), tondo ? m : Math.max(500, b), 8].map(Math.round); }
    return TIPI[t].d;
  }
  // colore di partenza (per il selettore)
  function colPredef(t, d) { return { divano: d.divano[1], poltrona: d.poltrona, sedia: d.poltrona, tappeto: d.tappeto[1], pianta: d.pianta[1], lampada: '#ffe9c4', finestra: d.finestra === 'giorno' || !d.finestra ? '#ffffff' : d.finestra === 'shoji' ? '#5a3d26' : '#1c1c1c', quadro: QUADRI[d.quadro][2] || '#d9b98a', tv: '#0a0a0c', porta: d.mob.col }[t] || d.mob.piano || d.mob.col; }
  function arredo(id, t, d, mm, col) {
    const [L, P, H] = mm.map(v => v / 1000), st = d.divano[0], c = col || null; let g;
    if (t === 'divano') g = seduta(L, P, H, 3, st, c || d.divano[1]);
    else if (t === 'poltrona') g = seduta(L, P, H, 1, st === 'chester' ? 'gambe' : st, c || d.poltrona);
    else if (t === 'sedia') g = sedia(d, L, P, H, c); else if (t === 'tavolo' || t === 'tavolino') g = tavolo(d, L, P, H, c);
    else if (t === 'credenza') g = mobile(d, { mL: L, mP: P, mH: H, mC: c }); else if (t === 'libreria') g = libreria(d, L, P, H, c);
    else if (t === 'pensile') g = pensile(d, L, P, H, c); else if (t === 'mensola') { g = new T.Group(); box(g, L, H, P, 0, H / 2, 0, legnoCol(d, c)); }
    else if (t === 'lampada') g = lampTerra(d, L, P, H, c); else if (t === 'tappeto') g = tappeto(d.tappeto, L, P, c);
    else if (t === 'porta') g = porta(d, L, H, c); else if (t === 'finestra') g = finestra(d.finestra || 'giorno', L, H, c);
    else if (t === 'quadro') g = quadro(d.quadro, L, H, c);
    else if (t === 'tv') { g = new T.Group(); box(g, L, H, P - 0.002, 0, H / 2, -0.001, mat(c || '#0a0a0c', 0.3)); const q = quadro('schermo', L - 0.02, H - 0.02); q.position.set(0, 0.01, P / 2 - 0.004); q.children[0].visible = false; g.add(q); }
    else { g = new T.Group(); const p = pianta([d.pianta[0], c || d.pianta[1]]), b = new T.Box3().setFromObject(p), q = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * 2; p.scale.set(L / q, H / b.max.y, P / q); g.add(p); }
    const est = new T.Group(); est.add(g); est.userData = { id, t, tipo: 'arredo', su: 'pavimento', base: [L, H, P], corpo: g }; return est;
  }
  // pezzi solidi di un arredo, per far entrare una sedia sotto il tavolo: [x0, x1, y0, y1, z0, z1] rispetto al centro
  function solidi(t, [L, H, P]) {
    if (t === 'tavolo' || t === 'tavolino') { const q = Math.min(0.06, L * 0.08) + 0.01, st = Math.min(0.04, H * 0.09), o = [[-L / 2, L / 2, H - st, H, -P / 2, P / 2]]; [-1, 1].forEach(a => [-1, 1].forEach(b => o.push([a < 0 ? -L / 2 : L / 2 - q, a < 0 ? -L / 2 + q : L / 2, 0, H - st, b < 0 ? -P / 2 : P / 2 - q, b < 0 ? -P / 2 + q : P / 2]))); return o; }
    if (t === 'sedia') { const hs = Math.min(0.46, H * 0.55); return [[-L / 2, L / 2, 0, hs, -P / 2, P / 2], [-L / 2, L / 2, hs, H, -P / 2, -P / 2 + 0.035]]; }
    return [[-L / 2, L / 2, 0, H, -P / 2, P / 2]];
  }
  // ingombro sul pavimento dopo un giro di r gradi
  function ingombro([L, H, P], r) { const a = r * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return new T.Vector3(L * c + P * s, H, L * s + P * c); }
  // misure in metri: quelle scritte dall'utente (mm), se no quelle dello stile; più colori e superfici scelti
  function misure(k, mie) { const d = dati(k), m = mie || {}, o = {}; Object.keys(MISURE).forEach(q => { const [a, b] = MISURE[q], v = +m[q]; o[q] = (v > 0 ? Math.max(a, Math.min(b, v)) : d.mis[q]) / 1000; });
    o.mL = Math.min(o.mL, o.sL - 0.1); o.mP = Math.min(o.mP, o.sP - 1); o.mH = Math.min(o.mH, o.sH - 0.6); o.mC = m.mC || null;
    const sup = (t, c, base) => t || c ? [t || base[0], c || (t && t !== base[0] ? COLORI[t] : base[1])] : null; o.par = sup(m.parT, m.parC, d.par); o.lati = m.parT || m.parC ? o.par : null; o.pav = sup(m.pavT, m.pavC, d.pav); o.sofC = m.sofC || null;
    o.muri = {}; Object.entries(m.muri || {}).forEach(([w, q]) => { const base = o.par || (w === 'fondo' ? d.par : d.lati); if (q && (q.T || q.C)) o.muri[w] = sup(q.T, q.C, base); }); return o; }
  const COLORI = { intonaco: '#e4e0d8', mattoni: '#8f4a35', boiserie: '#4f6350', pannelli: '#2b3040', doghe: '#b98a5a', cemento: '#8e8a84', assi: '#c99f6b', spina: '#a06a3c', tatami: '#c9bd86', moquette: '#6d6a72' };
  function avvia(three, texLegno) { T = three; legno = texLegno; }
  function butta(g) { g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  return { S, MISURE, TIPI, PARETI, PAVIMENTI, MURI, COLORI, dati, misure, predef, colPredef, avvia, guscio, mobile, arredo, solidi, ingombro, butta };
})();
if (typeof module !== 'undefined') module.exports = Stanze;
