/* Laboratorio: lo stesso altoparlante (o gruppo) in casse diverse, da confrontare e da guardare mentre lavorano.
   Circuito acustico equivalente in unità normalizzate sull'altoparlante, come in calc.js: flussi in unità di pg/(ωs·Mas).
   Funziona nel browser (window.Lab) e in Node. */
(function (g) {
  const Calc = typeof module !== 'undefined' ? require('./calc.js') : g.Calc, C = 343, RO = 1.2;
  const cx = (re, im) => ({ re, im: im || 0 }), sm = (a, b) => cx(a.re + b.re, a.im + b.im), df = (a, b) => cx(a.re - b.re, a.im - b.im);
  const ml = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re), sc = (a, k) => cx(a.re * k, a.im * k);
  const dv = (a, b) => { const q = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / q, (a.im * b.re - a.re * b.im) / q); };
  const mod = z => Math.hypot(z.re, z.im), U1 = cx(1), par = (a, b) => dv(ml(a, b), sm(a, b));
  const cosh = z => cx(Math.cosh(z.re) * Math.cos(z.im), Math.sinh(z.re) * Math.sin(z.im)), sinh = z => cx(Math.sinh(z.re) * Math.cos(z.im), Math.cosh(z.re) * Math.sin(z.im));

  // nome, se si può costruire già ora, famiglia nei libri, cosa fa
  const TIPI = {
    chiusa: { nome: 'Chiusa', costr: true, libro: 'sospensione pneumatica', come: 'L\'aria chiusa dietro al cono fa da molla: lo frena e lo rimette al centro.', pro: ['La più piccola e la più facile da costruire', 'Basso asciutto, che si ferma subito', 'Il cono è protetto anche alle frequenze più basse'], contro: ['Scende meno a pari volume massimo', 'Il cono fa tutto il lavoro da solo'], quando: 'Musica ascoltata da vicino, poco spazio, auto piccola dove l\'abitacolo aiuta già i bassi.' },
    reflex: { nome: 'Bass reflex', costr: true, libro: 'bass-reflex', come: 'Alla frequenza di accordo l\'aria del condotto si muove al posto del cono, che resta quasi fermo.', pro: ['Scende di più e suona più forte della chiusa', 'Vicino all\'accordo il cono si muove poco: meno distorsione'], contro: ['Più grande', 'Sotto l\'accordo il cono è libero: serve il filtro subsonico', 'Con un condotto troppo stretto l\'aria soffia'], quando: 'La scelta più equilibrata per casa e auto se hai spazio.' },
    radiatore: { nome: 'Radiatore passivo', costr: true, libro: 'reflex con radiatore passivo', come: 'Come il reflex, ma al posto dell\'aria del condotto si muove un secondo cono senza magnete.', pro: ['Nessun soffio e nessun condotto lungo', 'Permette casse piccole accordate in basso'], contro: ['Il radiatore costa', 'Sotto l\'accordo la risposta crolla più in fretta'], quando: 'Casse piccole che devono scendere molto, dove il condotto non ci sta.' },
    passabanda: { nome: 'Passa banda', costr: true, soloSub: true, libro: 'carico simmetrico', come: 'Il cono è chiuso dentro: da un lato una camera chiusa, dall\'altro una camera accordata. Suona solo il condotto.', pro: ['Il cono è protetto e si muove meno', 'Taglia da sola le frequenze alte', 'Può rendere di più in una banda stretta'], contro: ['Due camere da calcolare con precisione', 'Risponde più lentamente della chiusa', 'I difetti si sentono poco: è facile esagerare e rovinare il cono'], quando: 'Sub in auto o nel bagagliaio, quando serve pressione in una banda precisa.' },
    doppio: { nome: 'Doppio reflex', libro: 'doppio carico reflex, o passa banda del 6° ordine', come: 'Il cono sta tra due camere, tutte e due con il condotto e accordate a frequenze diverse. Suonano solo i condotti.', pro: ['Cono quasi fermo a due frequenze: tanta pressione con poca corsa', 'Banda più larga del passa banda semplice'], contro: ['Il volume cresce', 'Sotto l\'accordo più basso il cono è libero', 'Un errore di accordo si sente molto'], quando: 'Tanto volume in uno spazio grande: bagagliaio, feste, cinema in casa.' },
    labirinto: { nome: 'Labirinto', libro: 'linea di trasmissione', come: 'Dietro al cono c\'è un tubo lungo un quarto d\'onda, ripiegato. In fondo il suono esce in fase e rinforza i bassi.', pro: ['Basso profondo e naturale', 'Il cono è frenato alla frequenza del tubo'], contro: ['Grande e lungo da costruire', 'Le armoniche del tubo creano onde nella risposta: serve assorbente'], quando: 'Ascolto in casa, con altoparlanti a Qts medio e spazio per un mobile alto.' },
    dipolo: { nome: 'Dipolo', libro: 'diffusori aperti', come: 'Nessuna cassa: il cono suona davanti e dietro in opposizione. Ai lati le due onde si annullano.', pro: ['Nessuna risonanza di cassa', 'Ecciti meno la stanza: basso pulito'], contro: ['In basso davanti e dietro si cancellano: perde 6 dB per ottava', 'Servono coni grandi, tanta corsa ed equalizzazione'], quando: 'Hi-fi in una stanza grande, lontano dalle pareti.' }
  };
  const Zd = (d, s) => sm(sm(cx(1 / d.qts), s), dv(U1, s));
  const frq = i => 10 * Math.pow(30, i / 300);

  // ---------- Forme nuove ----------
  // doppio reflex: la stessa corrente del cono attraversa le due camere accordate; escono i due condotti, uno contro l'altro
  function doppioA(d, q, f) {
    const s = cx(0, f / d.fs), ramo = (v, fb) => { const Cab = v / d.vas, wb = fb / d.fs, Map = 1 / (wb * wb * Cab), Zc = dv(U1, ml(s, cx(Cab))), Zp = sm(cx(wb * Map / 10), ml(s, cx(Map))); return { Zc, Zp, Z: par(Zc, Zp) }; };
    const a = ramo(q.vr, q.fbr), b = ramo(q.vf, q.fbf), Ud = dv(U1, sm(Zd(d, s), sm(a.Z, b.Z))), Ur = ml(Ud, dv(a.Zc, sm(a.Zc, a.Zp))), Uf = ml(Ud, dv(b.Zc, sm(b.Zc, b.Zp)));
    return { ud: Ud, porte: [Uf, sc(Ur, -1)], net: df(Uf, Ur), camere: [sc(df(Ud, Ur), -1), df(Ud, Uf)], s };
  }
  // labirinto: linea di area S e lunghezza L, chiusa a un capo, altoparlante a un terzo dal capo chiuso (attenua le armoniche; M. J. King consiglia tra 1/5 e 1/3),
  // assorbente leggero: attenuazione in ampiezza di 0,4 neper (ipotesi: ovatta soffice) su tutta la linea alla frequenza di accordo, che cresce con la radice di f
  function labirintoA(d, q, f) {
    const s = cx(0, f / d.fs), Zc = cx(2 * Math.PI * d.fs * (d.vas / 1000) / (C * q.S / 1e4)), r = Math.sqrt(q.S / 1e4 / Math.PI), Le = q.L + 0.6 * r;
    const gm = cx(0.4 / Le * Math.sqrt(f / q.fL), 2 * Math.PI * f / C), a = q.L * q.pos, b = Le - a;
    const t = z => dv(sinh(z), cosh(z)), Z1 = dv(Zc, t(sc(gm, a))), Z2 = ml(Zc, t(sc(gm, b))), Zr = par(Z1, Z2);
    const Ud = dv(U1, sm(Zd(d, s), Zr)), Ub = ml(Ud, dv(Z1, sm(Z1, Z2))), Ue = dv(Ub, cosh(sc(gm, b)));
    return { ud: Ud, porte: [sc(Ue, -1)], net: df(Ud, Ue), camere: [ml(ml(Ud, Zr), s)], s };
  }
  // dipolo: percorso in più dell'onda posteriore = D
  function dipoloA(d, q, f) {
    const s = cx(0, f / d.fs), Ud = dv(U1, Zd(d, s)), k = 2 * Math.PI * f * q.D / C;
    return { ud: Ud, porte: [], net: ml(Ud, cx(1 - Math.cos(k), Math.sin(k))), camere: [], s };
  }
  const FN = { doppio: doppioA, labirinto: labirintoA, dipolo: dipoloA };
  const liv = m => 20 * Math.log10(Math.max(1e-9, mod(ml(m.net, m.s))));

  // F3 dal livello di banda (0 dB) o, per i sistemi che suonano solo in una banda, dal picco
  function curvaDi(fn, rel, passo) {
    const pts = []; for (let i = 0; i <= 300; i += passo || 1) { const f = frq(i); pts.push([f, fn(f)]); }
    let picco = -99, iP = 0; pts.forEach((q, i) => { if (q[1] > picco) { picco = q[1]; iP = i; } });
    const rif = rel ? picco : 0; let f3 = null, fh = null, ond = 0, mx = -99;
    if (rel) { let i = iP; while (i > 0 && pts[i - 1][1] > rif - 3) i--; f3 = i > 0 ? pts[i][0] : null; let j = iP; while (j < pts.length - 1 && pts[j + 1][1] > rif - 3) j++; fh = j < pts.length - 1 ? pts[j][0] : null; }
    else { const q = pts.find(q => q[1] > -3); f3 = q ? q[0] : null; }
    pts.forEach(q => { if (f3 && q[0] >= f3 && (!fh || q[0] <= fh)) { mx = Math.max(mx, q[1]); ond = Math.max(ond, mx - q[1]); } });
    return { pts, picco, f3, fh, ond };
  }
  const cache = new Map();
  function progettaNuova(tipo, d) {
    const key = [tipo, d.fs, d.qts, d.vas, d.sd, d.xmax, d.dout].join(); if (cache.has(key)) return cache.get(key);
    let q = null, best = 1e9; const f = FN[tipo];
    if (tipo === 'dipolo') { const W = Math.max(450, d.dout * 1.5); q = { D: (W / 2 + 250) / 1000, W, P: 250 }; }
    else if (tipo === 'doppio') {
      const prova = (vr, vf, fbr, fbf) => { const x = { vr, vf, fbr, fbf }, c = curvaDi(h => liv(f(d, x, h)), true, 6); if (!c.f3 || (c.fh || 300) < 90) return;
        const v = 3 * Math.log2(c.f3) + 0.6 * Math.log2((vr + vf) / d.vas) + Math.max(0, c.ond - 1.5) * 1.5 + Math.max(0, -1 - c.picco) * 0.6; if (v < best) { best = v; q = x; } };
      [0.3, 0.5, 0.8, 1.3].forEach(a => [0.25, 0.5, 1].forEach(b => { for (let r = 0.6; r <= 1.7; r *= 1.16) for (let h = 1.4; h <= 4; h *= 1.2) prova(a * d.vas, a * b * d.vas, r * d.fs, r * h * d.fs); }));
      if (q) for (let p = 0.12; p > 0.02; p /= 2) { const z = q; [1 - p, 1, 1 + p].forEach(a => [1 - p, 1, 1 + p].forEach(b => [1 - p, 1, 1 + p].forEach(c => [1 - p, 1, 1 + p].forEach(e => prova(z.vr * a, z.vf * b, z.fbr * c, z.fbf * e))))); }
      if (!q) q = { vr: d.vas * 0.6, vf: d.vas * 0.3, fbr: d.fs, fbf: d.fs * 2 };
    } else {
      const prova = (fL, k) => { const S = d.sd * k, r = Math.sqrt(S / 1e4 / Math.PI), L = C / (4 * fL) - 0.6 * r, x = { fL, S, L, pos: 1 / 3, V: S / 1e4 * L * 1000 }; if (L < 0.5) return; const c = curvaDi(h => liv(f(d, x, h)), false, 6); if (!c.f3) return;
        const sotto = c.pts.filter(p => p[0] > c.f3 * 1.1 && p[0] < 150).reduce((a, p) => Math.min(a, p[1]), 0), v = 3 * Math.log2(c.f3) + 0.5 * Math.log2(x.V / d.vas + 0.3) + Math.max(0, c.picco - 2) + Math.max(0, -3 - sotto) * 0.7; if (v < best) { best = v; q = x; } };
      for (let r = 0.7; r <= 2; r *= 1.07) [0.6, 0.8, 1, 1.4, 2, 2.8].forEach(k => prova(r * d.fs, k));
      if (!q) { const L = C / (4 * d.fs); q = { fL: d.fs, S: d.sd, L, pos: 1 / 3, V: d.sd / 1e4 * L * 1000 }; }
    }
    cache.set(key, q); return q;
  }

  // ---------- Un progetto da confrontare ----------
  // Dà volume, risposta, volume massimo, ritardo e lo stato (cono, condotti, pressioni) a ogni frequenza
  function progetto(tipo, inp) {
    const d0 = inp.driver, d = Calc.gruppo(d0, inp.sub, inp.xo && inp.xo.uso), T = TIPI[tipo]; let p = null, q = null, a, V, fb = [], aree;
    if (T.costr) {
      p = Calc.progetta(Object.assign({}, inp, { tipo, manuale: {}, wFisso: 0, hFisso: 0, dFisso: 0, maxW: 0, maxH: 0, maxD: 0 }));
      a = f => { const m = Calc.motoGrezzo(p, f), s = cx(0, f / d.fs), pb = !!p.bp; return { ud: ml(m.xd, s), porte: tipo === 'chiusa' ? [] : [ml(m.up, s)].map(z => pb ? z : sc(z, -1)), net: ml(pb ? m.up : m.c, s), camere: pb ? [sc(ml(m.xd, cx(d.vas / p.al.vr)), -1), sc(m.c, d.vas / p.al.vf)] : [sc(m.c, d.vas / p.al.vb)], s }; };
      V = p.vNet; if (p.al.fb) fb = [p.al.fb]; const sp = p.port ? p.port.sp : p.al.rad ? p.al.rad.n * p.al.rad.sd : 0; aree = [sp];
    } else {
      q = progettaNuova(tipo, d); a = f => FN[tipo](d, q, f);
      V = tipo === 'doppio' ? q.vr + q.vf : tipo === 'labirinto' ? q.V : 0; fb = tipo === 'doppio' ? [q.fbr, q.fbf] : tipo === 'labirinto' ? [q.fL] : [];
      aree = tipo === 'doppio' ? [Calc.areaCondotto(d, q.fbf, 20), Calc.areaCondotto(d, q.fbr, 20)] : tipo === 'labirinto' ? [q.S] : [];
    }
    const rel = tipo === 'passabanda' || tipo === 'doppio' || tipo === 'dipolo', cur = curvaDi(f => liv(a(f)), rel);
    // sensibilità 2,83 V equivalente a 1 W dichiarata, o dai parametri
    const sens = d.spl || 112.1 + 10 * Math.log10(9.78e-7 * d.fs ** 3 * (d.vas / 1000) / d.qes);
    // volume massimo a 1 m in semispazio: cono a Xmax, oppure i watt scelti
    const splMax = (f, W) => { const m = a(f), v = d.sd / 1e4 * d.xmax / 1000 * mod(m.net) / Math.max(1e-9, mod(m.ud)), pr = RO * (2 * Math.PI * f) ** 2 * v / (2 * Math.PI) / Math.SQRT2; const cono = 20 * Math.log10(Math.max(1e-9, pr) / 2e-5), watt = sens + liv(m) + 10 * Math.log10(W); return { spl: Math.min(cono, watt), chi: cono < watt ? 'cono' : 'watt' }; };
    const fase = f => { const z = ml(a(f).net, a(f).s); return Math.atan2(z.im, z.re); };
    const ritardo = f => { const h = f * 0.01; let x = fase(f + h) - fase(f - h); while (x > Math.PI) x -= 2 * Math.PI; while (x < -Math.PI) x += 2 * Math.PI; return -x / (2 * Math.PI * 2 * h) * 1000; };
    // livello della dimostrazione: cono entro Xmax dall'accordo più basso in su
    const da = fb.length ? Math.min(...fb) : 20; let mx = 0; for (let i = 0; i <= 60; i++) { const f = da * Math.pow(Math.max(200, da * 2) / da, i / 60); mx = Math.max(mx, mod(a(f).ud) * d.fs / f); }
    const stato = f => { const m = a(f), k = d.xmax / mx, js = z => { const y = dv(z, m.s); return sc(y, k); }; return { xd: js(m.ud), porte: m.porte.map((z, i) => sc(js(z), d.sd / aree[i])), camere: m.camere.map(z => sc(z, 1)), net: ml(m.net, m.s), forza: mod(ml(m.net, m.s)) * k / d.xmax }; };
    return { tipo, T, d, p, q, V, fb, aree, cur, splMax, ritardo, stato, sens };
  }
  const api = { TIPI, progetto, progettaNuova, curvaDi };
  if (typeof module !== 'undefined') module.exports = api; else g.Lab = api;
})(this);
