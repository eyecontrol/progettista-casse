/* Laboratorio: lo stesso altoparlante (o gruppo) in casse diverse, da confrontare e da guardare mentre lavorano.
   Circuito acustico equivalente in unità normalizzate sull'altoparlante, come in calc.js: flussi in unità di pg/(ωs·Mas).
   Funziona nel browser (window.Lab) e in Node. */
(function (g) {
  const Calc = typeof module !== 'undefined' ? require('./calc.js') : g.Calc, C = 343, RO = 1.2;
  const cx = (re, im) => ({ re, im: im || 0 }), sm = (a, b) => cx(a.re + b.re, a.im + b.im), df = (a, b) => cx(a.re - b.re, a.im - b.im);
  const ml = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re), sc = (a, k) => cx(a.re * k, a.im * k);
  const dv = (a, b) => { const q = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / q, (a.im * b.re - a.re * b.im) / q); };
  const mod = z => Math.hypot(z.re, z.im);

  // nome, se si può costruire già ora, famiglia nei libri, cosa fa
  const TIPI = {
    chiusa: { nome: 'Chiusa', costr: true, libro: 'sospensione pneumatica', come: 'L\'aria chiusa dietro al cono fa da molla: lo frena e lo rimette al centro.', pro: ['La più piccola e la più facile da costruire', 'Basso asciutto, che si ferma subito', 'Il cono è protetto anche alle frequenze più basse'], contro: ['Scende meno a pari volume massimo', 'Il cono fa tutto il lavoro da solo'], quando: 'Musica ascoltata da vicino, poco spazio, auto piccola dove l\'abitacolo aiuta già i bassi.' },
    reflex: { nome: 'Bass reflex', costr: true, libro: 'bass-reflex', come: 'Alla frequenza di accordo l\'aria del condotto si muove al posto del cono, che resta quasi fermo.', pro: ['Scende di più e suona più forte della chiusa', 'Vicino all\'accordo il cono si muove poco: meno distorsione'], contro: ['Più grande', 'Sotto l\'accordo il cono è libero: serve il filtro subsonico', 'Con un condotto troppo stretto l\'aria soffia'], quando: 'La scelta più equilibrata per casa e auto se hai spazio.' },
    radiatore: { nome: 'Radiatore passivo', costr: true, libro: 'reflex con radiatore passivo', come: 'Come il reflex, ma al posto dell\'aria del condotto si muove un secondo cono senza magnete.', pro: ['Nessun soffio e nessun condotto lungo', 'Permette casse piccole accordate in basso'], contro: ['Il radiatore costa', 'Sotto l\'accordo la risposta crolla più in fretta'], quando: 'Casse piccole che devono scendere molto, dove il condotto non ci sta.' },
    passabanda: { nome: 'Passa banda', costr: true, soloSub: true, libro: 'carico simmetrico', come: 'Il cono è chiuso dentro: da un lato una camera chiusa, dall\'altro una camera accordata. Suona solo il condotto.', pro: ['Il cono è protetto e si muove meno', 'Taglia da sola le frequenze alte', 'Può rendere di più in una banda stretta'], contro: ['Due camere da calcolare con precisione', 'Risponde più lentamente della chiusa', 'I difetti si sentono poco: è facile esagerare e rovinare il cono'], quando: 'Sub in auto o nel bagagliaio, quando serve pressione in una banda precisa.' },
    doppio: { nome: 'Doppio reflex', costr: true, soloSub: true, libro: 'doppio carico reflex, o passa banda del 6° ordine', come: 'Il cono sta tra due camere, tutte e due con il condotto e accordate a frequenze diverse. Suonano solo i condotti.', pro: ['Cono quasi fermo a due frequenze: tanta pressione con poca corsa', 'Banda più larga del passa banda semplice'], contro: ['Il volume cresce', 'Sotto l\'accordo più basso il cono è libero', 'Un errore di accordo si sente molto'], quando: 'Tanto volume in uno spazio grande: bagagliaio, feste, cinema in casa.' },
    labirinto: { nome: 'Labirinto', costr: true, libro: 'linea di trasmissione', come: 'Dietro al cono c\'è un tubo lungo un quarto d\'onda, ripiegato. In fondo il suono esce in fase e rinforza i bassi.', pro: ['Basso profondo e naturale', 'Il cono è frenato alla frequenza del tubo'], contro: ['Grande e lungo da costruire', 'Le armoniche del tubo creano onde nella risposta: serve assorbente'], quando: 'Ascolto in casa, con altoparlanti a Qts medio e spazio per un mobile alto.' },
    dipolo: { nome: 'Dipolo', costr: true, libro: 'diffusori aperti', come: 'Nessuna cassa: il cono suona davanti e dietro in opposizione. Ai lati le due onde si annullano.', pro: ['Nessuna risonanza di cassa', 'Ecciti meno la stanza: basso pulito'], contro: ['In basso davanti e dietro si cancellano: perde 6 dB per ottava', 'Servono coni grandi, tanta corsa ed equalizzazione'], quando: 'Hi-fi in una stanza grande, lontano dalle pareti.' }
  };
  const frq = i => 10 * Math.pow(30, i / 300);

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
  // ---------- Un progetto da confrontare ----------
  // Dà volume, risposta, volume massimo, ritardo e lo stato (cono, condotti, pressioni) a ogni frequenza
  function progetto(tipo, inp) {
    const d0 = inp.driver, d = Calc.gruppo(d0, inp.sub, inp.xo && inp.xo.uso), T = TIPI[tipo]; let fb = [];
    const p = Calc.progetta(Object.assign({}, inp, { tipo, manuale: {}, wFisso: 0, hFisso: 0, dFisso: 0, maxW: 0, maxH: 0, maxD: 0 }));
    const a = f => { if (p.tl || p.dp) { const r = p.tl ? Calc.reteLabirinto(p.d, p.tl, f) : Calc.reteDipolo(p.d, p.dp, f); return { ud: r.ud, porte: p.tl ? [r.up] : [], net: r.net, camere: p.tl ? [ml(r.c, r.s)] : [], s: r.s }; }
      const m = Calc.motoGrezzo(p, f), s = cx(0, f / d.fs), pb = !!p.bp; if (m.up2) return { ud: ml(m.xd, s), porte: [ml(m.up, s), ml(m.up2, s)], net: ml(sm(m.up, m.up2), s), camere: [sc(m.c, d.vas / p.al.vf), sc(m.c2, d.vas / p.al.vr)], s }; return { ud: ml(m.xd, s), porte: tipo === 'chiusa' ? [] : [ml(m.up, s)], net: ml(pb ? m.up : m.c, s), camere: pb ? [sc(ml(m.xd, cx(d.vas / p.al.vr)), -1), sc(m.c, d.vas / p.al.vf)] : [sc(m.c, d.vas / p.al.vb)], s }; };
    const V = p.vNet; if (p.al.fb) fb = p.al.fbr ? [p.al.fb, p.al.fbr] : [p.al.fb]; const sp = p.port ? p.port.sp : p.tl ? p.tl.S : p.al.rad ? p.al.rad.n * p.al.rad.sd : 0; const aree = p.port2 ? [sp, p.port2.sp] : [sp];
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
    return { tipo, T, d, p, V, fb, aree, cur, splMax, ritardo, stato, sens };
  }
  const api = { TIPI, progetto, curvaDi };
  if (typeof module !== 'undefined') module.exports = api; else g.Lab = api;
})(this);
