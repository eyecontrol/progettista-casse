/* Motore di calcolo per casse acustiche (Thiele-Small).
   Unità: mm per le misure, litri per i volumi, Hz, cm² per le superfici dei condotti.
   Funziona sia nel browser (window.Calc) sia in Node (module.exports). */
(function (g) {
  const C = 343; // velocità del suono, m/s

  // Carattere del suono: Qtc per la cassa chiusa, fattori su Vb e Fb (Keele) per il reflex,
  // densità dell'ovatta (g/L) per la chiusa.
  const SUONI = {
    morbido:    { nome: 'Morbido',        qtc: 0.58,  vb: 1.00, fb: 0.92, ovatta: 12 },
    bilanciato: { nome: 'Bilanciato',     qtc: 0.707, vb: 0.70, fb: 1.05, ovatta: 10 },
    profondo:   { nome: 'Bassi profondi', qtc: 0.80,  vb: 0.85, fb: 0.98, ovatta: 9 },
    potente:    { nome: 'Bassi potenti',  qtc: 0.90,  vb: 0.55, fb: 1.35, ovatta: 6 }
  };

  const PROPORZIONI = {
    aurea:   { nome: 'Sezione aurea 1,62 : 1 : 0,62', r: [1.618, 1, 0.618] },
    radice2: { nome: 'Radice cubica di 2  1,59 : 1,26 : 1', r: [1.59, 1.26, 1] },
    bassa:   { nome: 'Compatta  1 : 0,8 : 0,7', r: [0.8, 1, 0.7] },
    cubo:    { nome: 'Quasi cubica  1,1 : 1 : 0,9', r: [1.1, 1, 0.9] }
  };

  // Materiali assorbenti. eff = efficacia rispetto alla lana di roccia a pari spessore,
  // solido = frazione di volume occupata dalle fibre (va aggiunta alla cassa per non cambiare il suono),
  // gL = grammi per litro come riempimento sciolto (cassa chiusa), 0 = non adatto al riempimento.
  const MATERIALI = {
    poliestere: { nome: 'Poliestere (ovatta acustica)', colore: '#f3f1ec', eff: 0.75, solido: 0.01, gL: 10, eurM2: 7 },
    lana:       { nome: 'Lana di pecora', colore: '#dccfb4', eff: 0.9, solido: 0.02, gL: 9, eurM2: 16 },
    roccia:     { nome: 'Lana di roccia in tessuto', colore: '#b89a5a', eff: 1.0, solido: 0.04, gL: 16, eurM2: 9 },
    bugnato:    { nome: 'Poliuretano bugnato', colore: '#2f3033', eff: 0.6, solido: 0.03, gL: 0, eurM2: 14 },
    feltro:     { nome: 'Feltro in fibra di legno', colore: '#8a6a45', eff: 0.8, solido: 0.08, gL: 0, eurM2: 12 }
  };
  const SPESSORI = [15, 20, 25, 30, 40, 50, 60, 80, 100];
  // Rivestimento: spessore pari a 1/16 del lato più lungo con lana di roccia, più spesso per i materiali meno efficaci
  function rivestimento(dims, materiale, tipo, suono) {
    const m = MATERIALI[materiale] || MATERIALI.poliestere;
    const Lmax = Math.max(dims.H, dims.W, dims.D);
    const req = Math.min(100, Math.max(15, Lmax / 16 / m.eff));
    let sp = SPESSORI.find(x => x >= req) || 100;
    const cap = Math.min(dims.W, dims.D) / 3.5; // mai più di circa 1/3,5 del lato corto
    if (sp > cap) sp = [...SPESSORI].reverse().find(x => x <= cap) || 15;
    const pareti = [['retro', dims.W, dims.H], ['cielo', dims.W, dims.D], ['fianco sinistro', dims.D, dims.H], ['fianco destro', dims.D, dims.H]];
    if (tipo === 'chiusa') pareti.push(['fondo', dims.W, dims.D]);
    const area = pareti.reduce((t, x) => t + x[1] * x[2] / 1e6, 0);
    const s = SUONI[suono] || SUONI.bilanciato;
    let grammi = 0;
    if (tipo === 'chiusa' && m.gL) grammi = 0; // calcolati più avanti sul volume netto
    return { mat: materiale, m, sp, pareti, area, vSolido: area * sp * m.solido, gL: m.gL ? m.gL * (s.ovatta / 10) : 0 };
  }

  // Diametri interni dei tubi in commercio (PVC e tubi reflex), mm
  const TUBI = [20, 25, 30, 35, 40, 50, 63, 70, 75, 80, 90, 100, 110, 125, 150, 160, 200];

  function ebp(d) { return d.fs / d.qes; }

  // ---------- Risposte ----------
  function rispChiusa(f, fc, qtc) {
    const x = f / fc, re = 1 - x * x, im = x / qtc;
    return 20 * Math.log10((x * x) / Math.hypot(re, im));
  }

  function rispReflex(f, fs, vas, qts, vb, fb, ql = 7) {
    const a = vas / vb, h = fb / fs, sq = Math.sqrt(h);
    const a1 = (ql + h * qts) / (sq * ql * qts);
    const a2 = (h + (a + 1 + h * h) * qts * ql) / (h * ql * qts);
    const a3 = (h * ql + qts) / (sq * ql * qts);
    const w = f / (fs * sq); // s = j w
    // s^4 + a1 s^3 + a2 s^2 + a3 s + 1, con s = jw
    const re = w ** 4 - a2 * w * w + 1;
    const im = -a1 * w ** 3 + a3 * w;
    return 20 * Math.log10(w ** 4 / Math.hypot(re, im));
  }

  // Radiatore passivo (Small, JAES 1974): circuito acustico equivalente risolto in numeri complessi.
  // Il ramo del radiatore (massa Map e sospensione Cap) sta in parallelo alla cedevolezza della cassa Cab;
  // senza sospensione (delta infinito) il risultato coincide con rispReflex.
  function rispRadiatore(f, fs, vas, qts, vb, fb, delta, qmp = 5) {
    const cx = (re, im) => ({ re, im: im || 0 });
    const sm = (a, b) => cx(a.re + b.re, a.im + b.im), ml = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
    const dv = (a, b) => { const q = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / q, (a.im * b.re - a.re * b.im) / q); };
    const s = cx(0, f / fs), Cab = vb / vas, Cap = delta * Cab, Ceq = Cab * Cap / (Cab + Cap), wb = fb / fs, Map = 1 / (wb * wb * Ceq);
    const Zd = sm(sm(cx(1 / qts), s), dv(cx(1), s));
    const Zc = dv(cx(1), ml(s, cx(Cab)));
    const Zp = sm(sm(cx(Math.sqrt(Map / Cap) / qmp), ml(s, cx(Map))), dv(cx(1), ml(s, cx(Cap))));
    const Zpar = dv(ml(Zc, Zp), sm(Zc, Zp)), Ud = dv(cx(1), sm(Zd, Zpar)), U0 = dv(ml(Ud, Zp), sm(Zc, Zp)), o = ml(s, U0);
    return 20 * Math.log10(Math.hypot(o.re, o.im));
  }
  // Misure standard dei radiatori passivi: pollici, diametro esterno mm, superficie emissiva cm²
  const RADIATORI = [[5, 135, 85], [6.5, 170, 135], [8, 212, 220], [10, 262, 350], [12, 312, 530], [15, 390, 840], [18, 470, 1210]];
  // conf 'uno': un radiatore una misura più grande del woofer; 'due': due radiatori della stessa misura.
  // Vas del radiatore: quella scritta dall'utente, altrimenti stimata dal woofer (stessa sospensione, cono più grande).
  function datiRadiatore(d, rad) {
    rad = rad || {};
    let i = RADIATORI.reduce((b, r, k) => Math.abs(r[1] - d.dout) < Math.abs(RADIATORI[b][1] - d.dout) ? k : b, 0);
    let n = rad.conf === 'due' ? 2 : 1;
    if (n === 1) { if (i < RADIATORI.length - 1) i++; else n = 2; }
    const [pol, dout, sd] = RADIATORI[i], d1 = d.sg ? d.sg.uno : d; if (d.sg) n *= d.sg.U;
    const vas = rad.vas > 0 ? rad.vas : d1.vas * (sd / d1.sd) ** 2;
    return { n, pol, dout, sd, cut: Math.round(dout * 0.89), prof: Math.round(dout * 0.36), vas, vasStimata: !(rad.vas > 0) };
  }
  function fbOttimaleRad(d, vb, suono, delta) {
    const lim = PICCO[suono] != null ? PICCO[suono] : 0.5;
    let best = null;
    for (let fb = d.fs * 0.6; fb <= d.fs * 2.5; fb += d.fs * 0.02) {
      const c = curva(f => rispRadiatore(f, d.fs, d.vas, d.qts, vb, fb, delta));
      if (c.picco > lim + 0.05 || !c.f3) continue;
      if (!best || c.f3 < best.f3) best = { fb, f3: c.f3 };
    }
    return best ? best.fb : 0.42 * d.fs * d.qts ** -0.9;
  }

  function curva(fn) {
    const pts = [];
    for (let i = 0; i <= 300; i++) {
      const f = 10 * Math.pow(30, i / 300); // 10..300 Hz
      pts.push([f, fn(f)]);
    }
    let f3 = null, picco = -99, fPicco = 0;
    for (const [f, db] of pts) {
      if (f3 === null && db > -3) f3 = f;
      if (db > picco) { picco = db; fPicco = f; }
    }
    const f6 = (pts.find(p => p[1] > -6) || [null])[0];
    const f10 = (pts.find(p => p[1] > -10) || [null])[0];
    return { pts, f3, f6, f10, picco, fPicco };
  }

  // ---------- Allineamento ----------
  function allineamento(d, tipo, suono, man) {
    const s = SUONI[suono] || SUONI.bilanciato;
    if (tipo === 'chiusa') {
      const qtc = s.qtc;
      let vb = null, ok = true;
      if (d.qts >= qtc) ok = false;
      else vb = d.vas / ((qtc / d.qts) ** 2 - 1);
      if (man && man.vb) vb = man.vb;
      if (!vb) vb = d.vas; // fallback
      const qtcR = d.qts * Math.sqrt(d.vas / vb + 1);
      const fc = d.fs * Math.sqrt(d.vas / vb + 1);
      return { tipo, vb, fc, qtc: qtcR, ok, curva: curva(f => rispChiusa(f, fc, qtcR)) };
    }
    const vbK = 15 * d.qts ** 2.87 * d.vas;
    const fbK = 0.42 * d.fs * d.qts ** -0.9;
    let vb = vbK * s.vb, fb = fbK * s.fb;
    if (tipo === 'radiatore') {
      if (man && man.vb) vb = man.vb;
      const r = datiRadiatore(d, man && man.rad), delta = r.n * r.vas / vb;
      fb = man && man.fb ? man.fb : fbOttimaleRad(d, vb, suono, delta);
      // massa mobile per ogni radiatore: Map = 1/(wb² Ceq), Mmp = Map·Sp²; i radiatori in parallelo dividono la massa acustica
      const rc2 = 1.18 * C * C, Cab = vb / 1000 / rc2, Ceq = Cab * delta / (1 + delta), Map = 1 / ((2 * Math.PI * fb) ** 2 * Ceq);
      const sp = r.sd / 1e4, mms = Map * r.n * sp * sp * 1000;
      const xmax = 2 * d.sd * d.xmax / (r.n * r.sd);
      Object.assign(r, { delta, mms, fp: fb / Math.sqrt(1 + delta), xmax });
      return { tipo, vb, fb, vbKeele: vbK, fbKeele: fbK, ok: d.qts < 0.6, rad: r,
               curva: curva(f => rispRadiatore(f, d.fs, d.vas, d.qts, vb, fb, delta)) };
    }
    if (man && man.vb) vb = man.vb;
    if (man && man.fb) fb = man.fb;
    return { tipo, vb, fb, vbKeele: vbK, fbKeele: fbK, ok: d.qts < 0.6,
             curva: curva(f => rispReflex(f, d.fs, d.vas, d.qts, vb, fb)) };
  }

  // Accordo che dà la F3 più bassa senza superare il rinforzo ammesso dal suono scelto
  const PICCO = { morbido: 0, bilanciato: 0.5, profondo: 1, potente: 2 };
  function fbOttimale(d, vb, suono) {
    const lim = PICCO[suono] != null ? PICCO[suono] : 0.5;
    let best = null;
    for (let fb = d.fs * 0.6; fb <= d.fs * 2.5; fb += d.fs * 0.02) {
      const c = curva(f => rispReflex(f, d.fs, d.vas, d.qts, vb, fb));
      if (c.picco > lim + 0.05 || !c.f3) continue;
      if (!best || c.f3 < best.f3) best = { fb, f3: c.f3 };
    }
    return best ? best.fb : 0.42 * d.fs * d.qts ** -0.9;
  }

  // ---------- Condotto ----------
  function areaCondotto(d, fb, vmax) {
    // Area (cm²) che tiene la velocità di picco dell'aria sotto vmax con il cono a Xmax
    const sd = d.sd / 1e4, x = d.xmax / 1000;
    return (2 * Math.PI * fb * sd * x / vmax) * 1e4;
  }
  function lunghezzaCondotto(spCm2, fb, vbL, k = 0.732) {
    const sp = spCm2 / 1e4, dv = 2 * Math.sqrt(sp / Math.PI);
    const l = (C * C * sp) / (4 * Math.PI ** 2 * fb * fb * (vbL / 1000)) - k * dv;
    return l * 1000; // mm
  }
  function velocita(d, fb, spCm2) {
    return 2 * Math.PI * fb * (d.sd / 1e4) * (d.xmax / 1000) / (spCm2 / 1e4);
  }

  // ---------- Dimensioni ----------
  // Trova H,W,D interni (mm) di volume V (L) con proporzioni r e minimi per lato.
  function adatta(V, r, min, fisso, max) {
    max = max || {};
    const v = V * 1e6; // mm³
    const fix = Object.assign({}, fisso || {}), forzati = [];
    const nomi = ['H', 'W', 'D'];
    for (let giro = 0; giro < 6; giro++) {
      const liberi = nomi.filter(n => fix[n] == null);
      if (!liberi.length) break;
      const P = nomi.filter(n => fix[n] != null).reduce((p, n) => p * fix[n], 1);
      const pr = liberi.reduce((p, n) => p * r[nomi.indexOf(n)], 1);
      const k = Math.pow(v / (P * pr), 1 / liberi.length);
      const out = {};
      liberi.forEach(n => { out[n] = r[nomi.indexOf(n)] * k; });
      const viol = liberi.filter(n => out[n] < (min[n] || 0));
      const sopra = liberi.filter(n => max[n] > 0 && out[n] > max[n]);
      if (!viol.length && !sopra.length) { Object.assign(fix, out); break; }
      if (viol.length) viol.forEach(n => { fix[n] = min[n]; forzati.push(n); });
      else sopra.forEach(n => { fix[n] = Math.max(max[n], min[n] || 0); });
    }
    nomi.forEach(n => { if (fix[n] == null) fix[n] = min[n] || 100; });
    return { H: fix.H, W: fix.W, D: fix.D, forzati };
  }

  function vDriverStimato(d) {
    return Math.PI * (d.dout / 2000) ** 2 * (d.prof / 1000) * 0.25 * 1000; // L
  }

  // ---------- Più altoparlanti uguali nella stessa cassa ----------
  // n = quanti sono; conf: affiancati, contrapposti (uno per fianco), pushpull (metà col magnete fuori, in una nicchia),
  // isobarico (coppie una dietro l'altra con un tunnel chiuso in mezzo: Vas e resa dimezzate).
  // U = coni che spingono l'aria della cassa. Il gruppo diventa un altoparlante equivalente: Vas e Sd × U (Vas ÷ 2 se isobarico), Fs e Q uguali.
  const CONF_SUB = { affiancati: 'affiancati', contrapposti: 'contrapposti', pushpull: 'push-pull', isobarico: 'isobarici' };
  function collegamenti(z, n) {
    return n === 4 ? [{ k: 'par', nome: 'Parallelo', z: z / 4 }, { k: 'sp', nome: 'Serie-parallelo', z }, { k: 'ser', nome: 'Serie', z: z * 4 }]
      : n === 2 ? [{ k: 'par', nome: 'Parallelo', z: z / 2 }, { k: 'ser', nome: 'Serie', z: z * 2 }] : [{ k: 'uno', nome: 'Uno solo', z }];
  }
  function gruppo(d, sub, uso) {
    const n = sub ? +sub.n || 1 : 1; if (n < 2 || d.sg) return d;
    const conf = CONF_SUB[sub.conf] ? sub.conf : 'affiancati', iso = conf === 'isobarico', U = iso ? n / 2 : n, z1 = d.z || 8;
    const cl = collegamenti(z1, n), min = uso === 'auto' ? 2 : 4, c = cl.find(x => x.k === sub.coll) || cl.find(x => x.z >= min) || cl[cl.length - 1], kz = c.z / z1;
    return Object.assign({}, d, { vas: d.vas * U * (iso ? 0.5 : 1), sd: d.sd * U, z: c.z, re: d.re ? d.re * kz : d.re, le: d.le ? d.le * kz : d.le, watt: d.watt ? d.watt * n : d.watt,
      spl: d.spl ? d.spl + 10 * Math.log10(U) - (iso ? 3 : 0) : d.spl,
      sg: { n, conf, U, iso, inv: conf === 'pushpull' ? n / 2 : 0, dentro: iso ? U : conf === 'pushpull' ? n / 2 : n, uno: d, z1, coll: c.k, collNome: c.nome, z: c.z } });
  }
  const GAPS = 15;
  // griglia di m pezzi (w × h) in 'col' colonne: ingombro e centri, dal basso a sinistra
  function griglia(m, w, h, col) {
    const rig = Math.ceil(m / col), c = [];
    for (let i = 0; i < m; i++) { const a = i % col, b = Math.floor(i / col); c.push({ x: w / 2 + a * (w + GAPS), y: h / 2 + b * (h + GAPS), a, b }); }
    return { w: col * w + (col - 1) * GAPS, h: rig * h + (rig - 1) * GAPS, c };
  }
  // tunnel tra i due coni di una coppia isobarica: b = legno attraversato dal primo altoparlante
  function tunnelIso(d, t, b) {
    const W = Math.round(Math.max(d.dout - 2 * t + 10, d.cut + 20)), D = Math.round(Math.max(40, d.prof - b + 15));
    return { W, H: W, D, Wo: W + 2 * t, Ho: W + 2 * t, Do: D + t, vOut: (W + 2 * t) ** 2 * (D + t) / 1e6 };
  }

  // ---------- Progetto completo ----------
  // Misure esatte: prima di cambiare il suono si prova a recuperare il volume ottimale
  // con lo spessore del legno (entro un limite di peso) e con l'imbottitura.
  const SPESS_MDF = [12, 15, 16, 18, 19, 22, 25, 30];
  // sigle dei pannelli: A, B, C… (dopo la Z: AA, AB…); con più pezzi uguali A1, A2…
  function lettera(i) { let s = ''; i++; while (i > 0) { const r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; }
  function sigle(P) { P.forEach((pan, i) => { pan.sigla = lettera(i); pan.pezzi = pan.qta > 1 ? Array.from({ length: pan.qta }, (_, k) => pan.sigla + (k + 1)) : [pan.sigla]; }); return P; }
  function progetta(inp) {
    if (inp.sub && inp.sub.n > 1) inp = Object.assign({}, inp, { driver: gruppo(inp.driver, inp.sub, inp.xo && inp.xo.uso) });
    const p = progetta2(inp); sigle(p.pannelli); return p;
  }
  function progetta2(inp) {
    const p = progetta1(inp);
    if (p.bp || !inp.xo || !inp.xo.impila || !(inp.xo.modo === '2vie' || inp.xo.modo === '3vie')) return p;
    p.moduli = moduli(p, inp.xo);
    p.hTot = p.ext.H + p.moduli.reduce((a, md) => a + md.H, 0);
    p.moduli.forEach(md => {
      const tag = (nome, qta, a, b, extra) => p.pannelli.push(Object.assign({ nome: `Modulo ${md.nome}: ${nome}`, qta, a: Math.round(a), b: Math.round(b), sp: p.t, mod: md.k }, extra || {}));
      tag('cielo e fondo', 2, md.W, md.D, { id: 'm' + md.k + 'cf' });
      tag('fianchi', 2, md.Hi, md.D, { id: 'm' + md.k + 'fi' });
      tag('frontale (con foro)', 1, md.Wi, md.Hi, { id: 'm' + md.k + 'fr', foroMod: md.foro });
      tag('retro', 1, md.Wi, md.Hi, { id: 'm' + md.k + 're' });
      const c = md.cam;
      if (c) {
        tag('camera interna, retro', 1, c.W, c.H, { id: 'm' + md.k + 'cr' });
        tag('camera interna, fianchi', 2, c.D, c.H, { id: 'm' + md.k + 'cfi' });
        tag('camera interna, cielo e fondo', 2, c.W + 2 * p.t, c.D + p.t, { id: 'm' + md.k + 'ccf' });
      }
    });
    return p;
  }
  // Un modulo per il mid e uno per il tweeter, larghi e profondi come la cassa madre per impilarli.
  // Volume: quello della camera chiusa ideale. Se il modulo è più grande, dentro c'è la camera chiusa
  // incollata dietro al frontale (come nella cassa divisa) e il resto del modulo resta vuoto e sigillato.
  function moduli(p, xo) {
    const t = p.t, W = p.ext.W, D = p.ext.D, Wi = W - 2 * t, Di = D - 2 * t, out = [];
    const crea = (k, nome, drv, alti) => {
      const c = cameraMid(drv, t, alti), vb = c.vb;
      let Hi = Math.max(drv.dout + 30, drv.cut + 40, alti ? 70 : 100), cam = null;
      if (Wi * Hi * Di / 1e6 > vb * 1.2 && c.Do + 5 <= Di && c.Wo + 10 <= Wi) { cam = c; Hi = Math.max(Hi, c.Ho + 10); }
      else Hi = Math.max(Hi, Math.ceil(vb * 1e6 / (Wi * Di)));
      Hi = Math.round(Hi);
      return { k, nome, W, D, Wi, Hi, Di, H: Hi + 2 * t, cam, vb: +vb.toFixed(2), vReal: +(cam ? cam.vReal : Wi * Hi * Di / 1e6).toFixed(2),
        foro: { x: Wi / 2, y: Hi / 2, d: drv.cut, dout: drv.dout, prof: drv.prof } };
    };
    if (xo.modo === '3vie' && xo.mid) out.push(crea('mid', 'mid', { dout: xo.mid.dout, cut: xo.mid.cut, prof: xo.mid.prof, vas: xo.mid.vas, qts: xo.mid.qts, sd: xo.mid.sd }, false));
    out.push(crea('tw', 'tweeter', { dout: xo.twDout, cut: xo.twCut, prof: xo.twProf || 35, vas: xo.twVas, qts: xo.twQts, sd: xo.twSd }, true));
    return out;
  }
  function progetta1(inp) {
    if (inp.tipo === 'passabanda') return progettaPB(inp);
    if (inp.tipo === 'doppio') return progettaDR(inp);
    if (inp.tipo === 'labirinto') return progettaTL(inp);
    if (inp.tipo === 'dipolo') return progettaDP(inp);
    // più altoparlanti: se servono pannelli più grandi del volume ideale, si accorda la cassa sul volume che c'è davvero
    if (inp.driver.sg && !(inp.wFisso > 0 && inp.hFisso > 0 && inp.dFisso > 0) && !(inp.manuale && inp.manuale.vb)) {
      let p = progetta1b(inp), v0 = p.vNet;
      for (let k = 0; k < 4 && !p.stretto; k++) {
        const v = p.int.W * p.int.H * p.int.D / 1e6 - p.vDrv - p.vPort - p.vBrace - p.vImb; if (v <= p.vNet * 1.05) break;
        const fb = inp.manuale && inp.manuale.fb || (inp.tipo === 'reflex' ? fbOttimale(inp.driver, v, inp.suono) : null);
        p = progetta1b(Object.assign({}, inp, { manuale: { vb: v, fb } }));
      }
      if (p.vNet > v0 * 1.05) { p.inp = inp; p.vObiettivo = v0; p.avvisi.push(`Per far stare gli altoparlanti la cassa deve essere più grande dell'ideale: ${p.vNet.toFixed(0)} L invece di ${v0.toFixed(0)} L. L'ho accordata sul volume vero.`); }
      return p;
    }
    return progetta1b(inp);
  }
  function progetta1b(inp) {
    const fisse = inp.wFisso > 0 && inp.hFisso > 0 && inp.dFisso > 0;
    const p0 = progetta0(inp);
    if (!fisse || inp.adattaSp === false || p0.tl || p0.dp) return p0;
    const vObj = p0.vObiettivo, t0 = inp.t;
    const grezzo = q => q.camera ? q.vNet + q.camera.v : q.vNet; // volume utile senza camera morta
    const vol = q => grezzo(q) * (q.kImb || 1);
    let p = p0, motivo = null;
    if (vol(p0) < vObj * 0.97) {
      // cassa piccola: riempimento più denso (solo cassa chiusa, fino a +15 % di volume "acustico"), poi legno più sottile
      const chiusa = inp.tipo === 'chiusa' && (MATERIALI[inp.materiale] || MATERIALI.poliestere).gL > 0;
      const kPer = q => chiusa ? Math.min(1.15, vObj / Math.max(0.1, q.vNet)) : 1;
      const k0 = kPer(p0);
      let q = k0 > 1.005 ? progetta0(Object.assign({}, inp, { kImb: k0 })) : p0;
      const tMin = vObj < 25 ? 12 : vObj < 80 ? 15 : 18;
      if (vol(q) < vObj * 0.97) for (const t of SPESS_MDF.filter(x => x < t0 && x >= tMin).reverse()) {
        let r = progetta0(Object.assign({}, inp, { t }));
        if (r.vNet < q.vNet / (q.kImb || 1) * 1.01) continue; // il legno più sottile non dà volume: non serve
        const k = kPer(r); if (k > 1.005) r = progetta0(Object.assign({}, inp, { t, kImb: k }));
        q = r; if (vol(q) >= vObj * 0.97) break;
      }
      if (q !== p0 && vol(q) > vol(p0) * 1.01) { p = q; motivo = 'piccola'; }
    } else if (grezzo(p0) > vObj * 1.03) {
      // cassa grande: legno più spesso (più rigido) finché il peso non sale oltre il 50 %, poi la camera morta fa il resto
      const tMax = Math.min(Math.floor(t0 * 1.5), vObj < 25 ? 22 : vObj < 80 ? 25 : 30);
      const raw0 = inp.ottimizza ? progetta0(Object.assign({}, inp, { ottimizza: false })).vNet : p0.vNet;
      let q = null;
      for (const t of SPESS_MDF.filter(x => x > t0 && x <= tMax)) {
        q = progetta0(Object.assign({}, inp, { t, ottimizza: false }));
        if (q.vNet <= vObj * 1.03) break;
      }
      if (q && q.vNet < raw0 * 0.99) {
        p = q.vNet <= vObj * 1.03 || !inp.ottimizza ? q : progetta0(Object.assign({}, inp, { t: q.t }));
        motivo = 'grande';
      }
    }
    if (motivo) {
      p.adattato = { t0, t: p.t, kImb: p.kImb || 1, motivo };
      const pz = [];
      if (p.t !== t0) pz.push(`pannelli da ${p.t} mm invece di ${t0} mm`);
      if ((p.kImb || 1) > 1.005) pz.push(`riempimento più denso, che fa "sentire" all'altoparlante ${Math.round((p.kImb - 1) * 100)} % di volume in più`);
      if (pz.length) p.avvisi.unshift(`Per tenere il suono ottimale con le tue misure esatte ho usato ${pz.join(' e ')}.` + (motivo === 'grande' && p.camera ? ' Il volume che avanza ancora va nella camera morta.' : ''));
    }
    return p;
  }
  function progetta0(inp) {
    const d = inp.driver;
    const t = inp.t, tb = inp.doppio ? 2 * t : t;
    const AL = man => allineamento(d, inp.tipo, inp.suono, Object.assign({}, man, { rad: inp.radiatore }));
    let al = AL(inp.manuale);
    let vNet = al.vb;
    const vObiettivo = al.vb, f3Obiettivo = al.curva.f3, fbObiettivo = al.fb, al0 = al;
    let stretto = false;
    // Con tutte e tre le misure esterne fissate il volume nasce dalle misure
    const tutteFisse = inp.wFisso > 0 && inp.hFisso > 0 && inp.dFisso > 0;
    const sg = d.sg || null, contr = !!sg && sg.conf === 'contrapposti', tun = sg && sg.iso ? tunnelIso(d, t, tb) : null;
    const vDrv = (d.vd > 0 ? d.vd : vDriverStimato(d)) * (sg ? sg.dentro : 1);
    // push-pull: il frontale arretra, così il magnete dell'altoparlante girato resta dentro la sagoma della cassa
    const nic = sg && sg.inv ? Math.ceil(d.prof + 12) : 0;
    const reflex = inp.tipo === 'reflex';
    const avvisi = [];
    const e = ebp(d);

    if (inp.tipo === 'chiusa' && !al.ok)
      avvisi.push(`Qts ${d.qts} è già sopra il Qtc del suono scelto: la cassa chiusa verrebbe enorme. Prova un altro suono o il reflex.`);
    if (reflex && e < 50) avvisi.push(`EBP ${e.toFixed(0)}: questo driver preferisce la cassa chiusa.`);
    if (inp.tipo === 'chiusa' && e > 100 && d.qts < 0.45) avvisi.push(`EBP ${e.toFixed(0)}: questo driver rende meglio in reflex.`);

    // Condotto
    let port = null;
    if (reflex) {
      const vmax = inp.porta.vmax || 17;
      const spMin = areaCondotto(d, al.fb, vmax);
      port = { tipo: inp.porta.tipo, spMin, vmax };
    }

    const r0 = (PROPORZIONI[inp.prop] || PROPORZIONI.aurea).r;
    // verticale: il lato lungo del frontale è l'altezza; orizzontale: è la larghezza
    const orizz = inp.orient === 'orizzontale', posDrv = inp.posDrv || 'centro';
    const r = [orizz ? Math.min(r0[0], r0[1]) : Math.max(r0[0], r0[1]), orizz ? Math.max(r0[0], r0[1]) : Math.min(r0[0], r0[1]), r0[2]];
    // casse impilabili: mid e tweeter vanno nei loro moduli, la cassa madre tiene solo il woofer
    const imp = inp.xo && inp.xo.impila;
    const tw = !imp && inp.xo && (inp.xo.modo === '2vie' || inp.xo.modo === '3vie') ? inp.xo : null;
    const mid = !imp && inp.xo && inp.xo.modo === '3vie' && inp.xo.mid ? inp.xo.mid : null;
    const cm = mid ? cameraMid(mid, t) : null;
    // cassa divisa: anche il tweeter (o l'altoparlante che fa gli alti) ha la sua camera chiusa
    const ct = tw && inp.xo.camTw ? cameraMid({ dout: tw.twDout, cut: tw.twCut, prof: tw.twProf || 35, vas: tw.twVas, qts: tw.twQts, sd: tw.twSd }, t, true) : null;
    const camDo = Math.max(cm ? cm.Do : 0, ct ? ct.Do : 0), haCam = !!(cm || ct);
    const rad = inp.tipo === 'radiatore' ? al.rad : null;
    // altoparlanti in fila: dal basso in alto (verticale) o da sinistra a destra (orizzontale)
    const GAP = GAPS, filaO = orizz && !contr;
    const cel = tun ? Math.max(d.dout, tun.Wo) : d.dout;
    const gW = !sg ? null : contr ? griglia(sg.U / 2, 0, d.dout, 1) : griglia(sg.U, cel, cel, sg.U === 1 ? 1 : sg.U === 4 ? 2 : (rad ? !filaO : filaO) ? 2 : 1);
    const gP = sg && rad ? griglia(rad.n, rad.dout, rad.dout, filaO ? Math.max(1, rad.n / 2) : Math.min(2, rad.n)) : null;
    // spazio che gli altoparlanti occupano dietro al frontale (mm dalla faccia interna)
    const dietro = contr ? Math.max(d.cut + 20, d.dout + 10 - 2 * t) : tun ? tun.Do + d.prof : d.prof - tb;
    const fila = [gW ? { k: 'woofer', w: gW.w, h: gW.h } : { k: 'woofer', w: d.dout, h: d.dout }];
    if (gP) fila.push({ k: 'pr', w: gP.w, h: gP.h });
    else if (rad) for (let i = 0; i < rad.n; i++) fila.push({ k: 'pr' + i, w: rad.dout, h: rad.dout });
    if (mid) fila.push({ k: 'mid', w: Math.max(mid.dout, cm.Wo), h: Math.max(mid.dout, cm.Ho) });
    if (tw) fila.push({ k: 'tweeter', w: Math.max(tw.twDout, ct ? ct.Wo : 0), h: Math.max(tw.twDout, ct ? ct.Ho : 0) });
    const sommaW = fila.reduce((a, f) => a + f.w, 0) + GAP * (fila.length - 1), sommaH = fila.reduce((a, f) => a + f.h, 0) + GAP * (fila.length - 1);
    const maxH = Math.max(...fila.map(f => f.h));
    const wMinBase = Math.max(contr ? 2 * (d.prof - t) + 40 : d.cut + 40, contr ? 0 : sg ? Math.max(gW.w + 10 - (nic || tun ? 0 : 2 * t), gW.w - cel + d.cut + 40) : d.dout + 10 - 2 * t, gP ? gP.w + 10 - (nic ? 0 : 2 * t) : 0, tw ? tw.twDout + 20 : 0, cm ? cm.Wo + 10 : 0, ct ? ct.Wo + 10 : 0, rad ? Math.max(rad.dout + 10 - (nic ? 0 : 2 * t), rad.cut + 20) : 0, filaO && fila.length > 1 ? sommaW + 20 : 0);
    const dMin = Math.max(dietro + (contr ? 10 : 50), 120, haCam ? camDo + 60 : 0, rad ? rad.prof - tb + 50 : 0);

    const maxI = { W: inp.maxW > 0 ? inp.maxW - 2 * t : 0, H: inp.maxH > 0 ? inp.maxH - 2 * t : 0, D: inp.maxD > 0 ? inp.maxD - t - tb - nic : 0 };
    let dims = null, forzati = [], vPort = 0, vBrace = 0, slotH = 0, lPort = 0, brace = null, hBaffle = 0;
    let gross = vNet + vDrv, riv = null, vImb = 0, portaKo = false;
    // Dove sta il condotto: dritto, oppure piegato a L contro il retro quando è più lungo della cassa.
    // lh = tratto orizzontale misurato dalla faccia esterna del frontale, lv = tratto verticale che sale lungo il retro.
    const spazioPorta = (L, pr) => {
      const spL = riv ? riv.sp : 25;
      if (port.tipo === 'slot') {
        const h = pr.h, dritto = tb + dims.D - Math.max(h, 25);
        if (L <= dritto) return { ok: true, lh: L };
        const lh = tb + dims.D - h, lv = Math.max(30, L - lh - t);
        const lvMax = dims.H - h - t - Math.max(h + spL + 10, 70);
        const okMag = dims.D - h - t >= Math.max(dietro + (contr ? 0 : 10), haCam ? camDo + 5 : 0);
        return { ok: okMag && lv <= lvMax, lh, lv, piega: true, max: okMag && lvMax > 30 ? lh + t + lvMax : dritto };
      }
      const dOut = pr.dia + 6, gap = Math.max(t, spL) + 5, dritto = tb + dims.D - Math.max(spL + 10, dOut / 2 + 10, 30);
      if (L <= dritto) return { ok: true, lh: L };
      const lh = tb + dims.D - gap - dOut / 2, lv = Math.max(dOut, L - lh);
      const lvMax = dims.H - spL - pr.dia * 0.75 - (dOut / 2 + 20);
      const okMag = dims.D - gap - dOut >= Math.max(dietro, camDo) + 5;
      return { ok: okMag && lv <= lvMax, lh, lv, gap, piega: true, max: okMag && lvMax > dOut ? lh + lvMax : dritto };
    };
    // Se il condotto proprio non entra (o è più corto del frontale) si sposta l'accordo quanto basta perché ci stia
    const lungPorta = fb => port.tipo === 'slot' ? lunghezzaCondotto(port.sp, fb, vNet, 0.932) : lunghezzaCondotto(port.sp / port.n, fb, vNet / port.n);
    const fbPerLunghezza = L => {
      const nT = port.tipo === 'slot' ? 1 : port.n, a = port.sp / nT / 1e4, dv = 2 * Math.sqrt(a / Math.PI), k = port.tipo === 'slot' ? 0.932 : 0.732;
      return Math.sqrt(C * C * a / (4 * Math.PI ** 2 * (vNet / nT / 1000) * (L / 1000 + k * dv)));
    };
    const sistemaAccordo = () => {
      let g = spazioPorta(lPort, { h: slotH, dia: port.dia }), fbN = null, msg = '';
      if (!g.ok && g.max > tb + 25) { fbN = fbPerLunghezza(g.max - 2); msg = 'Il condotto non entrava nella cassa: ho alzato'; }
      else if (lPort < tb + 25) { fbN = fbPerLunghezza(tb + 25); msg = 'Il condotto veniva più corto del frontale: ho abbassato'; }
      if (fbN) {
        al = AL({ vb: vNet, fb: fbN });
        lPort = lungPorta(al.fb); g = spazioPorta(lPort, { h: slotH, dia: port.dia });
        // se ancora non entra, si accorda per la lunghezza massima che ci sta
        if (!g.ok && g.max > tb + 2) { al = AL({ vb: vNet, fb: fbPerLunghezza(g.max - 2) }); lPort = lungPorta(al.fb); g = spazioPorta(lPort, { h: slotH, dia: port.dia }); }
        avvisi.push(`${msg} l'accordo a ${al.fb.toFixed(0)} Hz perché ci stia (F3 ${Math.round(al.curva.f3)} Hz). Per tenere il suono scelto servono misure diverse.`);
      }
      port.l = lPort; port.geo = g; port.lOriz = g.lh; port.piega = g.piega ? { lh: g.lh, lv: g.lv, gap: g.gap || 0 } : null;
      port.v = velocita(d, al.fb, port.sp);
      return g;
    };
    for (let it = 0; it < 12; it++) {
      const portH = reflex && port.tipo === 'slot' ? slotH + t : 0;
      const baseTubi = reflex && port.tipo === 'tubo' && port.dOut ? port.dOut + 40 : 20;
      const hMin = portH + baseTubi + (filaO ? maxH : sommaH) + 20;
      const fisso = {};
      if (inp.wFisso > 0) fisso.W = inp.wFisso - 2 * t;
      if (inp.hFisso > 0) fisso.H = inp.hFisso - 2 * t;
      if (inp.dFisso > 0) fisso.D = inp.dFisso - t - tb - nic;
      // il condotto può allungare la cassa al massimo fino a una profondità pari all'altezza naturale
      // l'orientamento resta anche quando un altoparlante grande impone il minimo su un lato
      const mH = orizz ? hMin : Math.max(hMin, wMinBase * r[0] / r[1]), mW = orizz ? Math.max(wMinBase, hMin * r[1] / r[0]) : wMinBase;
      const nat = tutteFisse ? null : adatta(gross, r, { H: mH, W: mW, D: dMin }, fisso, maxI);
      let dMinP = reflex && lPort && nat ? Math.max(dMin, portaKo ? lPort - tb + 40 : Math.min(lPort - tb + 40, nat.H)) : dMin;
      if (haCam) dMinP = Math.max(dMinP, camDo + (riv ? riv.sp : 25) + 10);
      if (maxI.D > 0) dMinP = Math.min(dMinP, Math.max(dMin, maxI.D));
      // misure esatte: mai sotto il minimo fisico per gli altoparlanti, il condotto e la camera del mid
      dims = tutteFisse ? { H: Math.max(hMin, fisso.H), W: Math.max(wMinBase, fisso.W), D: Math.max(dMin, fisso.D) }
                        : adatta(gross, r, { H: mH, W: mW, D: dMinP }, fisso, maxI);
      if (!tutteFisse && (maxI.W || maxI.H || maxI.D) && dims.H * dims.W * dims.D / 1e6 < gross * 0.99) stretto = true;
      if (stretto) {
        // lo spazio è tutto usato: ogni lato con un limite va al massimo
        const f2 = Object.assign({}, fisso), mn = { H: mH, W: mW, D: dMin };
        ['W', 'H', 'D'].forEach(k => { if (maxI[k] > 0 && f2[k] == null) f2[k] = Math.max(maxI[k], mn[k]); });
        dims = adatta(gross, r, mn, f2);
      }
      forzati = dims.forzati || [];
      dims = { H: Math.round(dims.H), W: Math.round(dims.W), D: Math.round(dims.D) };

      if (reflex) {
        let n = Math.max(1, inp.porta.n || 1);
        // più altoparlanti muovono più aria: se il tubo più grande non basta se ne aggiungono altri
        if (sg && port.tipo === 'tubo') while (2 * Math.sqrt(port.spMin * 100 / n / Math.PI) > TUBI[TUBI.length - 1] * 1.1 && (n + 1) * (TUBI[TUBI.length - 1] + 16) < dims.W) n++;
        const calcola = (sp, giu) => {
          if (port.tipo === 'slot') {
            const h = Math.max(giu ? 6 : 15, Math.ceil(sp * 100 / dims.W));
            const area = h * dims.W / 100;
            return { h, sp: area, l: lunghezzaCondotto(area, al.fb, vNet, 0.732 + 0.2) };
          }
          const dReq = 2 * Math.sqrt(sp * 100 / n / Math.PI);
          const dia = giu ? ([...TUBI].reverse().find(x => x <= dReq) || TUBI[0]) : (TUBI.find(x => x >= dReq) || TUBI[TUBI.length - 1]);
          const area = n * Math.PI * (dia / 2) ** 2 / 100;
          return { dia, sp: area, l: lunghezzaCondotto(area / n, al.fb, vNet / n) };
        };
        let sp = port.spMin, pr = calcola(sp, false);
        port.ridotto = false;
        // condotto più corto del frontale (la correzione di bordo supera la lunghezza): si allarga finché ha una lunghezza vera
        const spCap = dims.W * dims.H / 100 / 4;
        for (let k = 0; k < 120 && pr.l < tb + 25 && sp < spCap; k++) {
          // con i tubi al diametro massimo si aggiunge un tubo (la correzione di bordo per tubo cala)
          if (port.tipo === 'tubo' && pr.dia >= TUBI[TUBI.length - 1] && (n + 1) * (pr.dia + 16) < dims.W) n++;
          else sp *= 1.08;
          pr = calcola(sp, false);
        }
        let limite = tutteFisse || inp.dFisso > 0 || !nat ? dims.D : Math.max(dims.D, nat.H);
        if (maxI.D > 0) limite = Math.min(limite, Math.max(dims.D, maxI.D));
        // si stringe il condotto solo se non entra né dritto né piegato a L (e la cassa non può allungarsi)
        for (let k = 0; k < 60 && pr.l - tb > limite - 35 && !spazioPorta(pr.l, pr).ok && sp > 0.5; k++) { sp *= 0.92; pr = calcola(sp, true); port.ridotto = true; }
        let geo = spazioPorta(pr.l, pr);
        portaKo = !geo.ok;
        // ultimi giri: la cassa è ormai decisa, il condotto deve starci per forza
        if (it >= 9) for (let k = 0; k < 80 && !geo.ok && sp > 0.3; k++) { sp *= 0.93; pr = calcola(sp, true); port.ridotto = true; geo = spazioPorta(pr.l, pr); }
        lPort = pr.l; port.sp = pr.sp; port.geo = geo;
        const inBox = Math.max(0, geo.lh - tb) + (geo.lv || 0);
        if (port.tipo === 'slot') {
          slotH = pr.h; port.alto = slotH; port.largo = dims.W;
          vPort = (slotH + t) * dims.W * inBox / 1e6;
        } else {
          port.n = n; port.dia = pr.dia; port.dOut = pr.dia + 6;
          vPort = n * Math.PI * (port.dOut / 2) ** 2 * inBox / 1e6;
        }
      }
      // Rinforzo a finestra dietro al magnete
      const zBrace = Math.max(dietro, rad ? rad.prof - tb : 0) + 15;
      hBaffle = dims.H - (reflex && port.tipo === 'slot' ? slotH + t : 0);
      // niente rinforzo se lo attraversano i tubi o se tocca il condotto piegato o l'imbottitura del retro
      const gP = reflex && port.geo, spR = riv ? riv.sp : 25;
      const bracePorta = gP && ((port.tipo === 'tubo' && gP.lh - tb > zBrace - 10) || (port.tipo === 'slot' && gP.piega && dims.D - slotH - t - spR - 5 < zBrace + t));
      if (inp.rinforzo && !contr && dims.D - zBrace - t > Math.max(30, spR + (tw ? 70 : 10)) && !bracePorta && !(haCam && camDo > zBrace - t - 5)) {
        const hb = hBaffle, f = Math.min(70, dims.W / 5, hb / 5);
        brace = { w: dims.W, h: hb, z: zBrace, f };
        vBrace = t * (dims.W * hb - (dims.W - 2 * f) * (hb - 2 * f)) / 1e6; brace.v = vBrace;
      } else { brace = null; vBrace = 0; }
      vBrace += (cm ? cm.vOut : 0) + (ct ? ct.vOut : 0) + (tun ? tun.vOut * sg.U : 0);
      const vN = Math.max(1, dims.H * dims.W * dims.D / 1e6 - vDrv - vPort - vBrace - vImb);
      if (tutteFisse && inp.ottimizza && vN > vObiettivo * 1.03) {
        // troppo volume: si tiene quello ottimale e il resto va in una camera morta
        vNet = vObiettivo; al = al0;
        if (reflex) port.spMin = areaCondotto(d, al.fb, port.vmax);
      } else if (tutteFisse || stretto) {
        vNet = it === 0 ? vN : (vNet + vN) / 2;
        const fbM = inp.manuale && inp.manuale.fb;
        const vA = vNet * (inp.kImb || 1);
        al = AL({ vb: vA, fb: fbM || (reflex ? fbOttimale(d, vA, inp.suono) : null) });
        if (reflex) port.spMin = areaCondotto(d, al.fb, port.vmax);
      }
      riv = rivestimento(dims, inp.materiale, inp.tipo, inp.suono);
      if (inp.kImb > 1) riv.gL = Math.min(24, riv.gL * (1 + (inp.kImb - 1) * 4));
      vImb = riv.vSolido + (inp.tipo === 'chiusa' && riv.gL ? vNet * 0.7 * riv.gL / 1380 : 0);
      gross = vNet + vDrv + vPort + vBrace + vImb;
    }
    const ext0 = { W: dims.W + 2 * t, H: dims.H + 2 * t, D: dims.D + t + tb + nic };
    const fuori = [['W', 'larghezza'], ['H', 'altezza'], ['D', 'profondità']].filter(([k]) => inp['max' + k] > 0 && ext0[k] > inp['max' + k] + 1);
    if (fuori.length) avvisi.push(`L'altoparlante non entra nello spazio: servono almeno ${fuori.map(([k, n]) => `${n} ${Math.ceil(ext0[k])} mm`).join(', ')}.`);
    if (stretto) avvisi.push(`Nello spazio indicato non ci stanno i ${vObiettivo.toFixed(0)} L del suono scelto: ci stanno ${vNet.toFixed(0)} L. Ho ri-accordato la cassa, la F3 passa da ${Math.round(f3Obiettivo)} a ${Math.round(al.curva.f3)} Hz. Per tenere il suono serve più spazio${inp.tipo === 'reflex' ? ', oppure scegli "Bassi potenti" che chiede meno volume' : ''}.`);
    if (tutteFisse) {
      const alz = [['W', 'larghezza'], ['H', 'altezza'], ['D', 'profondità']].filter(([k]) => ext0[k] > inp[k.toLowerCase() + 'Fisso'] + 1);
      if (alz.length) avvisi.push(`Le misure scelte sono troppo piccole per costruire la cassa con questi altoparlanti: ho portato ${alz.map(([k, n]) => `${n === 'altezza' ? "l'" : 'la '}${n} a ${Math.round(ext0[k])} mm`).join(', ')}, il minimo indispensabile.`);
      if (!contr && dims.W < d.cut + 20) avvisi.push(`Larghezza interna ${dims.W} mm: il foro dell'altoparlante (Ø ${d.cut}) non ci sta. Allarga la cassa.`);
      if (!contr && dims.W + 2 * t < d.dout) avvisi.push(`Il bordo dell'altoparlante (Ø ${d.dout}) è più largo del frontale (${dims.W + 2 * t} mm).`);
      if (dims.D < dietro + (contr ? 0 : 20)) avvisi.push(`Profondità interna ${dims.D} mm: il magnete tocca il retro (servono almeno ${Math.ceil(dietro + 20)} mm interni).`);
      if (vNet <= 1.5 && !inp.ottimizza) avvisi.push('Con queste misure non resta volume utile: aumentale.');
    }
    const vReale = dims.H * dims.W * dims.D / 1e6;

    if (reflex) {
      sistemaAccordo();
      // il condotto definitivo non deve attraversare il rinforzo
      const gF = port.geo, spF = riv ? riv.sp : 25;
      if (brace && ((port.tipo === 'tubo' && gF.lh - tb > brace.z - 10) || (port.tipo === 'slot' && gF.piega && dims.D - slotH - t - spF - 5 < brace.z + t))) { vBrace -= brace.v; brace = null; }
      port.fPipe = C / (2 * (lPort / 1000)) ;
      if (lPort < tb + 10) avvisi.push('Il condotto risulta più corto dello spessore del pannello: riduci l\'area del condotto o abbassa la frequenza di accordo.');
      if (port.ridotto && port.v > 17) avvisi.push(`Condotto ristretto per farlo stare nella cassa: l'aria arriva a ${port.v.toFixed(0)} m/s a pieno volume. Va bene ad ascolto normale; per alzare molto il volume usa una cassa più profonda o la cassa chiusa.`);
      else if (port.v > 20) avvisi.push(`Velocità nel condotto ${port.v.toFixed(0)} m/s: rischio di soffi.`);
      if (port.fPipe < 300) avvisi.push(`Risonanza del condotto a ${port.fPipe.toFixed(0)} Hz: imbottisci il lato opposto al condotto.`);
    }

    const ext = { W: dims.W + 2 * t, H: dims.H + 2 * t, D: dims.D + t + tb + nic };
    if (rad) {
      if (d.dout < 100) avvisi.push(`Per un altoparlante così piccolo non esistono radiatori passivi della misura giusta: il più piccolo calcolato è da ${rad.pol}". Meglio la cassa chiusa o il reflex.`);
      if (d.qts > 0.45) avvisi.push(`Qts ${d.qts}: con il radiatore passivo servono woofer da reflex (Qts 0,4 o meno), altrimenti i bassi diventano gonfi.`);
      if (rad.vasStimata) avvisi.push(`Vas del radiatore passivo stimata (${rad.vas.toFixed(0)} L). Quando scegli il modello scrivi la sua Vas: massa e accordo si ricalcolano.`);
    }
    if (!contr && d.dout > ext.W) avvisi.push('Il bordo esterno del driver è più largo del frontale.');

    // Posizione driver sul frontale (coordinate pannello: origine in basso a sinistra del frontale)
    const yBaffle0 = reflex && port.tipo === 'slot' ? slotH + t : 0;
    const tubiFr = reflex && port.tipo === 'tubo';
    const base = tubiFr ? port.dOut + 40 : 20;
    // gruppo degli altoparlanti in alto, al centro o in basso sul frontale
    const top = hBaffle - 15, alt = filaO ? maxH : sommaH;
    let y0 = posDrv === 'alto' ? top - alt : posDrv === 'basso' ? base : base + (top - base - alt) / 2;
    y0 = Math.max(base, y0);
    const posiz = {};
    if (filaO) {
      let x = (dims.W - sommaW) / 2;
      fila.forEach(f => { posiz[f.k] = { x: x + f.w / 2, y: y0 + maxH / 2 }; x += f.w + GAP; });
    } else {
      let y = y0;
      fila.forEach(f => { posiz[f.k] = { x: dims.W / 2, y: y + f.h / 2 }; y += f.h + GAP; });
    }
    if (gP) { const b = posiz.pr; gP.c.forEach((c, i) => { posiz['pr' + i] = { x: b.x - gP.w / 2 + c.x, y: b.y - gP.h / 2 + c.y }; }); }
    const cyW = posiz.woofer.y, cyT = tw ? posiz.tweeter.y : null, cyM = mid ? posiz.mid.y : null;
    if (y0 + alt > hBaffle + 2)
      avvisi.push('Gli altoparlanti non entrano bene sul frontale: aumenta l\'altezza o sposta il condotto sul retro.');
    const fori = { woofer: { x: posiz.woofer.x, y: cyW, d: d.cut, viti: d.nViti, dViti: d.dViti, cViti: d.cViti, dout: d.dout } };
    fori.woofers = [fori.woofer];
    if (sg) {
      const b = posiz.woofer, base1 = fori.woofer;
      fori.woofers = gW.c.flatMap(c => { const q = Object.assign({}, base1, { x: b.x - gW.w / 2 + c.x, y: b.y - gW.h / 2 + c.y });
        return contr ? [-1, 1].map(lato => Object.assign({}, q, { x: dims.W / 2, lato })) : [Object.assign(q, { inv: sg.inv > 0 && (c.a + c.b) % 2 === 1, tun: !!tun })]; });
      fori.woofer = fori.woofers[0];
    }
    if (tw) fori.tweeter = { x: posiz.tweeter.x, y: cyT, d: tw.twCut, dout: tw.twDout, prof: tw.twProf || 35, cam: ct };
    if (mid) fori.mid = { x: posiz.mid.x, y: cyM, d: mid.cut, dout: mid.dout, prof: mid.prof, cam: cm };
    if (rad) fori.pr = Array.from({ length: rad.n }, (_, i) => ({ x: posiz['pr' + i].x, y: posiz['pr' + i].y, d: rad.cut, dout: rad.dout, prof: rad.prof }));
    if (tubiFr) {
      const n = port.n, passo = dims.W / n;
      fori.tubi = Array.from({ length: n }, (_, i) => ({ x: passo * (i + 0.5), y: port.dOut / 2 + 20, d: port.dOut }));
    }

    // Camera morta: un pannello divisorio chiude il volume in più, così il suono resta quello ottimale
    let camera = null;
    // il rinforzo a finestra e i divisori in alto o di lato si incrocerebbero: in quel caso il rinforzo si toglie
    const togliBrace = () => { vBrace -= brace.v; brace = null; };
    if (tutteFisse && inp.ottimizza) for (let pass = 0; pass < 2; pass++) {
      camera = null;
      const extra = dims.H * dims.W * dims.D / 1e6 - vDrv - vPort - vBrace - vImb - vNet;
      if (extra > vNet * 0.03) {
        const pg = reflex && port.piega;
        const serve = pg ? dims.D : Math.max(dietro + 25, reflex ? Math.min(Math.max(0, lPort - tb), dims.D) + 30 : 0, brace ? brace.z + t + 10 : 0, haCam ? camDo + 10 : 0);
        const xRetro = Math.max(t + 5, extra * 1e6 / (dims.W * dims.H));
        const alti = [Math.max(...fori.woofers.map(w => w.y)) + cel / 2, fori.tweeter ? fori.tweeter.y + Math.max(fori.tweeter.dout / 2, ct ? ct.Ho / 2 + t : 0) : 0, fori.mid ? fori.mid.y + cm.Ho / 2 + t : 0, ...(fori.pr || []).map(q => q.y + q.dout / 2)].map(y => y + yBaffle0);
        let liberoSopra = dims.H - Math.max(...alti) - 15;
        // con il condotto piegato la bocca in alto deve restare libera
        if (pg) liberoSopra = Math.min(liberoSopra, port.tipo === 'slot' ? dims.H - (slotH + t + pg.lv) - slotH - 15 : dims.H - (port.dOut / 2 + 20 + pg.lv) - port.dia - 15);
        const yCielo = Math.max(t + 5, extra * 1e6 / (dims.W * dims.D));
        const xMax = Math.max(0, dims.D - serve - t);
        if (xRetro <= xMax) camera = { retro: Math.round(xRetro), v: extra };
        else if (yCielo <= liberoSopra) { if (brace && pass === 0) { togliBrace(); continue; } camera = { cielo: Math.round(yCielo), v: extra }; }
        else {
          // dietro fin dove si può, il resto sopra gli altoparlanti
          const xr = xMax > t + 5 ? xMax : 0, toltoR = dims.W * dims.H * xr / 1e6;
          const yNec = (extra - toltoR) * 1e6 / (dims.W * (dims.D - xr));
          const yc = Math.min(yNec, Math.max(0, liberoSopra));
          const ycOk = yc > t + 5 ? yc : 0;
          let tolto = toltoR + dims.W * (dims.D - xr) * ycOk / 1e6;
          // ancora troppo: una parete laterale finta, lontana dal foro e dai tubi
          const Ha = dims.H - ycOk - (reflex && port.tipo === 'slot' ? slotH + t : 0), Da = dims.D - xr;
          let zMax = pg || contr ? 0 : Math.min(Math.min(...fori.woofers.map(w => w.x)) - (tun ? tun.Wo : d.cut) / 2, fori.tweeter ? fori.tweeter.x - fori.tweeter.dout / 2 : 1e9) - 15;
          if (fori.tubi) fori.tubi.forEach(tu => { zMax = Math.min(zMax, tu.x - tu.d / 2 - 10); });
          if (fori.pr) fori.pr.forEach(q => { zMax = Math.min(zMax, q.x - q.d / 2 - 15); });
          if (cm) zMax = Math.min(zMax, fori.mid.x - cm.Wo / 2 - 10);
          if (ct) zMax = Math.min(zMax, fori.tweeter.x - ct.Wo / 2 - 10);
          zMax -= t; // il divisorio ha il suo spessore: deve restare tutto fuori dai fori
          const zNec = (extra - tolto) * 1e6 / (Ha * Da);
          const zs = extra - tolto > vNet * 0.03 ? Math.min(zNec, zMax) : 0;
          const zsOk = zs > t + 5 ? zs : 0;
          tolto += Ha * Da * zsOk / 1e6;
          camera = { retro: xr ? Math.round(xr) : 0, cielo: ycOk ? Math.round(ycOk) : 0, fianco: zsOk ? Math.round(zsOk) : 0, v: tolto };
          if (!camera.retro && !camera.cielo && !camera.fianco) camera = null;
          if (brace && pass === 0 && camera && (camera.cielo || camera.fianco)) { togliBrace(); continue; }
          if (extra - tolto > vNet * 0.03) {
            vNet = vNet + (extra - tolto);
            al = AL({ vb: vNet, fb: (inp.manuale && inp.manuale.fb) || (reflex ? fbOttimale(d, vNet, inp.suono) : null) });
            if (reflex) {
              lPort = lungPorta(al.fb);
              sistemaAccordo();
            }
            avvisi.push(camera ? `La camera morta toglie solo ${camera.v.toFixed(1)} L: restano ${vNet.toFixed(1)} L invece di ${vObiettivo.toFixed(1)} L, F3 ${Math.round(al.curva.f3)} Hz.` : 'Non c\'è spazio per una camera morta: la cassa usa tutto il volume.');
          }
        }
      }
      break;
    }

    // il ripiano della camera morta non deve toccare la fessura piegata che risale lungo il retro
    if (camera && camera.cielo && reflex && port.tipo === 'slot' && port.piega) {
      const top = slotH + t + port.piega.lv + slotH + 5, libero = dims.H - top - t;
      if (camera.cielo > libero) {
        const tolto = (camera.cielo - Math.max(0, libero)) * dims.W * (dims.D - (camera.retro || 0)) / 1e6;
        camera.cielo = libero > t + 5 ? Math.round(libero) : 0; camera.v -= tolto;
        if (!camera.cielo && !camera.retro && !camera.fianco) camera = null;
        avvisi.push('La camera morta in alto è stata ridotta per lasciare libera la fessura piegata: il volume utile cresce un poco.');
      }
    }
    if (reflex) {
      const g = port.geo;
      if (g.piega && g.ok) avvisi.push(port.tipo === 'slot'
        ? `Il condotto (${lPort.toFixed(0)} mm) è più lungo della cassa: è piegato a L. La mensola corre sul fondo per ${Math.round(g.lh)} mm e un pannello verticale alto ${Math.round(g.lv)} mm, a ${slotH} mm dal retro, lo fa risalire lungo il retro.`
        : `I tubi (${lPort.toFixed(0)} mm) sono più lunghi della cassa: sono piegati a L con una curva a 90°. Tratto dritto ${Math.round(g.lh)} mm dalla faccia del frontale, poi ${Math.round(g.lv)} mm in verticale lungo il retro.`);
      if (!g.ok) avvisi.push(`Il condotto (${lPort.toFixed(0)} mm) non entra nella cassa nemmeno piegato a L: aumenta la profondità o l'altezza, o scegli un suono che chiede meno volume.`);
    }

    // Pannelli
    const P = [];
    const tag = (nome, qta, a, b, sp, extra) => P.push(Object.assign({ nome, qta, a: Math.round(a), b: Math.round(b), sp }, extra || {}));
    tag('Cielo e fondo', 2, ext.W, ext.D, t, { id: 'cf' });
    // contrapposti: i fori stanno sui fianchi, a metà della profondità libera
    if (contr) {
      const die = Math.max(reflex && port.piega ? (port.tipo === 'slot' ? slotH + t : port.dOut + (port.piega.gap || 0)) : 0, camera && camera.retro ? camera.retro + t : 0);
      fori.woofers.forEach(w => { w.z = Math.round(tb + (dims.D - die) / 2); });
    }
    tag(contr ? 'Fianchi (con fori)' : 'Fianchi', 2, dims.H, ext.D, t, { id: 'fi', foriLato: contr });
    if (contr && !rad && !tubiFr) { tag(inp.doppio ? 'Frontale esterno (pieno)' : 'Frontale (pieno)', 1, dims.W, hBaffle, t, { id: 'fr' }); if (inp.doppio) tag('Frontale interno (pieno)', 1, dims.W, hBaffle, t, { id: 'fr2' }); }
    else if (inp.doppio) {
      tag('Frontale esterno (con fori)', 1, dims.W, hBaffle, t, { id: 'fr', fori: true });
      tag('Frontale interno (doppio baffle)', 1, dims.W, hBaffle, t, { id: 'fr2', fori: true });
    } else tag('Frontale (con fori)', 1, dims.W, hBaffle, t, { id: 'fr', fori: true });
    tag('Retro', 1, dims.W, dims.H, t, { id: 're', terminale: true });
    if (reflex && port.tipo === 'slot') tag('Mensola condotto', 1, dims.W, port.lOriz, t, { id: 'ms' });
    if (reflex && port.tipo === 'slot' && port.piega) tag('Pannello verticale condotto', 1, dims.W, port.piega.lv, t, { id: 'mv' });
    if (brace) tag('Rinforzo a finestra', 1, brace.w, brace.h, t, { id: 'rf', finestra: brace.f });
    if (camera && camera.retro) tag('Divisorio camera morta (verticale)', 1, dims.W, dims.H - (camera.cielo || 0), t, { id: 'cm' });
    if (camera && camera.cielo) tag('Divisorio camera morta (orizzontale)', 1, dims.W, dims.D - (camera.retro || 0), t, { id: 'cm2' });
    if (cm) {
      tag('Camera mid: retro', 1, cm.W, cm.H, t, { id: 'mr' });
      tag('Camera mid: fianchi', 2, cm.D, cm.H, t, { id: 'mf' });
      tag('Camera mid: cielo e fondo', 2, cm.W + 2 * t, cm.D + t, t, { id: 'mc' });
    }
    if (ct) {
      tag('Camera tweeter: retro', 1, ct.W, ct.H, t, { id: 'tr' });
      tag('Camera tweeter: fianchi', 2, ct.D, ct.H, t, { id: 'tf' });
      tag('Camera tweeter: cielo e fondo', 2, ct.W + 2 * t, ct.D + t, t, { id: 'tc' });
    }
    if (tun) panTunnel(tag, tun, sg.U, t, d.cut);
    if (camera && camera.fianco) tag('Divisorio camera morta (laterale)', 1, dims.D - (camera.retro || 0), dims.H - (camera.cielo || 0) - (camera.cielo ? t : 0) - (reflex && port.tipo === 'slot' ? slotH + t : 0), t, { id: 'cm3' });

    // Attacchi sul retro: dentro il pannello, lontani dal condotto, dalla mensola e dalla camera morta
    let term = null;
    {
      const misura = k => k === 'vaschetta' ? (inp.terminale || 60) + 24 : k === 'speakon' ? 31 : 26;
      const slotB = reflex && port.tipo === 'slot';
      let yMin = slotB ? slotH + t + 5 : 5;
      if (slotB && port.piega) yMin = slotH + t + port.piega.lv + slotH + 5;
      let yMax = dims.H - 5;
      if (camera && camera.cielo && dims.H - camera.cielo - t - yMin > 40) yMax = dims.H - camera.cielo - t - 5;
      const prova = k => { const sz = misura(k); return sz <= dims.W - 10 && yMin + sz <= yMax ? sz : 0; };
      let at = inp.attacchi || 'vaschetta', sz = prova(at);
      if (!sz) {
        const alt = ['banana', 'speakon'].find(k => k !== at && prova(k));
        if (alt) { avvisi.push(`Sul retro non c'è posto per ${at === 'vaschetta' ? 'la vaschetta' : 'questi attacchi'}: uso ${alt === 'banana' ? 'due morsetti a banana' : 'una presa Speakon'}.`); at = alt; sz = prova(alt); }
        else { sz = misura(at); avvisi.push('Sul retro non c\'è spazio per gli attacchi: fai passare il cavo da un foro sigillato o montali sul fianco.'); }
      }
      const y = Math.max(yMin + sz / 2, Math.min(Math.min(dims.H * 0.25, 160), yMax - sz / 2));
      term = { at, y: Math.round(y), sz };
    }

    return {
      inp, d, al, ebp: e, term, vNet, vDrv, vPort, vBrace, gross, vReale, int: dims, ext, t, tb,
      port, brace, hBaffle, yBaffle0, slotH, fori, pannelli: P, avvisi, tutteFisse, forzati, stretto, riv, vImb, vObiettivo, f3Obiettivo, camera, mid, camMid: cm, camTw: ct, kImb: inp.kImb || 1, sg, tun, nic, dietro
    };
  }


  // ---------- Passa banda 4° ordine ----------
  // Camera posteriore chiusa (Vr) dietro all'altoparlante, camera anteriore (Vf) con condotto: suona solo il condotto.
  // Stesso circuito acustico equivalente del radiatore, risolto in numeri complessi (unità normalizzate sul driver).
  function rispPassaBanda(f, fs, vas, qts, vr, vf, fb, qp = 10) {
    const cx = (re, im) => ({ re, im: im || 0 });
    const sm = (a, b) => cx(a.re + b.re, a.im + b.im), ml = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
    const dv = (a, b) => { const q = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / q, (a.im * b.re - a.re * b.im) / q); };
    const s = cx(0, f / fs), Cr = vr / vas, Cf = vf / vas, wb = fb / fs, Map = 1 / (wb * wb * Cf);
    const Zd = sm(sm(cx(1 / qts), s), dv(cx(1), s));
    const Zr = dv(cx(1), ml(s, cx(Cr))), Zc = dv(cx(1), ml(s, cx(Cf))), Zp = sm(cx(wb * Map / qp), ml(s, cx(Map)));
    const Zfr = dv(ml(Zc, Zp), sm(Zc, Zp)), Ud = dv(cx(1), sm(sm(Zd, Zr), Zfr)), Up = dv(ml(Ud, Zc), sm(Zc, Zp)), o = ml(s, Up);
    return 20 * Math.log10(Math.hypot(o.re, o.im));
  }
  // F3 bassa e alta misurate dal livello massimo della banda, ondulazione nella banda
  function curvaBanda(fn) {
    const pts = [];
    for (let i = 0; i <= 300; i++) { const f = 10 * Math.pow(30, i / 300); pts.push([f, fn(f)]); }
    let picco = -99, fPicco = 0;
    pts.forEach(([f, db]) => { if (db > picco) { picco = db; fPicco = f; } });
    const iP = pts.findIndex(q => q[1] === picco);
    let iL = iP; while (iL > 0 && pts[iL - 1][1] > picco - 3) iL--;
    let iH = iP; while (iH < pts.length - 1 && pts[iH + 1][1] > picco - 3) iH++;
    let minB = 99; for (let i = iL; i <= iH; i++) minB = Math.min(minB, pts[i][1]);
    // l'ondulazione conta solo le valli tra due picchi
    let ond = 0;
    for (let i = iL + 1; i < iH; i++) if (pts[i][1] < pts[i - 1][1] && pts[i][1] <= pts[i + 1][1]) ond = Math.max(ond, picco - pts[i][1]);
    const fh = iH < pts.length - 1 ? pts[iH][0] : null, f3 = iL > 0 ? pts[iL][0] : null;
    const f6 = (pts.find(q => q[1] > picco - 6) || [null])[0], f10 = (pts.find(q => q[1] > picco - 10) || [null])[0];
    return { pts, f3, fh, f6, f10, picco, fPicco, ond };
  }
  // Qbc della camera chiusa e ondulazione ammessa per ogni suono; la banda deve arrivare almeno a fhMin
  const PB = { morbido: { qbc: 0.707, ond: 0.3, g: -2 }, bilanciato: { qbc: 0.8, ond: 0.6, g: -0.5 }, profondo: { qbc: 0.75, ond: 1, g: -2 }, potente: { qbc: 1.0, ond: 1.5, g: 2 } };
  function allineamentoPB(d, suono, man) {
    man = man || {};
    const k = PB[suono] || PB.bilanciato, fhMin = man.fhMin || 100;
    let vr = man.vr, vfFix = man.vf;
    if (!vr) vr = d.qts < k.qbc * 0.95 ? d.vas / ((k.qbc / d.qts) ** 2 - 1) : d.vas * 0.5;
    // tra le combinazioni con guadagno sufficiente, banda piatta e taglio alto oltre fhMin: la F3 più bassa
    const tutte = [];
    const prova = (vf, fb) => {
      const c = curvaBanda(f => rispPassaBanda(f, d.fs, d.vas, d.qts, vr, vf, fb));
      if (!c.f3 || c.ond > k.ond + 0.05 || (c.fh || 300) < fhMin) return;
      tutte.push({ vf, fb, c });
    };
    const fbs = []; for (let fb = d.fs * 0.7; fb <= Math.min(d.fs * 5, 160); fb *= 1.04) fbs.push(fb);
    if (man.fb && vfFix) prova(vfFix, man.fb);
    else if (vfFix) fbs.forEach(fb => prova(vfFix, fb));
    else for (let r = 0.25; r <= 4; r *= 1.1) fbs.forEach(fb => prova(vr * r, fb));
    let best = null;
    for (let gMin = k.g; !best && gMin > -12; gMin -= 1)
      tutte.forEach(x => { if (x.c.picco >= gMin && (!best || x.c.f3 < best.c.f3 - 0.3 || (Math.abs(x.c.f3 - best.c.f3) <= 0.3 && x.vf < best.vf))) best = x; });
    if (!best) { // nessuna combinazione rispetta i limiti: la più larga possibile
      const vf = vfFix || vr * 0.7, fb = man.fb || d.fs * 1.8;
      best = { vf, fb, c: curvaBanda(f => rispPassaBanda(f, d.fs, d.vas, d.qts, vr, vf, fb)), fuori: true };
    }
    const qbc = d.qts * Math.sqrt(1 + d.vas / vr);
    return { tipo: 'passabanda', vb: vr + best.vf, vr, vf: best.vf, fb: best.fb, qbc, fuoriLimiti: !!best.fuori, ok: true, curva: best.c };
  }

  // Doppio carico reflex (passa banda del 6° ordine): anche la camera del magnete è accordata, più in alto, da una fessura sua.
  // vf/fb = camera bassa (magnete), accordo basso; vr/fbr = camera alta (cono), accordo alto. Suonano i due condotti, uno contro l'altro.
  function rispDoppio(f, d, q) {
    const x = f / d.fs, ramo = (v, fb) => { const c = v / d.vas, w = fb / d.fs, M = 1 / (w * w * c), R = w * M / 10, a = 1 - x * x * M * c, b = x * c * R, n = a * a + b * b, hr = a / n, hi = -b / n; return [hr, hi, R * hr - x * M * hi, R * hi + x * M * hr]; };
    const A = ramo(q.vf, q.fb), B = ramo(q.vr, q.fbr), zr = 1 / d.qts + A[2] + B[2], zi = x - 1 / x + A[3] + B[3];
    return 20 * Math.log10(Math.max(1e-9, x * Math.hypot(A[0] - B[0], A[1] - B[1]) / Math.hypot(zr, zi)));
  }
  // pesi del suono: ond = ondulazione ammessa, g = guadagno minimo, k = quanto conta scendere
  const DR = { morbido: { ond: 0.8, g: -2, k: 3 }, bilanciato: { ond: 1.5, g: -1, k: 3 }, profondo: { ond: 1.5, g: -2, k: 4.5 }, potente: { ond: 2, g: 2, k: 2 } };
  const DRmem = new Map();
  function allineamentoDoppio(d, suono, man) {
    man = man || {}; const k = DR[suono] || DR.bilanciato, fhMin = man.fhMin || 90;
    const key = [suono, d.fs, d.qts, d.vas, fhMin, man.vr, man.vf, man.fb, man.fbr].join(); if (DRmem.has(key)) return Object.assign({}, DRmem.get(key));
    const F = Array.from({ length: 51 }, (_, i) => 10 * Math.pow(30, i / 50)); let best = null, bv = 1e9;
    const prova = (vf, vr, fb, fbr) => {
      const q = { vf: man.vf || vf, vr: man.vr || vr, fb: man.fb || fb, fbr: man.fbr || fbr }; if (q.fbr > 200 || q.fbr < q.fb * 1.15) return;
      const y = F.map(f => rispDoppio(f, d, q)); let iP = 0; y.forEach((v, i) => { if (v > y[iP]) iP = i; });
      let a = iP, b = iP, mx = -99, ond = 0; while (a > 0 && y[a - 1] > y[iP] - 3) a--; while (b < 50 && y[b + 1] > y[iP] - 3) b++;
      const fh = b < 50 ? F[b] : 300; if (a === 0) return; for (let i = a; i <= b; i++) { mx = Math.max(mx, y[i]); ond = Math.max(ond, mx - y[i]); }
      const f3 = F[a] * Math.pow(F[a - 1] / F[a], Math.min(1, (y[a] - y[iP] + 3) / Math.max(0.01, y[a] - y[a - 1])));
      const v = k.k * Math.log2(f3) + 0.6 * Math.log2((q.vr + q.vf) / d.vas) + Math.max(0, ond - k.ond) * 1.5 + Math.max(0, k.g - y[iP]) * 0.6 + Math.max(0, fhMin / fh - 1) * 40;
      if (v < bv) { bv = v; best = Object.assign({ fuori: fh < fhMin * 0.93 }, q); }
    };
    const V = man.vf ? [1] : [0.3, 0.5, 0.8, 1.3], K = man.vr ? [1] : [0.25, 0.5, 1];
    V.forEach(a => K.forEach(b => { for (let r = 0.6; r <= 1.9; r *= man.fb ? 9 : 1.16) for (let h = 1.4; h <= 4.4; h *= man.fbr ? 9 : 1.2) { const fb = man.fb || r * d.fs; prova(a * d.vas, a * b * d.vas, fb, h * fb); } }));
    if (best) for (let p = 0.12; p > 0.01; p /= 2) { const z = best, o = [1 - p, 1, 1 + p], u = [1]; (man.vf ? u : o).forEach(a => (man.vr ? u : o).forEach(b => (man.fb ? u : o).forEach(c => (man.fbr ? u : o).forEach(e => prova(z.vf * a, z.vr * b, z.fb * c, z.fbr * e))))); }
    if (!best) { const fb = man.fb || d.fs; best = { vf: man.vf || d.vas * 0.6, vr: man.vr || d.vas * 0.3, fb, fbr: man.fbr || fb * 2, fuori: true }; }
    const o = { tipo: 'doppio', vb: best.vr + best.vf, vr: best.vr, vf: best.vf, fb: best.fb, fbr: best.fbr, qbc: null, fuoriLimiti: best.fuori, ok: true, curva: curvaBanda(f => rispDoppio(f, d, best)) };
    if (DRmem.size > 400) DRmem.clear(); DRmem.set(key, o); return Object.assign({}, o);
  }

  // Costruzione (dal frontale al retro): sopra una mensola sul fondo la camera chiusa con il magnete, poi il divisorio
  // con l'altoparlante rivolto indietro, poi la camera accordata. Il condotto è la fessura sotto la mensola: entra dal
  // frontale, passa sotto la camera chiusa e il divisorio e sbuca nella camera dietro; se è più lungo risale lungo il retro.
  function progettaPB(inp) {
    const d = inp.driver, t = inp.t, tb = inp.doppio ? 2 * t : t, avvisi = [];
    const fcSub = (inp.xo && inp.xo.fcSub) || 80, fhMin = Math.max(90, 1.3 * fcSub);
    const sg = d.sg || null, tun = sg && sg.iso ? tunnelIso(d, t, t) : null, v1 = d.vd > 0 ? d.vd : vDriverStimato(d);
    // vDrv = quanto occupano nella camera chiusa; vInv = quelli girati, con il magnete nella camera accordata
    const vInv = sg ? v1 * sg.inv : 0, vDrv = sg ? v1 * (sg.n - sg.inv - (tun ? sg.U : 0)) + (tun ? tun.vOut * sg.U : 0) : v1;
    const fbMan = inp.manuale && inp.manuale.fb;
    let al = allineamentoPB(d, inp.suono, { fhMin, fb: fbMan });
    const vObiettivo = al.vb, f3Obiettivo = al.curva.f3;
    const r0 = (PROPORZIONI[inp.prop] || PROPORZIONI.aurea).r, orizz = inp.orient === 'orizzontale';
    const r = [orizz ? Math.min(r0[0], r0[1]) : Math.max(r0[0], r0[1]), orizz ? Math.max(r0[0], r0[1]) : Math.min(r0[0], r0[1]), r0[2]];
    const cel = tun ? Math.max(d.dout, tun.Wo) : d.dout, gW = griglia(sg ? sg.U : 1, cel, cel, sg && (sg.U === 4 || (sg.U === 2 && orizz)) ? 2 : 1);
    const drMin = Math.max((tun ? tun.Do + d.prof : d.prof - t) + 20, 50), dfInv = vInv ? d.prof + 15 : 0; let vfForz = null;
    const fisso = {}; if (inp.wFisso > 0) fisso.W = inp.wFisso - 2 * t; if (inp.hFisso > 0) fisso.H = inp.hFisso - 2 * t; if (inp.dFisso > 0) fisso.D = inp.dFisso - t - tb;
    const maxI = { W: inp.maxW > 0 ? inp.maxW - 2 * t : 0, H: inp.maxH > 0 ? inp.maxH - 2 * t : 0, D: inp.maxD > 0 ? inp.maxD - t - tb : 0 };
    const tutteFisse = fisso.W > 0 && fisso.H > 0 && fisso.D > 0;
    let vm = (inp.porta && inp.porta.vmax) || 17, W, H, D, Df, Dr, h = 30, L = 0, g = null, stretto = false, ridotto = false;
    const minW = sg ? gW.w + 10 : Math.max(d.dout + 10 - 2 * t, d.cut + 40);
    // fessura larga quanto la cassa: altezza dall'area, lunghezza dall'accordo con la camera anteriore
    const fessura = () => {
      let sp = areaCondotto(d, al.fb, vm);
      h = Math.max(15, Math.ceil(sp * 100 / W)); sp = h * W / 100;
      L = lunghezzaCondotto(sp, al.fb, al.vf, 0.932);
      // deve almeno arrivare oltre il divisorio: se è più corta si allarga
      const lMin = tb + Dr + t + h + 10;
      for (let k = 0; k < 80 && L < lMin; k++) { h += 2; sp = h * W / 100; L = lunghezzaCondotto(sp, al.fb, al.vf, 0.932); }
    };
    const spazio = () => {
      const dritto = tb + Dr + t + Df - Math.max(h, 25);
      if (L <= dritto) return { ok: true, lh: L };
      const lh = tb + Dr + t + Df - h, lv = Math.max(30, L - lh - t), lvMax = H - h - t - Math.max(h + 10, 40);
      return { ok: Df >= 2 * h + t + 15 && lv <= lvMax, lh, lv, piega: true };
    };
    const camere = () => {
      const hs = H - h - t; // sopra la mensola
      Dr = Math.max(drMin, (al.vr + vDrv) * 1e6 / (W * hs));
      // camera dietro: tutta l'altezza, meno la fessura che la attraversa (e risale se piegata)
      const base = (al.vf + vInv) * 1e6, lIn = Math.max(0, L - tb - Dr - t);
      Df = Math.max(2 * h + t + 15, 60, dfInv, (base + W * (h + t) * Math.min(lIn, 1e9)) / (W * H));
      const gg = spazio();
      if (gg.piega) Df = Math.max(2 * h + t + 15, 60, dfInv ? dfInv + h + t : 0, (base + W * (h + t) * (gg.lh - tb - Dr - t) + W * (h + t) * gg.lv) / (W * H));
    };
    const hsMin = gW.h + 20, alzaH = () => { if (H - h - t < hsMin) H = Math.round(hsMin + h + t); };
    for (let giro = 0, nG = sg ? 9 : 5; giro < nG; giro++) {
      const vStima = al.vr + vDrv + al.vf + 0.3 * (al.vr + al.vf);
      if (tutteFisse) { W = Math.max(fisso.W, minW); H = Math.max(fisso.H, hsMin + 60); D = fisso.D; }
      else {
        // camera chiusa sottile quanto basta per il magnete: la sua faccia ha le proporzioni scelte
        const ar = (al.vr + vDrv) * 1e6 / drMin, q = r[0] / r[1];
        W = fisso.W || Math.sqrt(ar / q); if (maxI.W) W = Math.min(W, maxI.W); W = Math.max(W, minW);
        let hs = fisso.H ? fisso.H - h - t : ar / W; if (maxI.H) hs = Math.min(hs, maxI.H - h - t); hs = Math.max(hs, hsMin);
        W = Math.round(W); H = Math.round(hs + h + t);
      }
      Dr = drMin; Df = 100;
      for (let k = 0; k < 4; k++) { fessura(); alzaH(); camere(); }
      if (tutteFisse) {
        // volumi dalle misure, nella stessa proporzione tra le camere; l'accordo si ricalcola
        const tot = (W * (H - h - t) * Math.max(drMin, 1) + W * H * Math.max(60, D - t - drMin)) / 1e6 - vDrv - vInv;
        const q = al.vr / (al.vr + al.vf);
        al = allineamentoPB(d, inp.suono, { fhMin, vr: Math.max(1, tot * q * 0.85), vf: Math.max(0.5, tot * (1 - q) * 0.85), fb: fbMan });
        for (let k = 0; k < 4; k++) { fessura(); alzaH(); camere(); }
      }
      g = spazio();
      for (let k = 0; k < 20 && !g.ok && vm < 26; k++) { vm += 1.5; ridotto = true; fessura(); alzaH(); camere(); g = spazio(); }
      if (!tutteFisse && maxI.D && Dr + t + Df > maxI.D + 1) stretto = true;
      // la camera chiusa più grande del richiesto (magnete profondo): si ricalcola la camera anteriore
      const vrReale = W * (H - h - t) * Dr / 1e6 - vDrv;
      // e, con un altoparlante girato, la camera accordata non può essere più bassa del suo magnete
      const vfR = sg ? (W * H * Df - W * (h + t) * (Math.max(0, g.lh - tb - Dr - t) + (g.lv || 0))) / 1e6 - vInv : 0;
      if (sg && vfR > al.vf * 1.05) vfForz = vfR;
      if ((vrReale > al.vr * 1.05 || (sg && vfR > al.vf * 1.05)) && giro < nG - 1) al = allineamentoPB(d, inp.suono, { fhMin, vr: Math.max(vrReale, al.vr), vf: vfForz, fb: fbMan });
      else if (giro >= 1) break;
    }
    Dr = Math.round(Dr); Df = Math.round(Df); D = Dr + t + Df; g = spazio();
    // la fessura deve stare nella cassa e arrivare oltre il divisorio: se no si sposta l'accordo sulla lunghezza possibile
    const riAccorda = Lnew => {
      const A = h * W / 1e6, dv = 2 * Math.sqrt(A / Math.PI);
      const fbN = Math.sqrt(C * C * A / (4 * Math.PI ** 2 * (al.vf / 1000) * (Lnew / 1000 + 0.932 * dv)));
      al = allineamentoPB(d, inp.suono, { fhMin, vr: al.vr, vf: al.vf, fb: fbN }); L = Lnew;
    };
    const lMinF = tb + Dr + t + h + 10;
    if (L < lMinF) { riAccorda(lMinF); g = spazio(); avvisi.push(`La fessura veniva troppo corta per arrivare alla camera accordata: ho abbassato l'accordo a ${al.fb.toFixed(0)} Hz.`); }
    if (!g.ok && g.piega) {
      const lvMax = Math.max(30, H - h - t - Math.max(h + 10, 40));
      riAccorda(g.lh + t + lvMax - 1); g = spazio();
      avvisi.push(`La fessura non entrava nella cassa: ho alzato l'accordo a ${al.fb.toFixed(0)} Hz perché ci stia (banda da ${Math.round(al.curva.f3)} Hz). Per tenere il suono scelto servono misure più grandi.`);
    }
    const port = { tipo: 'slot', n: 1, sp: h * W / 100, l: L, alto: h, largo: W, vmax: vm, lOriz: g.lh, piega: g.piega ? { lh: g.lh, lv: g.lv, gap: 0 } : null, geo: g };
    port.v = velocita(d, al.fb, port.sp); port.fPipe = C / (2 * L / 1000);
    if (g.piega && g.ok) avvisi.push(`La fessura (${Math.round(L)} mm) è più lunga della cassa: è piegata a L. La mensola corre sul fondo per ${Math.round(g.lh)} mm e un pannello verticale alto ${Math.round(g.lv)} mm, a ${h} mm dal retro, la fa risalire.`);
    if (ridotto && port.v > 17) avvisi.push(`Fessura ristretta per farla stare: l'aria arriva a ${port.v.toFixed(0)} m/s a pieno volume. In auto va bene, al massimo volume può soffiare.`);
    if (al.fuoriLimiti) avvisi.push('Con questo altoparlante il passa banda non riesce a dare una banda piatta fino al taglio scelto: prova il reflex o un altro suono.');
    if (d.qts > 0.6) avvisi.push(`Qts ${d.qts}: per il passa banda servono altoparlanti con Qts sotto 0,5 circa.`);
    if (stretto) avvisi.push(`Nello spazio indicato la cassa non ci sta con i volumi ottimali (${vObiettivo.toFixed(0)} L).`);
    const dims = { W: Math.round(W), H: Math.round(H), D: Math.round(D) };
    const ext = { W: dims.W + 2 * t, H: dims.H + 2 * t, D: dims.D + t + tb };
    if (d.dout > ext.W) avvisi.push('Il bordo esterno dell\'altoparlante è più largo della cassa.');
    const fuori = [['W', 'larghezza'], ['H', 'altezza'], ['D', 'profondità']].filter(([k]) => inp['max' + k] > 0 && ext[k] > inp['max' + k] + 1);
    if (fuori.length) avvisi.push(`La cassa non entra nello spazio: servono almeno ${fuori.map(([k, nn]) => `${nn} ${Math.ceil(ext[k])} mm`).join(', ')}.`);
    if (tutteFisse) {
      const alz = [['W', 'larghezza'], ['H', 'altezza'], ['D', 'profondità']].filter(([k]) => ext[k] > inp[k.toLowerCase() + 'Fisso'] + 1);
      if (alz.length) avvisi.push(`Le misure scelte sono troppo piccole per questo passa banda: ho portato ${alz.map(([k, nn]) => `la ${nn} a ${Math.round(ext[k])} mm`).join(', ')}.`);
    }
    const yB0 = h + t, hB = dims.H - yB0;
    // altoparlante al centro del divisorio (coordinate del divisorio: dal suo bordo basso, sopra la mensola)
    const fori = { woofers: gW.c.map(c => ({ x: dims.W / 2 - gW.w / 2 + c.x, y: hB / 2 - gW.h / 2 + c.y, d: d.cut, viti: d.nViti, dViti: d.dViti, cViti: d.cViti, dout: d.dout, inv: vInv > 0 && (c.a + c.b) % 2 === 1, tun: !!tun })) };
    fori.woofer = fori.woofers[0];
    const lIn = Math.max(0, g.lh - tb), vPort = (h + t) * dims.W * (lIn + (g.lv || 0)) / 1e6;
    const riv = rivestimento(dims, inp.materiale, 'passabanda', inp.suono);
    const P = [];
    const tag = (nome, qta, a, b, sp, extra) => P.push(Object.assign({ nome, qta, a: Math.round(a), b: Math.round(b), sp }, extra || {}));
    tag('Cielo e fondo', 2, ext.W, ext.D, t, { id: 'cf' });
    tag('Fianchi', 2, dims.H, ext.D, t, { id: 'fi' });
    if (inp.doppio) { tag('Frontale esterno (pieno)', 1, dims.W, hB, t, { id: 'fr' }); tag('Frontale interno (pieno)', 1, dims.W, hB, t, { id: 'fr2' }); }
    else tag('Frontale (pieno, sopra la fessura)', 1, dims.W, hB, t, { id: 'fr' });
    tag(sg ? 'Divisorio con gli altoparlanti' : 'Divisorio con l\'altoparlante', 1, dims.W, hB, t, { id: 'dv', fori: true });
    tag('Retro', 1, dims.W, dims.H, t, { id: 're', terminale: true });
    tag('Mensola condotto', 1, dims.W, g.lh, t, { id: 'ms' });
    if (g.piega) tag('Pannello verticale condotto', 1, dims.W, g.lv, t, { id: 'mv' });
    if (tun) panTunnel(tag, tun, sg.U, t, d.cut);
    const misura = k => k === 'vaschetta' ? (inp.terminale || 60) + 24 : k === 'speakon' ? 31 : 26;
    let yMin = g.piega ? h + t + g.lv + h + 5 : 5; const yMax = dims.H - 5;
    let at = inp.attacchi || 'vaschetta', sz = misura(at);
    if (yMin + sz > yMax || sz > dims.W - 10) { const alt = ['banana', 'speakon'].find(k => yMin + misura(k) <= yMax); if (alt) { avvisi.push('Sul retro non c\'è posto per la vaschetta: uso attacchi più piccoli.'); at = alt; sz = misura(alt); } }
    if (yMin + sz > yMax) { at = 'banana'; sz = misura(at); yMin = 5; avvisi.push('Sul retro la fessura piegata occupa quasi tutto: i morsetti a banana finiscono nel condotto. Usa morsetti passanti ben sigillati.'); }
    const term = { at, y: Math.round(Math.max(yMin + sz / 2, Math.min(Math.min(dims.H * 0.25, 160), yMax - sz / 2))), sz };
    const bp = { df: Df, dr: Dr, vf: al.vf, vr: dims.W * hB * Dr / 1e6 - vDrv, fhMin };
    return {
      inp, d, al, ebp: ebp(d), term, vNet: al.vr + al.vf, vDrv, vPort, vBrace: 0, gross: al.vr + al.vf + vDrv + vPort, vReale: dims.W * dims.H * dims.D / 1e6,
      int: dims, ext, t, tb, port, brace: null, hBaffle: hB, yBaffle0: yB0, slotH: h, fori, pannelli: P, avvisi, tutteFisse, forzati: [], stretto, riv, vImb: riv.vSolido,
      vObiettivo, f3Obiettivo, camera: null, mid: null, camMid: null, camTw: null, bp, sg, tun, nic: 0, dietro: drMin - 20, vInv
    };
  }

  // ---------- Doppio carico reflex ----------
  // Costruzione: un divisorio orizzontale porta l'altoparlante, cono in su. Sotto la camera grande con il magnete, accordata in basso
  // dalla fessura sul fondo (se serve piegata a L lungo il retro); sopra la camera piccola, accordata in alto dall'apertura sotto il cielo.
  // Tutte e due le bocche sono sul frontale.
  function progettaDR(inp) {
    const d = inp.driver, t = inp.t, tb = inp.doppio ? 2 * t : t, avvisi = [], K1 = 0.932;
    const fcSub = (inp.xo && inp.xo.fcSub) || 80, fhMin = Math.max(90, 1.15 * fcSub);
    const sg = d.sg || null, tun = sg && sg.iso ? tunnelIso(d, t, t) : null, v1 = d.vd > 0 ? d.vd : vDriverStimato(d);
    const vInv = sg ? v1 * sg.inv : 0, vDrv = sg ? v1 * (sg.n - sg.inv - (tun ? sg.U : 0)) + (tun ? tun.vOut * sg.U : 0) : v1;
    const fbMan = inp.manuale && inp.manuale.fb;
    const cel = tun ? Math.max(d.dout, tun.Wo) : d.dout, gW = griglia(sg ? sg.U : 1, cel, cel, sg && sg.U >= 2 ? 2 : 1);
    const sotto = (tun ? tun.Do + d.prof : d.prof - t) + 20, hHmin = vInv ? d.prof + 20 : Math.max(60, 25 + 2.5 * d.xmax);
    const minW = gW.w + 10, minD = gW.h + 10;
    const r0 = (PROPORZIONI[inp.prop] || PROPORZIONI.aurea).r, orizz = inp.orient === 'orizzontale';
    const r = [orizz ? Math.max(r0[0], r0[1]) : Math.min(r0[0], r0[1]), orizz ? Math.min(r0[0], r0[1]) : Math.max(r0[0], r0[1]), r0[2]];
    const fisso = { W: inp.wFisso > 0 ? inp.wFisso - 2 * t : 0, H: inp.hFisso > 0 ? inp.hFisso - 2 * t : 0, D: inp.dFisso > 0 ? inp.dFisso - t - tb : 0 };
    const maxI = { W: inp.maxW > 0 ? inp.maxW - 2 * t : 1e9, H: inp.maxH > 0 ? inp.maxH - 2 * t : 1e9, D: inp.maxD > 0 ? inp.maxD - t - tb : 1e9 };
    const tutteFisse = !!(fisso.W && fisso.H && fisso.D);
    const accordo = (sp, L, v) => { const A = sp / 1e4; return Math.sqrt(C * C * A / (4 * Math.PI ** 2 * (v / 1000) * (L / 1000 + K1 * 2 * Math.sqrt(A / Math.PI)))); };
    let al = allineamentoDoppio(d, inp.suono, { fhMin, fb: fbMan }), vm = (inp.porta && inp.porta.vmax) || 17, stretto = false, W, H, D, hL, hH, G;
    const tg = { vf: al.vf, vr: al.vr }, vObiettivo = al.vb, f3Obiettivo = al.curva.f3;
    // fessura bassa: larga quanto la cassa, dritta o piegata lungo il retro
    const bassa = v => {
      let h = Math.max(15, Math.ceil(areaCondotto(d, al.fb, vm) * 100 / W)), L = lunghezzaCondotto(h * W / 100, al.fb, v, K1);
      const lMin = tb + 40; for (let k = 0; k < 200 && L < lMin; k++) { h += 2; L = lunghezzaCondotto(h * W / 100, al.fb, v, K1); }
      L = Math.max(L, lMin); const dritto = tb + D - Math.max(h, 25);
      if (L <= dritto) return { h, L, lh: L, lv: 0, piega: false };
      return { h, L, lh: tb + D - h, lv: Math.max(30, L - (tb + D - h) - t), piega: true };
    };
    // apertura alta: basta lo spessore del frontale, con l'altezza che dà l'accordo; se così l'aria corre troppo serve una mensola
    const alta = v => {
      const hMin = Math.max(15, Math.ceil(areaCondotto(d, al.fbr, vm) * 100 / W)); let h = 15;
      while (h < 900 && lunghezzaCondotto(h * W / 100, al.fbr, v, K1) < tb) h += 1;
      if (h >= hMin) return { h, L: tb, mens: false };
      return { h: hMin, L: lunghezzaCondotto(hMin * W / 100, al.fbr, v, K1), mens: true };
    };
    const toglieB = b => W * (b.h + t) * (Math.max(0, b.lh - tb) + b.lv) / 1e6, toglieA = a => a.mens ? W * (a.h + t) * (a.L - tb) / 1e6 : 0;
    // l'altoparlante sta davanti al pannello verticale se questo arriva all'altezza del magnete
    const alza = b => b.piega && b.lv > hL - sotto - 15 ? b.h + t : 0;
    const strette = b => Math.max(minD + alza(b), b.piega ? 2 * b.h + t + 60 : 0);
    let best = null;
    for (let giro = 0; giro < 26; giro++) {
      // pianta dalle proporzioni; poi le altezze delle due camere dai volumi
      const Vt = (tg.vf + vDrv + tg.vr + vInv) * 1.12, s = Math.cbrt(Vt * 1e6 / (r[0] * r[1] * r[2]));
      const dMin = G ? strette(G.b) : minD;
      const lW = v => fisso.W ? Math.max(fisso.W, minW) : Math.round(Math.max(minW, Math.min(v, maxI.W))), lD = v => fisso.D ? Math.max(fisso.D, dMin) : Math.round(Math.max(dMin, Math.min(v, maxI.D)));
      W = lW(r[0] * s); D = lD(r[2] * s);
      const hMax = fisso.H || maxI.H, alt = Vt * 1e6 / (W * D);
      if (hMax < 1e8 && (alt > hMax || (fisso.H && alt < hMax))) { const k = Math.sqrt(alt / hMax); W = lW(W * k); D = lD(D * k); W = lW(Vt * 1e6 / (D * hMax)); D = lD(Vt * 1e6 / (W * hMax)); }
      // camera bassa sottile per il magnete: pianta più piccola, se si può
      const serve = (sotto + 25) * W * D / 1e6, haL = tg.vf + vDrv; if (!tutteFisse && serve > haL) { const k = Math.sqrt(haL / serve); W = lW(W * k); D = lD(D * k); }
      hL = sotto; hH = hHmin; let b, a;
      for (let k = 0; k < 6; k++) {
        b = bassa(G ? G.vL : tg.vf); a = alta(G ? G.vH : tg.vr);
        const giu = (b.h + t) * W * D / 1e6; // lo spazio dietro la mensola appartiene alla camera bassa
        hL = Math.max(sotto, (tg.vf + vDrv - giu + toglieB(b)) * 1e6 / (W * D), b.piega ? b.lv + Math.max(b.h + 10, 40) : 0);
        hH = Math.max(hHmin, (tg.vr + vInv + toglieA(a)) * 1e6 / (W * D), a.h + (a.mens ? t : 0) + 15);
      }
      H = Math.round(b.h + t + hL + t + hH);
      if (hMax < 1e8 && (H > hMax || fisso.H)) {
        // altezza decisa: le due camere si dividono quello che resta nella stessa proporzione
        const tot = Math.max(hMax - b.h - 2 * t, sotto + Math.max(hHmin, 60)); if (tot > hMax - b.h - 2 * t + 1) stretto = !tutteFisse;
        const q = hH / (hL + hH); hH = Math.max(hHmin, Math.min(tot - sotto, tot * q)); hL = tot - hH; H = Math.round(b.h + t + hL + t + hH);
      }
      hH = Math.round(hH); hL = H - hH - 2 * t - b.h;
      const vL = W * D * (hL + b.h + t) / 1e6 - toglieB(b) - vDrv, vH = W * D * hH / 1e6 - toglieA(a) - vInv;
      G = { b, a, vL, vH };
      const er = Math.max(Math.abs(vL / al.vf - 1), Math.abs(vH / al.vr - 1)) + (D < strette(b) - 1 ? 1 : 0) + (b.piega && b.lv > hL - Math.max(b.h + 10, 40) + 1 ? 1 : 0) + (a.mens && a.L > tb + D - Math.max(a.h, 25) ? 1 : 0) + (a.h + (a.mens ? t : 0) > hH - 10 ? 1 : 0);
      if (!best || er < best.er) best = { er, W, H, D, hL, hH, al, vm, G };
      if (er < 0.03 && D >= strette(b) - 1) break;
      if (giro > 2 && er >= 1) { if (!tutteFisse && tg.vf + tg.vr < vObiettivo * 1.45) { tg.vf *= 1.05; tg.vr *= 1.05; } else if (vm < 26) vm += 1.5; }
      if (vL > 0.5 && vH > 0.3) al =  allineamentoDoppio(d, inp.suono, { fhMin, vf: +vL.toFixed(1), vr: +vH.toFixed(1), fb: fbMan });
    }
    ({ W, H, D, hL, hH, al, vm, G } = best);
    // chiusura: accordi veri sulle misure vere, e se un condotto non ci sta si accorcia
    let { b, a } = G;
    const lvMax = Math.max(0, hL - Math.max(b.h + 10, 40)), fitD = D >= 2 * b.h + t + 60;
    if (b.piega && (b.lv > lvMax || !fitD || D < strette(b) - 1)) {
      const lvOk = !fitD ? 0 : D < minD + b.h + t ? Math.min(lvMax, hL - sotto - 16) : lvMax;
      if (lvOk >= 30) b = Object.assign({}, b, { lv: lvOk, L: b.lh + t + lvOk }); else { const l = tb + D - Math.max(b.h, 25); b = { h: b.h, L: l, lh: l, lv: 0, piega: false }; }
      avvisi.push('Il condotto basso non entrava tutto nella cassa: l\'ho accorciato e l\'accordo è salito. Per scendere di più servono misure più grandi.');
    }
    const suMax = hH - 10; if (a.h + (a.mens ? t : 0) > suMax) a = a.mens && suMax - t >= 15 ? Object.assign({}, a, { h: Math.floor(suMax - t) }) : { h: Math.max(15, Math.floor(suMax)), L: tb, mens: false };
    if (a.mens) a = Object.assign({}, a, { L: Math.min(a.L, tb + D - Math.max(a.h, 25)) });
    if (a.mens && a.L < tb + 15) a = { h: a.h, L: tb, mens: false };
    const vL = W * D * (hL + b.h + t) / 1e6 - toglieB(b) - vDrv, vH = Math.max(0.2, W * D * hH / 1e6 - toglieA(a) - vInv);
    const fuori0 = al.fuoriLimiti, sL = b.h * W / 100, sH = a.h * W / 100, f1 = accordo(sL, b.L, vL), f2 = accordo(sH, a.L, vH);
    al = { tipo: 'doppio', vb: vL + vH, vr: vH, vf: vL, fb: f1, fbr: f2, qbc: null, ok: true };
    al.curva = curvaBanda(f => rispDoppio(f, d, { vf: vL, vr: vH, fb: f1, fbr: f2 }));
    al.fuoriLimiti = !!fuori0 || (al.curva.fh || 300) < fhMin * 0.9 || al.curva.ond > 4 || !al.curva.f3;
    const h = b.h, yB0 = h + t, yD = yB0 + hL, hFr = H - yB0 - a.h - (a.mens ? t : 0), av = alza(b);
    const port = { tipo: 'slot', n: 1, sp: sL, l: b.L, alto: h, largo: W, vmax: vm, lOriz: b.lh, piega: b.piega ? { lh: b.lh, lv: b.lv, gap: 0 } : null, geo: null };
    port.v = velocita(d, f1, sL); port.fPipe = C / (2 * b.L / 1000);
    const port2 = { alto: a.h, largo: W, sp: sH, l: a.L, mens: a.mens, fb: f2, v: velocita(d, f2, sH) };
    if (b.piega) avvisi.push(`La fessura bassa (${Math.round(b.L)} mm) è più lunga della cassa: è piegata a L. La mensola corre sul fondo per ${Math.round(b.lh)} mm e un pannello verticale alto ${Math.round(b.lv)} mm, a ${h} mm dal retro, la fa risalire.`);
    if (Math.max(port.v, port2.v) > 18) avvisi.push(`Condotti stretti per farli stare: l'aria arriva a ${Math.max(port.v, port2.v).toFixed(0)} m/s a pieno volume e può soffiare.`);
    if (al.fuoriLimiti) avvisi.push('Con questo altoparlante e queste misure il doppio reflex non riesce a dare una banda regolare fino al taglio scelto: prova il reflex, un altro suono o misure diverse.');
    if (d.qts > 0.6) avvisi.push(`Qts ${d.qts}: per il doppio reflex servono altoparlanti con Qts sotto 0,5 circa.`);
    const dims = { W: Math.round(W), H, D: Math.round(D) }, ext = { W: dims.W + 2 * t, H: H + 2 * t, D: dims.D + t + tb };
    if (vL + vH > vObiettivo * 1.1 && !tutteFisse) avvisi.push(`Per far stare ${sg ? 'gli altoparlanti' : 'l\'altoparlante'} la cassa deve essere più grande dell'ideale: ${(vL + vH).toFixed(0)} L invece di ${vObiettivo.toFixed(0)} L. L'ho accordata sul volume vero.`);
    const NM = [['W', 'larghezza'], ['H', 'altezza'], ['D', 'profondità']];
    const fuoriM = NM.filter(([k]) => inp['max' + k] > 0 && ext[k] > inp['max' + k] + 1);
    if (fuoriM.length) { stretto = true; avvisi.push(`La cassa non entra nello spazio: servono almeno ${fuoriM.map(([k, nn]) => `${nn} ${Math.ceil(ext[k])} mm`).join(', ')}.`); }
    const alz = NM.filter(([k]) => fisso[k] && ext[k] > inp[k.toLowerCase() + 'Fisso'] + 1);
    if (alz.length) avvisi.push(`Le misure scelte sono troppo piccole per questo doppio reflex: ho portato ${alz.map(([k, nn]) => `la ${nn} a ${Math.round(ext[k])} mm`).join(', ')}.`);
    // fori sul divisorio: x da sinistra, y dal bordo dietro; z = distanza dalla faccia del frontale
    const y0 = av + (dims.D - av) / 2;
    const fori = { woofers: gW.c.map(c => { const y = y0 - gW.h / 2 + c.y; return { x: dims.W / 2 - gW.w / 2 + c.x, y, z: tb + dims.D - y, d: d.cut, viti: d.nViti, dViti: d.dViti, cViti: d.cViti, dout: d.dout, inv: vInv > 0 && (c.a + c.b) % 2 === 1, tun: !!tun, oriz: true }; }) };
    fori.woofer = fori.woofers[0];
    const riv = rivestimento({ W: dims.W, H: Math.max(hL, hH), D: dims.D }, inp.materiale, 'passabanda', inp.suono), P = [];
    const tag = (nome, qta, a, b, sp, extra) => P.push(Object.assign({ nome, qta, a: Math.round(a), b: Math.round(b), sp }, extra || {}));
    tag('Cielo e fondo', 2, ext.W, ext.D, t, { id: 'cf' });
    tag('Fianchi', 2, dims.H, ext.D, t, { id: 'fi' });
    if (inp.doppio) { tag('Frontale esterno (pieno, tra le due bocche)', 1, dims.W, hFr, t, { id: 'fr' }); tag('Frontale interno (pieno)', 1, dims.W, hFr, t, { id: 'fr2' }); }
    else tag('Frontale (pieno, tra le due bocche)', 1, dims.W, hFr, t, { id: 'fr' });
    tag(sg ? 'Divisorio orizzontale con gli altoparlanti' : 'Divisorio orizzontale con l\'altoparlante', 1, dims.W, dims.D, t, { id: 'dv', fori: true });
    tag('Retro', 1, dims.W, dims.H, t, { id: 're', terminale: true });
    tag('Mensola condotto basso', 1, dims.W, b.lh, t, { id: 'ms' });
    if (b.piega) tag('Pannello verticale condotto', 1, dims.W, b.lv, t, { id: 'mv' });
    if (a.mens) tag('Mensola condotto alto', 1, dims.W, a.L, t, { id: 'ma' });
    if (tun) panTunnel(tag, tun, sg.U, t, d.cut);
    // attacchi sul retro della camera bassa, sopra il condotto; se non c'è posto in quella alta
    const misura = k => k === 'vaschetta' ? (inp.terminale || 60) + 24 : k === 'speakon' ? 31 : 26;
    const zone = [[b.piega ? h + t + b.lv + h + 5 : h + t + 5, yD - 5], [yD + t + 5, H - 5]];
    let at = inp.attacchi || 'vaschetta', zn = null;
    for (const k of [at, 'speakon', 'banana']) { zn = zone.find(z => z[1] - z[0] >= misura(k)); if (zn) { if (k !== at) avvisi.push('Sul retro non c\'è posto per la vaschetta: uso attacchi più piccoli.'); at = k; break; } }
    if (!zn) { at = 'banana'; zn = zone[1]; }
    const sz = misura(at), term = { at, sz, y: Math.round(Math.max(zn[0] + sz / 2, Math.min(Math.min(H * 0.25, 160), zn[1] - sz / 2))) };
    const vPort = toglieB(b) + toglieA(a);
    return {
      inp, d, al, ebp: ebp(d), term, vNet: vL + vH, vDrv: vDrv + vInv, vPort, vBrace: 0, gross: vL + vH + vDrv + vInv + vPort, vReale: dims.W * dims.H * dims.D / 1e6,
      int: dims, ext, t, tb, port, port2, brace: null, hBaffle: hFr, yBaffle0: yB0, slotH: h, fori, pannelli: P, avvisi, tutteFisse, forzati: [], stretto, riv, vImb: riv.vSolido,
      vObiettivo, f3Obiettivo, camera: null, mid: null, camMid: null, camTw: null, bp: null, dr: { yD, hL, hH, av, fhMin }, sg, tun, nic: 0, dietro: 0, vInv
    };
  }

  // ---------- Labirinto (linea di trasmissione) e dipolo ----------
  const cq = (re, im) => ({ re, im: im || 0 }), qs = (a, b) => cq(a.re + b.re, a.im + b.im), qm = (a, b) => cq(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re), qk = (a, k) => cq(a.re * k, a.im * k);
  const qd = (a, b) => { const q = b.re * b.re + b.im * b.im; return cq((a.re * b.re + a.im * b.im) / q, (a.im * b.re - a.re * b.im) / q); };
  const qch = z => cq(Math.cosh(z.re) * Math.cos(z.im), Math.sinh(z.re) * Math.sin(z.im)), qsh = z => cq(Math.sinh(z.re) * Math.cos(z.im), Math.cosh(z.re) * Math.sin(z.im));
  // linea di area S (cm²) e lunghezza L (m), chiusa a un capo, altoparlante a pos·L dal capo chiuso (attenua le armoniche; M. J. King consiglia tra 1/5 e 1/3),
  // assorbente leggero: attenuazione di 0,4 neper (ipotesi: ovatta soffice) su tutta la linea alla frequenza di accordo, che cresce con la radice di f
  function reteLabirinto(d, q, f) {
    const s = cq(0, f / d.fs), Zc = cq(2 * Math.PI * d.fs * (d.vas / 1000) / (C * q.S / 1e4)), r = Math.sqrt(q.S / 1e4 / Math.PI), Le = q.L + 0.6 * r;
    const gm = cq(0.4 / Le * Math.sqrt(f / q.fL), 2 * Math.PI * f / C), a = q.L * q.pos, b = Le - a, th = z => qd(qsh(z), qch(z));
    const Z1 = qd(Zc, th(qk(gm, a))), Z2 = qm(Zc, th(qk(gm, b))), Zr = qd(qm(Z1, Z2), qs(Z1, Z2));
    const Zd = qs(qs(cq(1 / d.qts), s), qd(cq(1), s)), ud = qd(cq(1), qs(Zd, Zr)), up = qd(qm(ud, qd(Z1, qs(Z1, Z2))), qch(qk(gm, b)));
    return { s, ud, up, net: cq(ud.re - up.re, ud.im - up.im), c: qm(ud, Zr) };
  }
  // dipolo: l'onda dietro fa un percorso più lungo di q.D metri e arriva in opposizione
  function reteDipolo(d, q, f) {
    const s = cq(0, f / d.fs), ud = qd(cq(1), qs(qs(cq(1 / d.qts), s), qd(cq(1), s))), k = 2 * Math.PI * f * q.D / C;
    return { s, ud, up: cq(0), net: qm(ud, cq(1 - Math.cos(k), Math.sin(k))), c: cq(0) };
  }
  const livR = r => { const z = qm(r.net, r.s); return 20 * Math.log10(Math.max(1e-9, Math.hypot(z.re, z.im))); };
  const TLK = { morbido: { k: 2.6, p: 1.2 }, bilanciato: { k: 3, p: 2 }, profondo: { k: 4.2, p: 2 }, potente: { k: 2, p: 4 } };

  // Costruzione del labirinto: divisori paralleli al frontale piegano la linea su e giù. Il capo chiuso è in alto dietro al frontale,
  // la bocca è sul retro: in basso con 3 tratti, in alto con 2 o 4. Lunghezza dell'asse = tratti × (altezza interna + spessore).
  function progettaTL(inp) {
    const d = inp.driver, t = inp.t, tb = inp.doppio ? 2 * t : t, avvisi = [], sg = d.sg || null, tun = sg && sg.iso ? tunnelIso(d, t, tb) : null;
    const v1 = d.vd > 0 ? d.vd : vDriverStimato(d), nic = sg && sg.inv ? Math.ceil(d.prof + 12) : 0, vDrv = sg ? v1 * sg.dentro + (tun ? tun.vOut * sg.U : 0) : v1;
    const cel = tun ? Math.max(d.dout, tun.Wo) : d.dout, r0 = (PROPORZIONI[inp.prop] || PROPORZIONI.aurea).r, orizz = inp.orient === 'orizzontale', gW = griglia(sg ? sg.U : 1, cel, cel, sg && (sg.U === 4 || orizz) ? 2 : 1);
    const minW = Math.max(gW.w + 10 - (nic || tun ? 0 : 2 * t), gW.w - cel + d.cut + 40), sMin = (tun ? tun.Do + d.prof : d.prof - tb) + 25, K = TLK[inp.suono] || TLK.bilanciato;
    const F = { W: inp.wFisso > 0 ? inp.wFisso - 2 * t : 0, H: inp.hFisso > 0 ? inp.hFisso - 2 * t : 0, D: inp.dFisso > 0 ? inp.dFisso - t - tb - nic : 0 };
    const M = { W: inp.maxW > 0 ? inp.maxW - 2 * t : 1e9, H: inp.maxH > 0 ? inp.maxH - 2 * t : 1e9, D: inp.maxD > 0 ? inp.maxD - t - tb - nic : 1e9 };
    const tutteFisse = !!(F.W && F.H && F.D), gr = Array.from({ length: 26 }, (_, i) => 12 * Math.pow(20, i / 25)), rapp = Math.max(1.2, Math.max(r0[0], r0[1]) / r0[2]);
    let best = null, bv = 1e9; const visti = new Set();
    const prova = (n, W, s, H) => {
      W = Math.round(W); s = Math.round(s); H = Math.round(H); const key = [n, W, s, H].join(); if (visti.has(key)) return; visti.add(key);
      const D = n * s + (n - 1) * t, S = W * s / 100, L = n * (H + t) / 1000, r = Math.sqrt(S / 1e4 / Math.PI), fL = C / (4 * (L + 0.6 * r));
      const hMin = Math.max(gW.h + 20 - (nic || tun ? 0 : t), s * 1.3); let pen = 0;
      if (H < hMin) pen += 20 + (hMin - H) / 10; if (W < minW - 1) pen += 40; if (s < sMin - 1) pen += 40;
      ['W', 'H', 'D'].forEach(k => { const v = { W, H, D }[k]; if (v > M[k]) pen += 10 + 20 * Math.log2(v / M[k]); if (F[k]) pen += 60 * Math.abs(Math.log2(v / F[k])); });
      if (pen >= bv) return;
      const y = Math.max(gW.h / 2 + 5, Math.min(0.3 * L * 1000, H - gW.h / 2 - 5)), q = { S, L, fL, pos: y / 1000 / L };
      const c = gr.map(f => livR(reteLabirinto(d, q, f))); let i3 = c.findIndex(v => v > -3); if (i3 < 1) return;
      const f3 = gr[i3] * Math.pow(gr[i3 - 1] / gr[i3], Math.min(1, (c[i3] + 3) / Math.max(0.01, c[i3] - c[i3 - 1]))), pk = Math.max(...c), giu = c.reduce((a, v, i) => gr[i] > f3 * 1.1 && gr[i] < 150 ? Math.min(a, v) : a, 0);
      const v = pen + K.k * Math.log2(f3) + 0.5 * Math.log2(S * L / 10 / d.vas + 0.3) + Math.max(0, pk - K.p) + Math.max(0, -3 - giu) * 0.7 + 0.5 * Math.abs(Math.log2(H / D / rapp)) + 0.5 * Math.max(0, H - 1500) / 300;
      if (v < bv) { bv = v; best = { n, W, s, H, D, q, y, pen }; }
    };
    for (const n of [2, 3, 4]) for (const kw of F.W ? [1] : [1, 1.2, 1.45]) {
      const W = F.W ? Math.max(F.W, minW) : minW * kw;
      for (const k of F.D ? [1] : [0.6, 0.8, 1, 1.4, 2, 2.8]) {
        const s = F.D ? Math.max(sMin, (F.D - (n - 1) * t) / n) : Math.max(sMin, d.sd * k * 100 / W);
        if (F.H) prova(n, W, s, F.H); else for (let r = 0.7; r <= 2; r *= 1.1) { const S = W * s / 1e6; prova(n, W, s, (C / (4 * r * d.fs) - 0.6 * Math.sqrt(S / Math.PI)) * 1000 / n - t); }
        if (M.H < 1e9) prova(n, W, s, M.H); if (M.D < 1e9) prova(n, W, Math.max(sMin, (M.D - (n - 1) * t) / n), Math.min(M.H, 900));
      }
    }
    if (!best) { const n = 2, W = Math.round(minW), s = Math.round(sMin), H = Math.round(gW.h + 150), L = n * (H + t) / 1000, S = W * s / 100; best = { n, W, s, H, D: n * s + (n - 1) * t, y: gW.h / 2 + 5, q: { S, L, fL: C / (4 * (L + 0.6 * Math.sqrt(S / 1e4 / Math.PI))), pos: 0.3 }, pen: 50 }; }
    if (best.pen < 5 && !tutteFisse) { const z = best; [-0.06, -0.03, 0.03, 0.06].forEach(k => { if (!F.H) prova(z.n, z.W, z.s, z.H * (1 + k)); if (!F.D) prova(z.n, z.W, Math.max(sMin, z.s * (1 + 2 * k)), z.H); }); }
    const { n, W, s, H, D, q, y } = best, cv = curva(f => livR(reteLabirinto(d, q, f))), V = q.S * q.L / 10;
    const dims = { W, H, D }, ext = { W: W + 2 * t, H: H + 2 * t, D: D + t + tb + nic }, bassoOut = n % 2 === 1;
    const al = { tipo: 'labirinto', vb: V, fb: q.fL, ok: true, curva: cv }, NM = [['W', 'larghezza'], ['H', 'altezza'], ['D', 'profondità']];
    avvisi.push(`La linea è lunga ${q.L.toFixed(2).replace('.', ',')} m, piegata in ${n} tratti. La bocca è dietro, in ${bassoOut ? 'basso' : 'alto'}: lascia almeno 15 cm dal muro.`);
    if (cv.picco > 4 || !cv.f3) avvisi.push('Con questo altoparlante il labirinto non dà una risposta regolare: prova un altro suono, oppure il reflex.');
    if (d.qts > 0 && d.qts < 0.3) avvisi.push(`Qts ${d.qts}: per il labirinto vanno meglio altoparlanti con Qts tra 0,3 e 0,5.`);
    let stretto = false; const fm = NM.filter(([k]) => inp['max' + k] > 0 && ext[k] > inp['max' + k] + 1);
    if (fm.length) { stretto = true; avvisi.push(`La cassa non entra nello spazio: servono almeno ${fm.map(([k, nn]) => `${nn} ${Math.ceil(ext[k])} mm`).join(', ')}.`); }
    const alz = NM.filter(([k]) => F[k] && Math.abs(ext[k] - inp[k.toLowerCase() + 'Fisso']) > n);
    if (alz.length) avvisi.push(`Con le misure scelte il labirinto non si può piegare: ho portato ${alz.map(([k, nn]) => `la ${nn} a ${Math.round(ext[k])} mm`).join(', ')}.`);
    const fori = { woofers: gW.c.map(c => ({ x: W / 2 - gW.w / 2 + c.x, y: H - y - gW.h / 2 + c.y, d: d.cut, viti: d.nViti, dViti: d.dViti, cViti: d.cViti, dout: d.dout, inv: nic > 0 && (c.a + c.b) % 2 === 1, tun: !!tun })) };
    fori.woofer = fori.woofers[0];
    const riv = rivestimento({ W, H, D: s }, inp.materiale, 'passabanda', inp.suono), P = [], tag = (nome, qta, a, b, sp, extra) => P.push(Object.assign({ nome, qta, a: Math.round(a), b: Math.round(b), sp }, extra || {}));
    tag('Cielo e fondo', 2, ext.W, ext.D, t, { id: 'cf' }); tag('Fianchi', 2, H, ext.D, t, { id: 'fi' });
    if (inp.doppio) { tag('Frontale esterno', 1, W, H, t, { id: 'fr', fori: true }); tag('Frontale interno', 1, W, H, t, { id: 'fr2', fori: true }); } else tag('Frontale', 1, W, H, t, { id: 'fr', fori: true });
    tag('Divisori del labirinto', n - 1, W, H - s, t, { id: 'pl' });
    tag('Retro (con la bocca aperta)', 1, W, H - s, t, { id: 're', terminale: true });
    if (tun) panTunnel(tag, tun, sg.U, t, d.cut);
    let at = inp.attacchi || 'vaschetta', sz = at === 'vaschetta' ? (inp.terminale || 60) + 24 : 31; const hR = H - s; if (sz + 10 > hR) { at = 'banana'; sz = 26; }
    const term = { at, sz, y: Math.round(Math.max(sz / 2 + 5, Math.min(Math.min(hR * 0.25, 160), hR - sz / 2 - 5))) };
    return { inp, d, al, ebp: ebp(d), term, vNet: V - vDrv, vDrv, vPort: 0, vBrace: 0, gross: V, vReale: W * H * D / 1e6, int: dims, ext, t, tb, port: null, brace: null, hBaffle: H, yBaffle0: 0, slotH: 0,
      fori, pannelli: P, avvisi, tutteFisse, forzati: [], stretto, riv, vImb: riv.vSolido, vObiettivo: V - vDrv, f3Obiettivo: cv.f3, camera: null, mid: null, camMid: null, camTw: null, bp: null,
      tl: Object.assign({ n, s, y, bassoOut }, q), retroY: bassoOut ? s : 0, sg, tun, nic, dietro: 0, vInv: 0 };
  }

  // Costruzione del dipolo: pannello frontale con due ali, cielo e fondo profondi uguali, dietro aperto; una traversa irrigidisce e porta i morsetti.
  function progettaDP(inp) {
    const d = inp.driver, t = inp.t, tb = inp.doppio ? 2 * t : t, avvisi = [], sg = d.sg || null, tun = sg && sg.iso ? tunnelIso(d, t, tb) : null, nic = sg && sg.inv ? Math.ceil(d.prof + 12) : 0;
    const cel = tun ? Math.max(d.dout, tun.Wo) : d.dout, orizz = inp.orient === 'orizzontale', gW = griglia(sg ? sg.U : 1, cel, cel, sg && (sg.U === 4 || orizz) ? 2 : 1), hT = 110;
    const dietro = (tun ? tun.Do + d.prof : d.prof - tb) + 30, min = { W: gW.w + 20, H: gW.h + 20, D: Math.max(120, dietro) };
    const fis = k => inp[k.toLowerCase() + 'Fisso'] > 0 ? inp[k.toLowerCase() + 'Fisso'] : 0, NM = [['W', 'larghezza', 2 * t], ['H', 'altezza', 2 * t], ['D', 'profondità', tb + nic]], dims = {};
    const id = { W: Math.max(450, gW.w - cel + d.dout * 1.5), D: 250 }; id.H = Math.max(id.W * (orizz ? 0.75 : 1.15), gW.h + 40 + hT);
    NM.forEach(([k, , e]) => { let v = fis(k) ? fis(k) - e : id[k]; if (!fis(k) && inp['max' + k] > 0) v = Math.min(v, inp['max' + k] - e); dims[k] = Math.round(Math.max(v, min[k])); });
    const { W, H, D } = dims, ext = { W: W + 2 * t, H: H + 2 * t, D: D + tb + nic }, q = { D: (Math.min(W, H) / 2 + D) / 1000 }, cv = curvaBanda(f => livR(reteDipolo(d, q, f)));
    const al = { tipo: 'dipolo', vb: 0, fb: 0, fc: d.fs, qtc: d.qts, ok: true, curva: cv }; let stretto = false;
    avvisi.push('Il dipolo va messo ad almeno 60-100 cm dal muro dietro: più è vicino, più i bassi si cancellano.');
    if (d.qts < 0.5) avvisi.push(`Qts ${d.qts}: per il dipolo servono altoparlanti con Qts alto, da 0,6 in su. Con questo i bassi calano presto e va corretto molto con l'equalizzatore.`);
    const fm = NM.filter(([k]) => inp['max' + k] > 0 && ext[k] > inp['max' + k] + 1); if (fm.length) { stretto = true; avvisi.push(`Il pannello non entra nello spazio: servono almeno ${fm.map(([k, nn]) => `${nn} ${Math.ceil(ext[k])} mm`).join(', ')}.`); }
    const alz = NM.filter(([k]) => fis(k) && ext[k] > fis(k) + 1); if (alz.length) avvisi.push(`Le misure scelte sono troppo piccole: ho portato ${alz.map(([k, nn]) => `la ${nn} a ${Math.round(ext[k])} mm`).join(', ')}.`);
    const yc = Math.max(gW.h / 2 + 10, Math.min(H - gW.h / 2 - 10, (H + hT) / 2));
    const fori = { woofers: gW.c.map(c => ({ x: W / 2 - gW.w / 2 + c.x, y: yc - gW.h / 2 + c.y, d: d.cut, viti: d.nViti, dViti: d.dViti, cViti: d.cViti, dout: d.dout, inv: nic > 0 && (c.a + c.b) % 2 === 1, tun: !!tun })) };
    fori.woofer = fori.woofers[0];
    const riv = Object.assign(rivestimento(dims, inp.materiale, 'passabanda', inp.suono), { pareti: [], area: 0, vSolido: 0 }), P = [], tag = (nome, qta, a, b, sp, extra) => P.push(Object.assign({ nome, qta, a: Math.round(a), b: Math.round(b), sp }, extra || {}));
    tag('Cielo e fondo', 2, ext.W, ext.D, t, { id: 'cf' }); tag('Ali laterali', 2, H, ext.D, t, { id: 'fi' });
    if (inp.doppio) { tag('Pannello frontale esterno', 1, W, H, t, { id: 'fr', fori: true }); tag('Pannello frontale interno', 1, W, H, t, { id: 'fr2', fori: true }); } else tag('Pannello frontale', 1, W, H, t, { id: 'fr', fori: true });
    tag('Traversa dietro, con i morsetti', 1, W, hT, t, { id: 're', terminale: true }); if (tun) panTunnel(tag, tun, sg.U, t, d.cut);
    let at = inp.attacchi || 'vaschetta', sz = at === 'vaschetta' ? (inp.terminale || 60) + 24 : 31; if (sz + 10 > hT) { at = 'speakon'; sz = 31; }
    return { inp, d, al, ebp: ebp(d), term: { at, sz, y: hT / 2 }, vNet: 0, vDrv: 0, vPort: 0, vBrace: 0, gross: 0, vReale: 0, int: dims, ext, t, tb, port: null, brace: null, hBaffle: H, yBaffle0: 0, slotH: 0,
      fori, pannelli: P, avvisi, tutteFisse: !!(fis('W') && fis('H') && fis('D')), forzati: [], stretto, riv, vImb: 0, vObiettivo: 0, f3Obiettivo: cv.f3, camera: null, mid: null, camMid: null, camTw: null, bp: null,
      dp: Object.assign({ hT }, q), retroY: 0, sg, tun, nic, dietro: 0, vInv: 0 };
  }

  function panTunnel(tag, tun, U, t, cut) {
    tag('Tunnel isobarico: parete con foro', U, tun.W, tun.H, t, { id: 'ur', foroMod: { x: tun.W / 2, y: tun.H / 2, d: cut } });
    tag('Tunnel isobarico: fianchi', 2 * U, tun.D, tun.H, t, { id: 'uf' });
    tag('Tunnel isobarico: cielo e fondo', 2 * U, tun.W + 2 * t, tun.D + t, t, { id: 'uc' });
  }
  // Camera chiusa per il midrange: volume per Qtc 0,707 (o stimato dal diametro), misure interne e ingombro
  function cameraMid(m, t, alti) {
    let vb;
    if (m.vas > 0 && m.qts > 0 && m.qts < 0.6) vb = m.vas / ((0.707 / m.qts) ** 2 - 1);
    else if (alti) vb = (m.sd || Math.PI * (m.cut / 25) ** 2 * 0.8) * 0.012; // tweeter: la camera lo isola dalle vibrazioni del woofer
    else vb = Math.max(0.5, (m.sd || Math.PI * (m.cut / 20) ** 2 * 0.8) * 0.03);
    vb = Math.min(Math.max(vb, alti ? 0.1 : 0.4), 12);
    const W = Math.round(Math.max(m.dout - 2 * t + 10, m.cut + 20)), H = W;
    let D = Math.round(vb * 1e6 / (W * H));
    D = Math.max(D, Math.round(m.prof + 20));
    const vReal = W * H * D / 1e6;
    return { vb: +vb.toFixed(2), vReal: +vReal.toFixed(2), W, H, D, Wo: W + 2 * t, Ho: H + 2 * t, Do: D + t, vOut: (W + 2 * t) * (H + 2 * t) * (D + t) / 1e6 };
  }

  // ---------- Imbottitura ----------
  function imbottitura(p) {
    const r = p.riv, m = r.m, cm = (r.sp / 10).toLocaleString('it-IT');
    const righe = r.pareti.map(([n, a, b]) => `${n.charAt(0).toUpperCase() + n.slice(1)}: ${Math.round(a)} × ${Math.round(b)} mm, ${(a * b / 1e6).toFixed(2).replace('.', ',')} m²`);
    const out = { mat: r.mat, nome: m.nome, colore: m.colore, sp: r.sp, m2: r.area, pareti: r.pareti, righe, grammi: 0 };
    const bocca = p.port ? Math.round(Math.max(50, (p.port.tipo === 'slot' ? p.slotH : p.port.dia) * 1.5)) : 0;
    if (p.tl) {
      out.grammi = m.gL ? Math.round(p.tl.S * p.tl.L / 10 * 2 / 3 * 8 / 10) * 10 : 0;
      out.sintesi = `${m.nome} da ${cm} cm sui fianchi di tutta la linea` + (out.grammi ? `, più ${out.grammi} g dello stesso materiale sciolto e soffice nei primi due terzi, dal capo chiuso in poi (circa 8 g per litro).` : '.');
      out.note = ['L\'ultimo terzo, verso la bocca, resta libero: lì l\'aria deve muoversi.', 'La quantità si regola a orecchio: più materiale dà un basso più asciutto e meno onde nella risposta, meno materiale dà più basso.'];
    } else if (p.dp) {
      out.sintesi = 'Nessuna imbottitura: il dipolo è aperto dietro.'; out.note = ['Le ali e il pannello non devono vibrare: se battendo con le nocche suonano, aggiungi un listello dietro.'];
    } else if (p.bp) {
      out.sintesi = `${m.nome} da ${cm} cm sulle pareti delle due camere, senza riempire il volume.`;
      out.note = [`Tieni libere le bocche interne dei tubi per almeno ${bocca} mm e lo spazio davanti al cono.`, 'Non riempire la camera con i tubi: smorzerebbe l\'accordo.'];
    } else if (p.inp.tipo === 'chiusa') {
      if (m.gL) {
        out.grammi = Math.round(p.vNet * 0.7 * r.gL / 10) * 10;
        out.sintesi = `${m.nome} da ${cm} cm su tutte le pareti tranne il frontale, più ${out.grammi} g dello stesso materiale sciolto nel volume.`;
      } else out.sintesi = `${m.nome} da ${cm} cm su tutte le pareti tranne il frontale. Questo materiale non si usa sciolto: niente riempimento.`;
      out.note = ['Lascia libero lo spazio dietro al magnete per circa 3 cm.', 'Il riempimento va messo soffice, senza pressarlo.'];
    } else {
      out.sintesi = `${m.nome} da ${cm} cm su retro, cielo e fianchi. Fondo e frontale restano liberi, il volume non va riempito.`;
      out.note = p.inp.tipo === 'radiatore'
        ? ['Lascia libero lo spazio dietro al radiatore passivo: il suo cono deve muoversi senza toccare l\'imbottitura.', 'Come nel reflex il riempimento smorza l\'accordo e toglie bassi: solo rivestimento.']
        : [`Tieni libera la bocca interna del condotto per almeno ${bocca} mm.`, 'In reflex il riempimento smorza l\'accordo e toglie bassi: solo rivestimento.'];
    }
    // cassa divisa: ogni camera ha la sua imbottitura
    [['mid', p.camMid], ['tweeter', p.camTw]].forEach(([n, c]) => {
      if (!c) return;
      out.note.push(m.gL ? `Camera del ${n} (${c.vReal.toFixed(2).replace('.', ',')} L): riempila di ${m.nome.toLowerCase()} senza pressarlo, circa ${Math.max(5, Math.round(c.vReal * r.gL / 5) * 5)} g, lasciando 2 cm liberi dietro al magnete.`
        : `Camera del ${n} (${c.vReal.toFixed(2).replace('.', ',')} L): riveti le pareti interne con ${m.nome.toLowerCase()} e aggiungi un po' di ovatta sciolta: in una camera così piccola serve a fermare il suono che torna sul cono.`);
    });
    if (!p.dp) out.note.push(`Spessore calcolato per assorbire le onde stazionarie dentro una cassa lunga ${Math.max(p.int.H, p.int.W, p.int.D)} mm. Il volume occupato dalle fibre (${p.vImb.toFixed(2).replace('.', ',')} L) è già aggiunto alla cassa: il suono non cambia.`);
    return out;
  }

  // ---------- Crossover ----------
  const xoFormule = {
    1: { lp: (Z, f) => [{ c: 'L1', tipo: 'L', v: Z / (2 * Math.PI * f) * 1e3 }],
         hp: (Z, f) => [{ c: 'C1', tipo: 'C', v: 1e6 / (2 * Math.PI * f * Z) }], inv: false, nome: '1° ordine (6 dB/ott)' },
    lr2: { lp: (Z, f) => [{ c: 'L1', tipo: 'L', v: Z / (Math.PI * f) * 1e3 }, { c: 'C2', tipo: 'C', v: 1e6 / (4 * Math.PI * f * Z) }],
           hp: (Z, f) => [{ c: 'C1', tipo: 'C', v: 1e6 / (4 * Math.PI * f * Z) }, { c: 'L2', tipo: 'L', v: Z / (Math.PI * f) * 1e3 }], inv: true, nome: '2° ordine Linkwitz-Riley (12 dB/ott)' },
    bw2: { lp: (Z, f) => [{ c: 'L1', tipo: 'L', v: 0.2251 * Z / f * 1e3 }, { c: 'C2', tipo: 'C', v: 0.1125 / (Z * f) * 1e6 }],
           hp: (Z, f) => [{ c: 'C1', tipo: 'C', v: 0.1125 / (Z * f) * 1e6 }, { c: 'L2', tipo: 'L', v: 0.2251 * Z / f * 1e3 }], inv: true, nome: '2° ordine Butterworth (12 dB/ott)' },
    bw3: { lp: (Z, f) => [{ c: 'L1', tipo: 'L', v: 0.2387 * Z / f * 1e3 }, { c: 'C2', tipo: 'C', v: 0.2122 / (Z * f) * 1e6 }, { c: 'L3', tipo: 'L', v: 0.0796 * Z / f * 1e3 }],
           hp: (Z, f) => [{ c: 'C1', tipo: 'C', v: 0.1061 / (Z * f) * 1e6 }, { c: 'L2', tipo: 'L', v: 0.1194 * Z / f * 1e3 }, { c: 'C3', tipo: 'C', v: 0.3183 / (Z * f) * 1e6 }], inv: false, nome: '3° ordine Butterworth (18 dB/ott)' }
  };
  const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
  function commerciale(v, tipo) {
    if (tipo === 'L') return Math.round(v * 20) / 20; // le bobine si avvolgono a misura: 0,05 mH
    const ex = Math.floor(Math.log10(v)), m = v / 10 ** ex;
    const b = E12.reduce((a, x) => Math.abs(x - m) < Math.abs(a - m) ? x : a, E12[0]);
    return +(b * 10 ** ex).toPrecision(2);
  }
  // un ramo del crossover che lascia passare da "da" ad "a" Hz (0 = senza quel filtro)
  function banda(Z, da, a, ord, pre) {
    const ser = l => l.map((c, i) => Object.assign(c, { serie: i % 2 === 0, com: commerciale(c.v, c.tipo) }));
    const hp = da > 0 ? ser(ord.hp(Z, da)) : [], lp = a > 0 ? ser(ord.lp(Z, a)) : [];
    lp.forEach(c => { c.c = c.c.replace(/\d+$/, n => String(+n + hp.length)); });
    const out = [...hp, ...lp];
    if (pre) out.forEach(c => { c.c = c.c.replace(/\d/, m => pre + m); });
    return out;
  }
  // frequenze scelte a mano per ogni altoparlante: [da, a], vuoto = quella del crossover
  const scelta = (b, i, def) => b && +b[i] > 0 ? +b[i] : def;
  function crossover(p, xo) {
    const d = p.d;
    if (xo.modo === 'sub') {
      const lp = xo.fcSub || 80;
      const sub = p.al.fb ? Math.round(p.al.fb * 0.8) : p.dp ? Math.round(Math.max(20, p.d.fs * 0.8)) : null;
      const out = { modo: 'sub', lp, sub, uso: xo.uso || 'auto', filtro: xo.filtro || 'attivo' };
      // in casa con un amplificatore normale: passa basso passivo 2° ordine Linkwitz-Riley dentro la cassa
      if (out.uso === 'casa' && out.filtro === 'passivo') {
        const Z = d.re ? d.re * 1.25 : d.z;
        out.ord = xoFormule.lr2;
        out.lpPass = xoFormule.lr2.lp(Z, lp).map((c, i) => Object.assign(c, { com: commerciale(c.v, c.tipo), serie: i % 2 === 0 }));
        if (d.re && d.le) out.zobel = { R: +(1.25 * d.re).toFixed(1), C: +(d.le / 1000 / (1.25 * d.re) ** 2 * 1e6).toFixed(1) };
        out.Z = Z;
      }
      return out;
    }
    // un altoparlante da solo: il suo filtro per affiancarlo agli altri dell'impianto
    if (xo.modo === 'solo') {
      const r = xo.ruolo, ord = xoFormule[xo.ordine] || xoFormule.lr2, Z = d.re ? d.re * 1.25 : d.z;
      const com = l => l.map((c, i) => Object.assign(c, { com: commerciale(c.v, c.tipo), serie: i % 2 === 0 }));
      const bs = xo.bSolo;
      if (r === 'full' || r === 'coax') {
        // di norma collegamento diretto; a scelta passa alto (per affiancarlo a un sub e alleggerire il cono),
        // compensazione del gradino di baffle e Zobel
        const out = { modo: 'solo', ruolo: r, full: true, Z };
        const re = d.re || d.z * 0.8;
        if (xo.fullHp && xo.fullHp !== 'no') {
          const o = xoFormule[xo.fullHp] || xoFormule.lr2;
          out.fcHp = Math.round(scelta(bs, 0, xo.fullFc > 0 ? xo.fullFc : Math.max(80, Math.round(1.3 * (d.fs || 80) / 10) * 10)));
          out.ordHp = o; out.hp = com(o.hp(Z, out.fcHp));
        } else if (scelta(bs, 0, 0)) { out.fcHp = scelta(bs, 0, 0); out.ordHp = ord; out.hp = com(ord.hp(Z, out.fcHp)); }
        // fine banda scelta a mano: passa basso anche sul full range
        if (scelta(bs, 1, 0)) {
          out.fcLp = scelta(bs, 1, 0); const lp = com(ord.lp(Z, out.fcLp)), n = (out.hp || []).length;
          lp.forEach(c => { c.c = c.c.replace(/\d+$/, k => String(+k + n)); });
          out.hp = [...(out.hp || []), ...lp]; out.ordHp = out.ordHp || ord;
        }
        out.bande = { [xo.viaSolo || 'bassi']: [out.fcHp || 0, out.fcLp || 0] };
        if (xo.bsc && p.ext) out.bsc = bsc(re, p.ext.W, Math.min(6, Math.max(1, +xo.bscDb || 4)));
        if (xo.zobelFull && d.re && d.le) out.zobel = { R: +(1.25 * d.re).toFixed(1), C: +(d.le / 1000 / (1.25 * d.re) ** 2 * 1e6).toFixed(1) };
        out.diretto = !out.hp && !out.bsc && !out.zobel;
        return out;
      }
      if (r === 'woofer') { const b = [scelta(bs, 0, 0), scelta(bs, 1, xo.fc)]; return { modo: 'solo', ruolo: r, ord, f: b[1], lp: banda(Z, b[0], b[1], ord), Z, bande: { bassi: b } }; }
      if (r === 'mid') {
        const b = [scelta(bs, 0, xo.fc1), scelta(bs, 1, xo.fc)];
        return { modo: 'solo', ruolo: r, ord, f1: b[0], f: b[1], mid: banda(Z, b[0], b[1], ord), Z, bande: { medi: b } };
      }
      const bt = [scelta(bs, 0, xo.fc), scelta(bs, 1, 0)];
      return { modo: 'solo', ruolo: 'tweeter', ord, f: bt[0], hp: banda(xo.twZ || Z, bt[0], bt[1], ord), Z: xo.twZ || Z, bande: { alti: bt } };
    }
    if (xo.modo !== '2vie' && xo.modo !== '3vie') return { modo: xo.modo };
    if (xo.modo === '3vie' && xo.mid) {
      const f1 = xo.fc1, f2 = xo.fc, ord = xoFormule[xo.ordine] || xoFormule.lr2;
      const Zw = d.re ? d.re * 1.25 : d.z, Zm = xo.mid.re ? xo.mid.re * 1.25 : xo.mid.z;
      const bW = [scelta(xo.bw, 0, 0), scelta(xo.bw, 1, f1)], bM = [scelta(xo.bm, 0, f1), scelta(xo.bm, 1, f2)], bT = [scelta(xo.bt, 0, f2), scelta(xo.bt, 1, 0)];
      const lp = banda(Zw, bW[0], bW[1], ord), mid = banda(Zm, bM[0], bM[1], ord, 'M'), hp = banda(xo.twZ, bT[0], bT[1], ord);
      const rif = d.spl || Math.min(xo.mid.spl || 99, xo.twSpl);
      const pad = (spl, Z) => { const att = Math.max(0, (spl || rif) - rif); if (att <= 0.4) return null; const k = 10 ** (-att / 20); return { att: +att.toFixed(1), R1: +(Z * (1 - k)).toFixed(2), R2: +(Z * k / (1 - k)).toFixed(2) }; };
      let zobel = null;
      if (d.re && d.le) zobel = { R: +(1.25 * d.re).toFixed(1), C: +(d.le / 1000 / (1.25 * d.re) ** 2 * 1e6).toFixed(1) };
      return { modo: '3vie', f: f2, f1, ord, lp, mid, hp, bande: { bassi: bW, medi: bM, alti: bT }, zobel, lpad: pad(xo.twSpl, xo.twZ), lpadMid: pad(xo.mid.spl, Zm), invertiTweeter: false, invertiMid: ord.inv, Zm };
    }
    const f = xo.fc, ord = xoFormule[xo.ordine] || xoFormule.lr2;
    const Zw = d.re ? d.re * 1.25 : d.z;
    const bW = [scelta(xo.bw, 0, 0), scelta(xo.bw, 1, f)], bT = [scelta(xo.bt, 0, f), scelta(xo.bt, 1, 0)];
    const lp = banda(Zw, bW[0], bW[1], ord), hp = banda(xo.twZ, bT[0], bT[1], ord);
    let zobel = null;
    if (d.re && d.le) zobel = { R: +(1.25 * d.re).toFixed(1), C: +(d.le / 1000 / (1.25 * d.re) ** 2 * 1e6).toFixed(1) };
    const att = Math.max(0, xo.twSpl - (d.spl || xo.twSpl));
    let lpad = null;
    if (att > 0.4) {
      const k = 10 ** (-att / 20), Z = xo.twZ;
      lpad = { att: +att.toFixed(1), R1: +(Z * (1 - k)).toFixed(2), R2: +(Z * k / (1 - k)).toFixed(2) };
    }
    return { modo: '2vie', f, ord, lp, hp, bande: { bassi: bW, alti: bT }, zobel, lpad, invertiTweeter: ord.inv };
  }

  // ---------- Nesting dei pannelli su lastre ----------
  function nesting(pannelli, SW, SH, kerf) {
    const pezzi = [];
    pannelli.forEach(p => { for (let i = 0; i < p.qta; i++) pezzi.push({ nome: p.nome, a: p.a, b: p.b, sigla: p.pezzi ? p.pezzi[i] : '' }); });
    pezzi.forEach(p => { const lo = Math.max(p.a, p.b), hi = Math.min(p.a, p.b); p.w = lo; p.h = hi; });
    pezzi.sort((x, y) => y.h - x.h || y.w - x.w);
    const lastre = [];
    const fuori = [];
    for (const p of pezzi) {
      let messo = false;
      for (const L of lastre) {
        for (const r of L.righe) {
          if (p.h <= r.h && r.x + p.w <= SW) { L.pos.push({ ...p, x: r.x, y: r.y }); r.x += p.w + kerf; messo = true; break; }
        }
        if (messo) break;
        if (L.yLib + p.h <= SH && p.w <= SW) {
          const r = { y: L.yLib, h: p.h, x: 0 };
          L.righe.push(r); L.yLib += p.h + kerf;
          L.pos.push({ ...p, x: 0, y: r.y }); r.x = p.w + kerf; messo = true; break;
        }
      }
      if (!messo) {
        if (p.w > SW || p.h > SH) { fuori.push(p); continue; }
        const L = { righe: [{ y: 0, h: p.h, x: p.w + kerf }], yLib: p.h + kerf, pos: [{ ...p, x: 0, y: 0 }] };
        lastre.push(L);
      }
    }
    const area = pezzi.reduce((s, p) => s + p.w * p.h, 0) / 1e6;
    return { lastre, fuori, area, resa: area / (lastre.length * SW * SH / 1e6 || 1) };
  }

  // ---------- DXF (R12, mm) ----------
  function dxf(p) {
    const o = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC',
      '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', '3'];
    [['TAGLIO', 7], ['FORI', 1], ['TESTO', 3]].forEach(([n, c]) => o.push('0', 'LAYER', '2', n, '70', '0', '62', String(c), '6', 'CONTINUOUS'));
    o.push('0', 'ENDTAB', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES');
    const f = n => (Math.round(n * 100) / 100).toString();
    const linea = (x1, y1, x2, y2, l) => o.push('0', 'LINE', '8', l, '10', f(x1), '20', f(y1), '30', '0', '11', f(x2), '21', f(y2), '31', '0');
    const rett = (x, y, w, h, l) => { linea(x, y, x + w, y, l); linea(x + w, y, x + w, y + h, l); linea(x + w, y + h, x, y + h, l); linea(x, y + h, x, y, l); };
    const cerchio = (x, y, d, l) => o.push('0', 'CIRCLE', '8', l, '10', f(x), '20', f(y), '30', '0', '40', f(d / 2));
    const testo = (x, y, h, s) => o.push('0', 'TEXT', '8', 'TESTO', '10', f(x), '20', f(y), '30', '0', '40', f(h), '1', s);
    let x0 = 0;
    for (const pan of p.pannelli) {
      for (let i = 0; i < pan.qta; i++) {
        rett(x0, 0, pan.a, pan.b, 'TAGLIO');
        disegnaFori(p, pan, (x, y, d) => cerchio(x0 + x, y, d, 'FORI'), (x, y, w, h) => rett(x0 + x, y, w, h, 'FORI'));
        testo(x0, -40, 18, `${pan.nome} ${pan.a}x${pan.b} sp ${pan.sp}`);
        x0 += pan.a + 80;
      }
    }
    o.push('0', 'ENDSEC', '0', 'EOF');
    return o.join('\r\n');
  }

  // Chiama cerchio/rettangolo per i fori di un pannello (coordinate del pannello, origine in basso a sinistra)
  function disegnaFori(p, pan, cerchio, rett) {
    if (pan.foroMod) { cerchio(pan.foroMod.x, pan.foroMod.y, pan.foroMod.d); return; }
    if (pan.mod) return;
    const foroW = (w, x, y, viti) => { cerchio(x, y, w.d); if (viti && w.viti) for (let i = 0; i < w.viti; i++) { const a = Math.PI / 2 + i * 2 * Math.PI / w.viti + Math.PI / w.viti; cerchio(x + Math.cos(a) * w.cViti / 2, y + Math.sin(a) * w.cViti / 2, w.dViti); } };
    // fianchi: x = altezza dal bordo basso, y = distanza dal bordo posteriore
    if (pan.foriLato) p.fori.woofers.filter(w => w.lato > 0).forEach(w => foroW(w, w.y + p.yBaffle0, p.ext.D - w.z, true));
    if (pan.fori && p.bp && pan.id !== 'dv') { p.fori.tubi.forEach(t => cerchio(t.x, t.y, t.d)); }
    else if (pan.fori) {
      (p.fori.woofers || [p.fori.woofer]).filter(w => !w.lato).forEach(w => foroW(w, w.x, w.y, pan.id === 'fr' || pan.id === 'dv'));
      if (p.fori.tweeter) cerchio(p.fori.tweeter.x, p.fori.tweeter.y, p.fori.tweeter.d);
      if (p.fori.mid) cerchio(p.fori.mid.x, p.fori.mid.y, p.fori.mid.d);
      if (p.fori.tubi && !p.bp) p.fori.tubi.forEach(t => cerchio(t.x, t.y, t.d));
      if (p.fori.pr) p.fori.pr.forEach(q => cerchio(q.x, q.y, q.d));
    }
    if (pan.terminale) {
      const y = p.term ? p.term.y : Math.min(pan.b * 0.25, 160), at = p.term ? p.term.at : p.inp.attacchi || 'vaschetta';
      if (at === 'banana') { cerchio(pan.a / 2 - 9.5, y, 10); cerchio(pan.a / 2 + 9.5, y, 10); }
      else if (at === 'speakon') cerchio(pan.a / 2, y, 24);
      else cerchio(pan.a / 2, y, p.inp.terminale || 60);
    }
    if (pan.finestra) rett(pan.finestra, pan.finestra, pan.a - 2 * pan.finestra, pan.b - 2 * pan.finestra);
  }

  // ---------- Componenti reali per il crossover ----------
  // Codici e prezzi (euro, IVA esclusa, dic 2026) letti sulle pagine di soundimports.eu.
  // url solo dove l'indirizzo della pagina prodotto è stato verificato.
  const SI = 'https://www.soundimports.eu/en/';
  const BOB = [
    ['000-1557',.01,.07,20,4.09],['000-1234',.1,.14,18,4.92],['000-1090',.12,.27,21,4.50],['000-1051',.15,.17,18,5.33],['000-1815',.15,.22,20,4.50],
    ['000-1289',.18,.2,18,6.16],['000-1276',.2,.2,18,5.74],['000-1507',.2,.12,15,9.88],['000-1109',.2,.29,20,4.92],['000-1278',.22,.2,18,6.16],
    ['000-1528',.25,.33,20,5.33],['000-1446',.27,.23,18,6.57],['000-1313',.3,.25,18,6.98],['000-1832',.3,.35,20,5.33],['000-1071',.33,.15,15,10.29],
    ['000-1679',.33,.25,18,6.98],['000-1746',.33,.29,18,6.98],['000-1310',.33,.17,15,11.12],['000-1417',.35,.17,15,13.18],['000-1204',.35,.38,20,5.33],
    ['000-1104',.39,.29,18,6.98],['000-1839',.39,.42,20,5.74],['000-1189',.42,.18,15,12.77],['000-1281',.47,.32,18,7.81],['000-1518',.47,.21,15,14.42],
    ['000-0887',.47,.25,17,9.46],['000-1401',.5,.33,18,9.46],['000-1678',.56,.36,18,7.81],['000-1848',.56,.51,20,5.33],['000-1967',.6,.36,18,7.81],
    ['000-1850',.6,.52,20,6.16],['000-1997',.68,.43,18,9.05],['000-1854',.68,.25,15,15.25],['000-1305',.68,.32,17,11.94],['000-0013',.68,.19,14,20.21],
    ['000-1144',.7,.4,18,8.22],['000-1285',.8,.43,18,9.05],['000-1973',.82,.44,18,9.46],['000-1897',.82,.27,15,16.90],['000-1953',.9,.46,18,9.05],
    ['000-1239',1,.49,18,10.29],['000-1972',1,.5,18,9.88],['000-1096',1,.29,15,18.55],['000-1898',1,.3,15,18.97],['000-1094',1,.38,17,14.83],
    ['000-1056',1,.71,20,7.40],['000-1078',1.1,.58,18,10.29],['000-1280',1.2,.56,18,9.88],['000-1467',1.2,.57,18,11.12],['000-1901',1.2,.6,18,10.70],
    ['000-1336',1.2,.32,15,20.21],['000-1899',1.2,.34,15,19.38],['000-0021',1.3,.28,14,26.82],['000-1283',1.5,.63,18,11.12],['000-1469',1.5,.38,15,22.69],
    ['000-0023',1.5,.3,14,28.88],['000-1306',1.6,1.15,21,7.40],['000-1942',1.8,.71,18,13.18],['000-1484',1.8,.42,15,23.51],['000-1063',2,.81,18,13.60],
    ['000-1941',2.2,.8,18,14.42],['000-1495',2.2,.54,15,29.30],['000-1246',2.2,.47,15,27.23],['000-1940',2.5,.87,18,15.25],['000-1939',2.7,.9,18,16.07],
    ['000-1802',2.7,.59,15,32.19],['000-0947',3,.57,15,30.95],['000-1070',3.3,1.03,18,16.07],['000-0034',3.3,.48,14,42.52],['000-0167',3.6,1.1,18,16.90],
    ['000-1930',3.9,1.25,18,18.55],['000-1241',3.9,.65,15,35.91],['000-1240',4.7,1.33,18,20.21],['000-1187',4.7,.7,15,38.80],['000-1892',5,1.36,18,19.38],
    ['000-1958',6,1.45,18,22.69],['000-1962',10,2.08,18,27.64],['000-0856',12,3.23,20,21.03]
  ].map(([cod, v, dcr, awg, eur]) => ({ k: 'L', cod: 'Jantzen ' + cod, v, dcr, awg, eur, url: SI + 'jantzen-audio-' + cod + '.html', desc: `bobina in aria ${awg} AWG, ${String(dcr).replace('.', ',')} Ω` }));
  const CON = [
    ['001-0204',.15,.82],['001-02372',2,1.23],['001-0242',3.3,1.64],['001-0246',3.9,2.02],['001-0247',4.1,2.02],['001-0250',4.7,2.44],['001-0252',5.1,2.44],
    ['001-0254',5.6,2.85],['001-0258',6.8,3.26],['001-0262',8.2,3.68],['001-0263',9.1,3.68],['001-0264',10,5.74],['001-0266',12,6.16],['001-0268',15,6.98],
    ['001-0270',18,7.81],['001-0271',20,8.64],['001-0272',22,9.05],['001-0273',25,9.46],['001-0274',27,9.46],['001-0278',33,11.53],['001-0280',39,14.83],
    ['001-0282',47,16.07],['001-0286',68,19.79],['001-0290',100,27.64],['001-0294',150,41.69],['001-0296',220,56.57]
  ].map(([cod, v, eur]) => ({ k: 'C', cod: 'Jantzen ' + cod, v, eur, film: true, url: SI + 'jantzen-audio-' + cod + '.html', desc: 'condensatore in film polipropilene MKP 400 V, 5%' }))
  .concat([[1.5,1.23],[2.2,2.02],[3.3,1.64],[4.7,2.19],[5.6,2.44],[6.8,2.69],[8.2,2.85],[10,4.09],[12,4.50],[15,5.17],[20,5.99],[27,7.40],[33,9.88],[47,12.93],[60,20.21]]
    .map(([v, eur]) => ({ k: 'C', cod: 'Dayton DMPC-' + v, v, eur, film: true, url: null, desc: 'condensatore in film polipropilene 250 V, 5%' })));
  const ELE = [['001-6135',10,1.23],['001-6156',39,2.02],['001-6165',68,2.44],['001-6171',100,3.26],['001-6177',150,4.09],['001-6180',220,4.92]]
    .map(([cod, v, eur]) => ({ k: 'C', cod: 'Jantzen ' + cod, v, eur, url: SI + 'jantzen-audio-' + cod + '.html', desc: 'condensatore elettrolitico bipolare 100 V, 5%' }))
    .concat([[10,1.64],[15,1.64],[22,2.06],[33,2.06],[47,2.88],[56,2.88],[68,3.51],[82,4.09],[100,4.09]]
      .map(([v, eur]) => ({ k: 'C', cod: 'Mundorf ECAP100-' + v, v, eur, url: null, desc: 'condensatore elettrolitico bipolare 100 V, 5%' })));
  const RES = [['Jantzen 002-0142',.75,5.33,'jantzen-audio-002-0142'],['Mundorf MR10-1,00',1,2.88,'mundorf-mr10-100'],['Jantzen 002-0427',2.2,1.23,'jantzen-audio-002-0427'],
    ['Dayton DNR-2.4',2.4,1.99,null],['Mundorf MR10-2,70',2.7,2.88,'mundorf-mr10-270'],['Mundorf MR10-3,30',3.3,2.88,'mundorf-mr10-330'],['Mundorf MR10-3,90',3.9,2.88,'mundorf-mr10-390'],
    ['Dayton DNR-4.0',4,1.99,'dayton-audio-dnr-40'],['Jantzen 002-0451',4.7,1.23,'jantzen-audio-002-0451'],['Mundorf MR10-5,60',5.6,2.88,'mundorf-mr10-560'],
    ['Mundorf MR10-6,80',6.8,2.88,'mundorf-mr10-680'],['Mundorf MR10-8,20',8.2,2.88,'mundorf-mr10-820'],['Jantzen 002-0475',10,1.23,'jantzen-audio-002-0475'],
    ['Jantzen 002-0229',15,5.33,'jantzen-audio-002-0229'],['Dayton DNR-16',16,1.99,'dayton-audio-dnr-16']]
    .map(([cod, v, eur, u]) => ({ k: 'R', cod, v, eur, url: u ? SI + u + '.html' : cod === 'Dayton DNR-2.4' ? 'https://www.soundimports.eu/de/dnr-24.html' : null, desc: 'resistenza 10 W a filo' }));
  const IVA = 1.22;

  // sceglie il pezzo reale (o due/tre pezzi combinati) più vicino al valore calcolato.
  // Bobine in serie al woofer/sub: conta anche la resistenza del filo. Le bobine e le resistenze si sommano in serie,
  // i condensatori in parallelo.
  function scegliPezzo(tipo, v, opz = {}) {
    if (!(v > 0)) return null;
    let cat = tipo === 'L' ? BOB : tipo === 'R' ? RES : (v > 60 && opz.elettrolitico !== false ? ELE.concat(CON) : CON);
    if (tipo === 'C' && opz.elettrolitico) cat = ELE.concat(CON);
    const pesoDcr = tipo === 'L' && opz.serieBassi ? 6 / (opz.re || 6) : 0;
    const voto = parti => {
      const s = parti.reduce((a, x) => a + x.v, 0), err = Math.abs(s - v) / v;
      const dcr = parti.reduce((a, x) => a + (x.dcr || 0), 0);
      return { parti, v: +s.toFixed(3), err, dcr, eur: parti.reduce((a, x) => a + x.eur, 0), voto: err * 100 * 2.5 + dcr * pesoDcr * 10 + parti.reduce((a, x) => a + x.eur, 0) * 0.12 + (parti.length - 1) * 4 };
    };
    let best = null;
    const prova = parti => { const r = voto(parti); if (r.err <= 0.08 && (!best || r.voto < best.voto)) best = r; return r; };
    cat.forEach(a => prova([a]));
    if (!best || best.err > 0.05) {
      for (let i = 0; i < cat.length; i++) for (let j = i; j < cat.length; j++) if (cat[i].v + cat[j].v < v * 1.09) prova([cat[i], cat[j]]);
    }
    if (!best && v > Math.max(...cat.map(x => x.v))) {
      // valori grandi: tre pezzi, scelti in modo goloso dal più grande che ci sta
      let rest = v; const parti = [];
      for (let n = 0; n < 3 && rest > v * 0.03; n++) { const c = cat.filter(x => x.v <= rest * 1.04).sort((a, b) => b.v - a.v || a.eur - b.eur)[0]; if (!c) break; parti.push(c); rest -= c.v; }
      if (parti.length) best = voto(parti);
    }
    return best;
  }

  // Distinta del crossover: assegna le sigle (L1, C1, R1…) su tutta la scheda, sceglie i pezzi reali
  // e restituisce i rami nell'ordine dello schema elettrico.
  function distinta(xo, d) {
    if (!xo) return null;
    const re = (d && d.re) || ((d && d.z) || 8) * 0.8;
    const rami = [];
    const ramo = (nome, carico, lista, extra = {}) => { if (lista && lista.length) rami.push(Object.assign({ nome, carico, el: lista.map(c => Object.assign({}, c)) }, extra)); };
    const R = (v, serie) => ({ tipo: 'R', v, serie });
    const zob = z => z ? [{ tipo: 'Z', serie: false, sub: [{ tipo: 'R', v: z.R }, { tipo: 'C', v: z.C }] }] : [];
    const pad = l => l ? [R(l.R1, true), R(l.R2, false)] : [];
    const bsc = b => b ? [{ tipo: 'P', serie: true, sub: [{ tipo: 'L', v: b.L }, { tipo: 'R', v: b.R }], bsc: true }] : [];
    if (xo.modo === 'sub' && xo.lpPass) ramo('Subwoofer', 'Sub', [...xo.lpPass, ...zob(xo.zobel)], { bassi: true, elettro: true });
    else if (xo.modo === 'solo' && xo.full) ramo(xo.ruolo === 'coax' ? 'Coassiale' : 'Full range', xo.ruolo === 'coax' ? 'Coax' : 'Full', [...bsc(xo.bsc), ...(xo.hp || []), ...zob(xo.zobel)], { bassi: true });
    else if (xo.modo === 'solo') ramo(xo.ruolo === 'tweeter' ? 'Tweeter' : xo.ruolo === 'mid' ? 'Midrange' : 'Woofer', xo.ruolo === 'tweeter' ? 'Tweeter' : xo.ruolo === 'mid' ? 'Mid' : 'Woofer', xo.lp || xo.mid || xo.hp, { bassi: xo.ruolo === 'woofer' });
    else if (xo.modo === '2vie' || xo.modo === '3vie') {
      ramo('Woofer', 'Woofer', [...xo.lp, ...zob(xo.zobel)], { bassi: true });
      if (xo.mid) ramo('Midrange', 'Mid', [...xo.mid, ...pad(xo.lpadMid)]);
      ramo('Tweeter', 'Tweeter', [...xo.hp, ...pad(xo.lpad)]);
    }
    if (!rami.length) return null;
    const n = { L: 0, C: 0, R: 0 }, righe = [];
    const pezzo = (c, r, ruolo) => {
      const sc = scegliPezzo(c.tipo, c.v, { serieBassi: r.bassi && c.serie !== false && ruolo !== 'shunt', re, elettrolitico: r.elettro && c.tipo === 'C' ? true : undefined });
      c.ref = c.tipo + (++n[c.tipo]);
      c.sc = sc; c.com = sc ? sc.v : c.v; c.ramo = r.nome; c.ruolo = ruolo;
      righe.push(c);
    };
    rami.forEach(r => r.el.forEach((c, i) => {
      if (c.serie == null) c.serie = i % 2 === 0;
      if (c.sub) { c.sub.forEach(s => pezzo(s, r, c.tipo === 'Z' ? 'zobel' : 'bsc')); c.ref = c.sub.map(s => s.ref).join(c.tipo === 'P' ? '∥' : '+'); }
      else pezzo(c, r, c.serie ? 'serie' : 'shunt');
    }));
    // bobine in serie ai bassi: quanto volume si perde per la resistenza del filo
    righe.forEach(c => { if (c.tipo === 'L' && c.ruolo === 'serie' && c.sc && c.sc.dcr) c.perdita = +(20 * Math.log10((re + c.sc.dcr) / re)).toFixed(1); });
    const tot = righe.reduce((a, c) => a + (c.sc ? c.sc.eur : 0), 0) * IVA;
    return { rami, righe, tot: +tot.toFixed(2), iva: IVA };
  }
  // compensazione del gradino di baffle: L in parallelo a R, in serie all'altoparlante.
  // Sopra f3 = 115 / larghezza (m) il frontale "rimanda" in avanti metà dell'energia: si attenua di db.
  function bsc(re, larghezzaMm, db) {
    const f3 = 115 / (larghezzaMm / 1000), R = re * (10 ** (db / 20) - 1);
    const L = R * Math.sqrt(re / (re + R)) / (2 * Math.PI * f3) * 1000; // mH, centro della rampa a f3
    return { f3: Math.round(f3), db, R: +R.toFixed(2), L: +L.toFixed(2) };
  }

  // ---------- Moto di cono e aria a una frequenza ----------
  // Stesso circuito equivalente delle risposte, risolto come numeri complessi (parte reale e immaginaria = ampiezza e fase).
  // ud = volume spinto dal cono dentro la camera accordata (o dentro la cassa chiusa), up = volume che esce dal condotto o dai radiatori.
  // Il livello è il più alto "pulito": cono entro Xmax dall'accordo in su e aria nel condotto entro la velocità massima scelta.
  function motoGrezzo(p, f) {
    const cx = (re, im) => ({ re, im: im || 0 }), sm = (a, b) => cx(a.re + b.re, a.im + b.im), ml = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
    const dv = (a, b) => { const q = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / q, (a.im * b.re - a.re * b.im) / q); };
    if (p.tl || p.dp) { const r = p.tl ? reteLabirinto(p.d, p.tl, f) : reteDipolo(p.d, p.dp, f); return { tipo: p.al.tipo, xd: dv(r.ud, r.s), up: dv(r.up, r.s), c: r.c }; }
    const d = p.d, al = p.al, s = cx(0, f / d.fs), tipo = p.port2 ? 'doppio' : p.bp ? 'passabanda' : p.port ? 'reflex' : al.rad ? 'radiatore' : 'chiusa';
    let Zd = sm(sm(cx(1 / d.qts), s), dv(cx(1), s)); const Cab = (p.bp ? al.vf : al.vb) / d.vas, Zc = dv(cx(1), ml(s, cx(Cab)));
    if (tipo === 'doppio') { // up = condotto basso, up2 = condotto alto (positivi quando l'aria esce); c e c2 = compressione delle due camere
      const ramo = (v, fb) => { const Cb = v / d.vas, w = fb / d.fs, M = 1 / (w * w * Cb), Zc = dv(cx(1), ml(s, cx(Cb))), Zp = sm(cx(w * M / 10), ml(s, cx(M))), H = dv(Zc, sm(Zc, Zp)); return { H, Z: ml(Zp, H) }; };
      const A = ramo(al.vf, al.fb), B = ramo(al.vr, al.fbr), xd = dv(dv(cx(1), sm(Zd, sm(A.Z, B.Z))), s), up = ml(xd, A.H), u2 = ml(xd, B.H);
      return { tipo, xd, up, up2: cx(-u2.re, -u2.im), c: cx(xd.re - up.re, xd.im - up.im), c2: cx(u2.re - xd.re, u2.im - xd.im) };
    }
    if (p.bp) Zd = sm(Zd, dv(cx(1), ml(s, cx(al.vr / d.vas))));
    if (tipo === 'chiusa') { const x = dv(dv(cx(1), sm(Zd, Zc)), s); return { tipo, xd: x, up: cx(0), c: x }; }
    const wb = al.fb / d.fs, Cap = al.rad ? al.rad.delta * Cab : 0, Ceq = Cap ? Cab * Cap / (Cab + Cap) : Cab, Map = 1 / (wb * wb * Ceq);
    // perdite come nelle risposte: fughe d'aria QL 7 nel reflex, attrito del radiatore o del condotto negli altri
    let Zp = ml(s, cx(Map)), Zb = Zc; if (Cap) Zp = sm(sm(Zp, cx(Math.sqrt(Map / Cap) / 5)), dv(cx(1), ml(s, cx(Cap)))); else if (p.bp) Zp = sm(Zp, cx(wb * Map / 10));
    else { const RL = cx(7 / (wb * Cab)); Zb = dv(ml(Zc, RL), sm(Zc, RL)); }
    const Zpar = dv(ml(Zb, Zp), sm(Zb, Zp)), Ud = dv(cx(1), sm(Zd, Zpar)), pr = ml(Ud, Zpar), xd = dv(Ud, s), up = dv(dv(pr, Zp), s), c = dv(dv(pr, Zc), s);
    return { tipo, xd, up, c };
  }
  function moto(p, f) {
    const mod = z => Math.hypot(z.re, z.im), da = p.al.fb ? p.al.fb : 20; let mx = 0, vx = 0;
    let sp = 0; if (p.port) sp = p.port.tipo === 'slot' ? p.slotH * p.int.W / 100 : p.fori.tubi.reduce((t, q) => t + Math.PI * p.port.dia * p.port.dia / 400, 0); else if (p.al.rad) sp = p.al.rad.n * p.al.rad.sd; else if (p.tl) sp = p.tl.S;
    for (let i = 0; i <= 60; i++) { const q = da * Math.pow(Math.max(200, da * 2) / da, i / 60), g = motoGrezzo(p, q); mx = Math.max(mx, mod(g.xd)); if (p.port) vx = Math.max(vx, 2 * Math.PI * q * mod(g.up) * p.d.sd / sp / 1000, g.up2 ? 2 * Math.PI * q * mod(g.up2) * p.d.sd / p.port2.sp / 1000 : 0); }
    const k = Math.min(p.d.xmax / mx, vx ? (p.port.vmax || 17) / vx : 1e9), m = motoGrezzo(p, f), sc = (z, q) => ({ re: z.re * q, im: z.im * q });
    const xp = sp ? sc(m.up, k * p.d.sd / sp) : { re: 0, im: 0 };
    return { tipo: m.tipo, xd: sc(m.xd, k), xp, sp, xdMax: mod(m.xd) * k, xpMax: mod(xp), v: 2 * Math.PI * f * mod(xp) / 1000, comp: sc(m.c, k), fb: p.al.fb || 0, xp2: m.up2 ? sc(m.up2, k * p.d.sd / p.port2.sp) : null, sp2: m.up2 ? p.port2.sp : 0, comp2: m.c2 ? sc(m.c2, k) : null };
  }

  const api = { motoGrezzo, gruppo, collegamenti, CONF_SUB, moto, distinta, scegliPezzo, bsc, reteLabirinto, reteDipolo, rispDoppio, allineamentoDoppio, CATALOGO: { BOB, CON, ELE, RES }, rispPassaBanda, allineamentoPB, rispRadiatore, datiRadiatore, RADIATORI, SUONI, PROPORZIONI, TUBI, ebp, rispChiusa, rispReflex, allineamento, areaCondotto, lunghezzaCondotto,
    velocita, fbOttimale, progetta, cameraMid, MATERIALI, rivestimento, imbottitura, crossover, xoFormule, nesting, dxf, disegnaFori, vDriverStimato };
  if (typeof module !== 'undefined') module.exports = api; else g.Calc = api;
})(this);
