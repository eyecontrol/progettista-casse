// Guida: prima scelta della cassa (uso, tipologia, musica → consiglio) e giudizio verde / arancione / rosso sulle scelte. Solo calcoli, niente pagina.
const Guida = (() => {
  const USI = { casa: 'Hi-Fi in casa', ht: 'Home theater', auto: 'Auto', pro: 'Feste e concerti', strumenti: 'Chitarra e basso' };
  // vie = altoparlanti da usare, d = diametro nominale del più grande (mm), unione = come stanno insieme
  const F = {
    scaffale: { n: 'Da scaffale', vie: ['woofer', 'tweeter'], d: [130, 180], orient: 'verticale', pos: 'alto', prop: 'aurea', unione: 'unica', casse: 2, forma: 'Più alta che larga, con il tweeter in alto, all\'altezza delle orecchie quando sei seduto.' },
    torre: { n: 'Da terra (torre)', vie: ['woofer', 'mid', 'tweeter'], d: [190, 260], orient: 'verticale', pos: 'alto', prop: 'aurea', unione: 'camere', casse: 2, forma: 'Alta e stretta: il frontale stretto disperde meglio il suono e la cassa sta a terra senza supporti.' },
    scrivania: { n: 'Da scrivania', vie: ['full'], d: [75, 130], orient: 'verticale', pos: 'alto', prop: 'bassa', unione: 'unica', casse: 2, forma: 'Piccola e compatta. Tienila a un metro da te, con il cono rivolto verso le orecchie.' },
    centrale: { n: 'Canale centrale', vie: ['woofer', 'tweeter'], d: [130, 165], orient: 'orizzontale', pos: 'centro', prop: 'aurea', unione: 'unica', casse: 1, forma: 'Orizzontale e bassa, per stare sotto la TV o lo schermo.' },
    pianale: { n: 'Cassa da pianale', vie: ['coax'], d: [130, 170], orient: 'orizzontale', pos: 'centro', prop: 'bassa', unione: 'unica', casse: 2, forma: 'Bassa e larga, per stare sul pianale o dietro i sedili.' },
    top: { n: 'Cassa top (medi e alti)', vie: ['woofer', 'tweeter'], d: [250, 320], orient: 'verticale', pos: 'centro', prop: 'aurea', unione: 'unica', casse: 2, forma: 'Verticale, da mettere su un supporto sopra le teste del pubblico.' },
    chitarra: { n: 'Cassa per chitarra', vie: ['woofer'], d: [250, 310], orient: 'orizzontale', pos: 'centro', prop: 'aurea', unione: 'unica', casse: 1, forma: 'Più larga che alta, così la testata dell\'amplificatore ci sta sopra.' },
    basso: { n: 'Cassa per basso', vie: ['woofer'], d: [250, 390], orient: 'verticale', pos: 'centro', prop: 'aurea', unione: 'unica', casse: 1, forma: 'Verticale e profonda: serve volume per le note basse della quarta corda.' },
    sub: { n: 'Subwoofer', vie: ['sub'], orient: 'verticale', pos: 'centro', prop: 'aurea', unione: 'sub', casse: 1, forma: 'La forma cambia poco il suono: sceglila per il posto che hai, evitando solo il cubo perfetto.' }
  };
  const CASSE = { casa: ['scaffale', 'torre', 'scrivania', 'sub'], ht: ['torre', 'scaffale', 'centrale', 'sub'], auto: ['sub', 'pianale'], pro: ['top', 'sub'], strumenti: ['chitarra', 'basso'] };
  const MUSICA = { acustica: 'Classica, jazz e acustica', rock: 'Rock e metal', pop: 'Pop, un po\' di tutto', elettronica: 'Elettronica e hip hop', film: 'Film e giochi' };
  const NOMI = { reflex: 'Aperta con condotto (bass reflex)', chiusa: 'Chiusa', radiatore: 'Con radiatore passivo', labirinto: 'Con labirinto dentro', tromba: 'A tromba', passabanda: 'Passa banda', dipolo: 'Aperta dietro (dipolo)' };
  const BREVI = { reflex: 'bass reflex', chiusa: 'chiusa', radiatore: 'radiatore passivo', passabanda: 'passa banda', doppio: 'doppio reflex', labirinto: 'labirinto', dipolo: 'dipolo' };
  const COME = {
    reflex: 'Un condotto fa uscire l\'aria: a parità di volume scende di più e suona più forte. È un po\' più grande e meno asciutta di una chiusa.',
    chiusa: 'Nessuna apertura: è la più piccola e la più precisa, con il basso che si ferma subito. In cambio scende meno e chiede più potenza.',
    radiatore: 'Un secondo cono senza magnete fa il lavoro del condotto: bassi da reflex senza soffi d\'aria, in una cassa piccola. Costa di più.',
    labirinto: 'Dietro all\'altoparlante c\'è un lungo percorso piegato e imbottito: basso profondo e naturale, ma la cassa è grande e più lunga da costruire.',
    tromba: 'Una bocca che si allarga fa molto più volume con pochi watt. Per i bassi diventa enorme. L\'app non la calcola ancora.',
    passabanda: 'L\'altoparlante sta tutto dentro e si sente solo l\'aria del condotto: molto forte in poche note, poco preciso. Solo per i sub.',
    dipolo: 'Il retro è libero: suono arioso e niente rimbombo della cassa, ma pochi bassi profondi. Vuole altoparlanti adatti e spazio dietro.'
  };
  function consiglia(u, c, m) {
    const f = F[c]; if (!f || !USI[u] || !MUSICA[m]) return null;
    let tipo = 'reflex', perche = '';
    if (c === 'sub') {
      if (u === 'pro') perche = 'A una festa conta la resa: il condotto dà diversi dB in più con gli stessi watt.';
      else if (m === 'acustica' || (u === 'auto' && m === 'rock')) { tipo = 'chiusa'; perche = m === 'acustica' ? 'Contrabbasso e pianoforte chiedono un basso asciutto, che si ferma subito.' : 'Con la doppia cassa serve velocità, e l\'abitacolo rinforza già i bassi da solo.'; }
      else perche = m === 'film' ? 'Gli effetti dei film scendono sotto i 30 Hz: con il condotto ci arrivi con meno potenza.' : m === 'elettronica' ? 'Il condotto dà più pressione proprio dove battono cassa e basso elettronico.' : 'È il miglior equilibrio tra profondità, volume e potenza richiesta.';
    } else if (c === 'centrale') { tipo = 'chiusa'; perche = 'Qui contano le voci: una cassa chiusa le tiene pulite, i bassi li fa il sub.'; }
    else if (c === 'pianale') { tipo = 'chiusa'; perche = 'È piccola, sopporta gli scossoni e i bassi profondi li lascia al sub.'; }
    else if (c === 'chitarra') { tipo = 'chiusa'; perche = 'Suono compatto e colpo sui bassi, adatto anche ai suoni distorti. Quella aperta dietro è più ariosa ma ha meno basso.'; }
    else if (c === 'basso') perche = 'La nota più grave è a 41 Hz: senza condotto servirebbe una cassa molto più grande.';
    else if (c === 'top') perche = 'All\'aperto e nei locali serve resa: il condotto aiuta sui medio bassi, sotto ci pensa il sub.';
    else if (c === 'torre') perche = m === 'acustica' ? 'Ha già il volume che serve: accordata bassa scende in modo morbido, senza gonfiare.' : 'Ha abbastanza volume per scendere bene e spesso non ti serve nemmeno un sub.';
    else if (m === 'acustica' || (u === 'ht' && c === 'scaffale')) { tipo = 'chiusa'; perche = u === 'ht' ? 'Con un sub accanto non deve fare i bassi profondi: chiusa si unisce meglio.' : 'Con strumenti veri vince la precisione. Se ti mancano i bassi aggiungi un sub.'; }
    else perche = 'Una cassa piccola ha bisogno di aiuto in basso: il condotto le dà circa mezza ottava in più.';
    const suono = u === 'pro' ? 'potente' : ['centrale', 'chitarra', 'basso', 'pianale'].includes(c) ? 'bilanciato' : { acustica: 'morbido', rock: 'bilanciato', pop: 'bilanciato', elettronica: c === 'sub' ? 'potente' : 'profondo', film: 'profondo' }[m];
    const vie = c === 'sub' ? 'Un altoparlante da solo per i bassi' : f.vie.length === 1 ? (f.vie[0] === 'coax' ? 'Un coassiale, con il tweeter al centro del woofer' : f.vie[0] === 'full' ? 'Un solo full range, senza tagli in mezzo alle voci' : 'Un solo altoparlante, come nelle casse per strumenti') : f.vie.length === 2 ? '2 vie: woofer e tweeter' : '3 vie: woofer, midrange e tweeter';
    const unione = { unica: f.vie.length > 1 ? ['Tutti insieme', 'Un solo mobile basta: il tweeter è già chiuso dietro e il woofer non lo disturba.'] : ['Una cassa sola', 'Con un solo altoparlante non c\'è niente da separare.'], camere: ['Insieme, ma in camere separate', 'Un solo mobile, con midrange e tweeter chiusi in camere proprie: la pressione del woofer non li muove.'], sub: ['Separato dalle altre casse', 'Il sub da solo si mette dove i bassi vengono meglio, e le altre casse restano dove serve per l\'ascolto.'] }[f.unione];
    return { uso: u, cassa: c, mus: m, f, tipo, perche, suono, vie, unione, spl: u === 'pro' ? 'max' : c === 'scrivania' ? 'medio' : m === 'acustica' ? 'medio' : 'forte', forme: forme(u, c, m, tipo) };
  }
  // le alternative, ognuna con il suo colore
  function forme(u, c, m, tipo) {
    const sub = c === 'sub', piccola = ['scaffale', 'scrivania', 'pianale', 'centrale'].includes(c), r = {};
    r.reflex = ['quasi', c === 'pianale' || c === 'centrale' ? 'Non serve: i bassi li fa il sub.' : 'Va bene se vuoi più bassi e più volume.'];
    r.chiusa = [u === 'pro' || c === 'basso' ? 'no' : 'quasi', u === 'pro' || c === 'basso' ? 'Troppo poca resa per questo uso.' : 'Va bene se preferisci precisione e cassa più piccola.'];
    r.radiatore = [u === 'strumenti' ? 'no' : 'quasi', u === 'strumenti' ? 'Costa di più e qui non dà vantaggi.' : piccola || u === 'auto' ? 'Buona alternativa quando il condotto non ci sta.' : 'Utile solo se la cassa deve restare piccola.'];
    r.labirinto = [sub && (u === 'casa' || u === 'ht') ? 'quasi' : 'no', sub ? (u === 'casa' || u === 'ht' ? 'Bella scelta se hai posto e tempo per costruirla.' : 'Troppo grande e poco resa per questo uso.') : 'Nell\'app si costruisce solo per i sub.'];
    r.tromba = [u === 'pro' ? 'quasi' : 'no', u === 'pro' ? 'È la scelta classica dei concerti, ma devi partire da un progetto già pronto.' : 'Per questo uso sarebbe grande come un mobile.'];
    if (sub) r.passabanda = [u === 'auto' || u === 'pro' || m === 'elettronica' ? 'quasi' : 'no', u === 'auto' || u === 'pro' || m === 'elettronica' ? 'Se cerchi solo tanta pressione.' : 'Poco precisa per quello che ascolti.'];
    if (sub || c === 'chitarra') r.dipolo = [(sub && u === 'casa' && m === 'acustica') || c === 'chitarra' ? 'quasi' : 'no', c === 'chitarra' ? 'È quella dei combo classici, suono più arioso. Nell\'app si costruisce solo per i sub.' : u === 'casa' && m === 'acustica' ? 'Per chi ascolta a volume moderato in una stanza grande.' : 'Non dà abbastanza bassi per questo uso.'];
    r[tipo] = ['ok', 'La scelta consigliata per te.'];
    return Object.entries(r).map(([k, v]) => ({ k, nome: NOMI[k], g: v[0], t: v[1], come: COME[k] })).sort((a, b) => ['ok', 'quasi', 'no'].indexOf(a.g) - ['ok', 'quasi', 'no'].indexOf(b.g));
  }

  // ---------- Giudizi: per ogni comando, valore → [verde ok | arancione quasi | rosso no, motivo] ----------
  const daPunti = p => { const M = Math.max(...Object.values(p).map(x => x[0])), o = {}; Object.entries(p).forEach(([k, [s, t]]) => { o[k] = [s === M || s >= 82 ? 'ok' : s >= 50 ? 'quasi' : 'no', t]; }); return o; };
  function giudizi(x) {
    const { S, P, d, sub, vie, ruolo, tw, mid, consiglio: c } = x, G = {}, q = d.qts, ebp = d.qes ? d.fs / d.qes : 70, V = P.vNet, n2 = v => v.toFixed(2).replace('.', ','), n0 = v => String(Math.round(v)), auto = sub ? S.subUso === 'auto' : S.ampUso === 'auto', uso = c ? c.uso : auto ? 'auto' : 'casa', hz = v => n0(v).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const qt = `Qts ${n2(q)}`, tra = (a, b) => q >= a && q < b;
    { const p = {
      reflex: tra(0.18, 0.46) ? [95, `${qt}: magnete forte, ideale con il condotto`] : q < 0.18 ? [72, `${qt} è molto basso: con il condotto i bassi restano leggeri`] : q < 0.56 ? [62, `${qt} è un po' alto: con il condotto il basso tende a gonfiarsi`] : [28, `${qt} è troppo alto per il condotto: rimbomba`],
      chiusa: q < 0.26 ? [32, `${qt} è troppo basso: in cassa chiusa i bassi spariscono`] : q < 0.36 ? [55, `${qt}: funziona, ma scende molto meno del reflex`] : q < 0.44 ? [76, `${qt}: va bene, un po' leggero in basso`] : q < 0.85 ? [96, `${qt}: ideale per la cassa chiusa`] : [68, `${qt} è alto: serve una cassa grande per non rimbombare`] };
      if (ebp < 50) p.reflex[0] -= 20; if (ebp > 120) p.chiusa[0] -= 12;
      p.radiatore = [p.reflex[0] - 10, p.reflex[0] > 80 ? 'Rende come il reflex, con un pezzo in più da comprare' : p.reflex[1]];
      if (sub) {
        p.passabanda = tra(0.28, 0.52) ? [72, 'Molta pressione in poche note, meno precisione'] : [42, `Con ${qt} la banda viene stretta o irregolare`];
        p.doppio = tra(0.24, 0.46) ? [70, 'Rende molto, ma è difficile da accordare bene'] : [36, `Con ${qt} le due camere non lavorano bene`];
        p.labirinto = tra(0.28, 0.52) ? [74, 'Basso naturale, ma cassa grande e lunga da costruire'] : [44, `Con ${qt} la linea viene irregolare`];
        p.dipolo = q >= 0.7 ? [90, `${qt}: adatto a lavorare senza cassa`] : q >= 0.5 ? [62, `${qt}: funziona, con bassi leggeri`] : [24, `${qt} è troppo basso: senza cassa i bassi si annullano`]; }
      if (c) { const ct = c.tipoC || c.tipo; if (p[ct] && p[ct][0] >= 50) { p[ct][0] += 24; p[ct][1] = `Consigliata per il tuo uso. ${p[ct][1]}`; } c.forme.forEach(o => { if (o.g === 'no' && p[o.k]) { p[o.k][0] = Math.min(49, p[o.k][0]); p[o.k][1] = o.t; } }); }
      if (ruolo === 'mid') p.chiusa = [120, 'Un midrange lavora sempre in cassa chiusa']; G.tipo = daPunti(p); }
    { const m = c ? c.mus : '', T = { morbido: 'Basso leggero e controllato', bilanciato: 'Risposta regolare, adatta a tutto', profondo: 'Scende di più, con una cassa più grande', potente: 'Più colpo, meno profondità' };
      const B = { acustica: [98, 80, 62, 30], rock: [64, 98, 66, 60], pop: [74, 98, 76, 58], elettronica: [34, 70, 82, 98], film: [48, 76, 98, 62], '': [74, 98, 76, 56] }[m], p = {};
      ['morbido', 'bilanciato', 'profondo', 'potente'].forEach((k, i) => { p[k] = [B[i], T[k]]; });
      if (c && p[c.suono]) { Object.values(p).forEach(v => { v[0] = Math.min(v[0], 88); }); p[c.suono][0] = 98; }
      const tipo = x.tipo;
      if (tipo === 'chiusa') Object.entries(x.qtc).forEach(([k, v]) => { if (v < q * 1.08) p[k] = [Math.min(p[k][0], 40), `${qt}: questo altoparlante non ci arriva in cassa chiusa`]; });
      else { if (q > 0.45) { p.potente = [Math.min(p.potente[0], 30), `Con ${qt} il basso rimbomba`]; p.profondo[0] = Math.min(p.profondo[0], 60); } if (q < 0.27) { p.profondo = [Math.min(p.profondo[0], 78), `${qt}: scende, ma con poco peso`]; } }
      if (!sub && d.fs > 70) { p.potente = [Math.min(p.potente[0], 45), 'Il cono è piccolo: spinto sui bassi distorce']; p.profondo = [Math.min(p.profondo[0], 74), 'Con questo cono i bassi profondi restano pochi']; }
      if (P.stretto) { p.morbido = [Math.min(p.morbido[0], 40), 'Chiede più volume dello spazio che hai scritto']; p.profondo = [Math.min(p.profondo[0], 60), 'Chiede più volume dello spazio che hai scritto']; }
      G.suono = daPunti(p); }
    // misure e legno
    const cen = c && c.cassa === 'centrale', or2 = c && c.f.orient === 'orizzontale';
    G.orient = sub ? { verticale: ['ok', ''], orizzontale: ['ok', ''] } : or2 ? { orizzontale: ['ok', ''], verticale: [cen ? 'no' : 'quasi', cen ? 'Sotto la TV non ci sta: meglio orizzontale' : 'Per questa cassa è più comoda orizzontale'] } : { verticale: ['ok', ''], orizzontale: ['quasi', vie > 1 ? 'Altoparlanti in fila: ai lati il suono cambia' : 'Meglio verticale, all\'altezza delle orecchie'] };
    G.posDrv = sub || cen || or2 ? { centro: ['ok', ''], basso: [sub ? 'ok' : 'quasi', ''], alto: [sub ? 'ok' : 'quasi', ''] } : { alto: ['ok', ''], centro: ['quasi', 'Più in alto il tweeter arriva alle orecchie'], basso: ['no', 'Gli alti finiscono contro il pavimento'] };
    if (c && ['top', 'basso'].includes(c.cassa)) G.posDrv = { alto: ['ok', ''], centro: ['ok', ''], basso: ['no', 'Troppo in basso: il suono resta tra le gambe'] };
    G.prop = { aurea: ['ok', ''], radice2: ['ok', ''], bassa: ['ok', ''], cubo: [sub ? 'quasi' : 'no', sub ? 'Lati quasi uguali: qualche risonanza in più' : 'Lati quasi uguali: le risonanze si sommano e si sentono'] };
    { const k = P.vObiettivo ? P.vNet / P.vObiettivo : 1, e = Math.abs(k - 1), t = `Le tue misure danno ${n0(P.vNet)} L, l'ideale sono ${n0(P.vObiettivo || P.vNet)} L`; G.modoMis = { spazio: P.stretto ? ['quasi', t] : ['ok', ''], esatte: P.tutteFisse && e > 0.3 ? ['no', t] : P.tutteFisse && e > 0.1 ? ['quasi', t] : ['ok', ''] }; }
    { const id = V < 8 ? 12 : V < 22 ? 16 : V < 70 ? 19 : V < 160 ? 22 : 25; G.t = {}; ['12', '16', '18', '19', '22', '25', '30'].forEach(s => { const e = +s - id; G.t[s] = e >= -1 && e <= 3 ? ['ok', ''] : e > 3 ? ['quasi', `Più pesante del necessario: bastano ${id} mm`] : e >= -4 ? ['quasi', `Un po' sottile: meglio ${id} mm`] : ['no', `Troppo sottile, vibra: servono ${id} mm`]; }); }
    G.portaTipo = V < 20 ? { tubo: ['ok', ''], slot: ['quasi', 'In una cassa piccola è più facile il tubo'] } : V > 90 ? { slot: ['ok', ''], tubo: ['quasi', 'Per un sub grande servono più tubi o uno molto largo'] } : { slot: ['ok', ''], tubo: ['ok', ''] };
    G.attacchi = uso === 'pro' || uso === 'strumenti' ? { speakon: ['ok', ''], vaschetta: ['quasi', 'Dal vivo i cavi si staccano: meglio Speakon'], banana: ['no', 'Dal vivo si staccano: usa Speakon'] } : { vaschetta: ['ok', ''], banana: ['ok', ''], speakon: ['quasi', 'Servono cavi Speakon, in casa non è comune'] };
    G.materiale = { poliestere: ['ok', ''], lana: ['ok', ''], roccia: ['ok', ''], bugnato: ['quasi', 'Assorbe meno: serve più spessore'], feltro: ['quasi', 'Occupa più volume e assorbe solo gli alti'] };
    G.materialeV = G.materiale; const gr = d.dout > 250 || V > 60, pi = V < 18;
    G.doppio = { true: pi ? ['quasi', 'In una cassa così piccola non serve'] : ['ok', ''], false: gr ? ['quasi', 'Con un altoparlante così pesante è meglio averlo'] : ['ok', ''] };
    G.rinforzo = { true: pi ? ['quasi', 'In una cassa così piccola non serve'] : ['ok', ''], false: V > 40 ? ['quasi', 'Pannelli grandi: senza rinforzo vibrano'] : ['ok', ''] };
    if (sub) {
      if (c && c.uso === 'auto') G.subUso = { auto: ['ok', ''], casa: ['no', 'Hai scelto un impianto per auto'] }; else if (c) G.subUso = { casa: ['ok', ''], auto: ['no', 'Non è un impianto per auto'] };
      const f = +S.subFc || 80; G.subFc = f >= 55 && f <= 100 ? ['ok', ''] : f >= 45 && f <= 130 ? ['quasi', 'Meglio tra 60 e 100 Hz'] : ['no', f > 130 ? 'Troppo alto: si sente da dove viene il sub' : 'Troppo basso: resta un buco con le altre casse'];
      G.subFiltro = { attivo: ['ok', ''], passivo: f < 120 ? ['no', 'A questa frequenza servono bobine enormi e costose'] : ['quasi', 'Meglio il filtro nell\'amplificatore'] };
    } else {
      const dm = 2 * Math.sqrt((d.sd || 100) / Math.PI) * 10, fr = ruolo === 'full' || ruolo === 'coax';
      G.vieN = { 1: fr ? ['ok', 'Copre da solo quasi tutta la gamma'] : uso === 'strumenti' ? ['ok', 'Le casse per strumenti lavorano così'] : ['no', 'Un woofer da solo non fa gli alti'], 2: dm <= 215 || uso === 'pro' ? ['ok', 'Woofer e tweeter si incontrano bene'] : dm <= 270 ? ['quasi', 'Il woofer è grande: i medi perdono dettaglio, meglio 3 vie'] : ['no', 'Il woofer è troppo grande per arrivare al tweeter: servono 3 vie'], 3: dm >= 160 ? ['ok', 'Ognuno lavora nella sua zona migliore'] : ['quasi', 'Con un woofer così piccolo bastano 2 vie'] };
    }
    // crossover
    const raggio = s => Math.sqrt((s || 100) / Math.PI) / 100, ka = (k, s) => k * 343 / (2 * Math.PI * raggio(s));
    if (!sub && vie > 1) {
      const sotto = vie > 2 && mid ? +mid.sd || 80 : d.sd, fT = tw && +tw.fs > 200 ? +tw.fs : 1000; let lo = Math.max(2.2 * fT, 1800), hi = ka(3, sotto); if (hi > 6000) hi = 6000; if (lo > hi * 0.8) { const m = Math.sqrt(lo * hi); lo = m * 0.87; hi = m * 1.15; }
      lo = Math.round(lo / 100) * 100; hi = Math.round(hi / 100) * 100; const f = +S.xoFc || 2500, z = `Per questi altoparlanti l'ideale è tra ${hz(lo)} e ${hz(hi)} Hz`; G.fcIdeale = Math.round(Math.sqrt(lo * hi) / 100) * 100;
      G.xoFc = f >= lo * 0.98 && f <= hi * 1.02 ? ['ok', ''] : f < lo ? [f >= lo * 0.72 ? 'quasi' : 'no', `Il tweeter fatica così in basso. ${z}`] : [f <= hi * 1.4 ? 'quasi' : 'no', `${vie > 2 ? 'Il midrange' : 'Il woofer'} diventa direttivo. ${z}`];
      G.xoOrd = { lr2: ['ok', ''], bw3: ['ok', ''], bw2: ['quasi', 'All\'incrocio alza di 3 dB: meglio Linkwitz-Riley'], 1: f >= fT * 3.5 ? ['quasi', 'Taglia piano: gli altoparlanti si sovrappongono molto'] : ['no', 'Non protegge il tweeter dai bassi: può rompersi'] };
      if (vie > 2) { const fm = mid && +mid.fs ? 2 * mid.fs : 200, l = Math.round(Math.max(200, Math.min(fm, 700)) / 10) * 10, h = Math.round(Math.max(l * 1.6, Math.min(800, ka(1.5, d.sd))) / 10) * 10, f1 = +S.xoFc1 || 400, z1 = `L'ideale è tra ${hz(l)} e ${hz(h)} Hz`; G.fc1Ideale = Math.round(Math.sqrt(l * h) / 10) * 10; G.xoFc1 = f1 >= l * 0.97 && f1 <= h * 1.03 ? ['ok', ''] : f1 < l ? [f1 >= l * 0.7 ? 'quasi' : 'no', `Troppo basso per il midrange. ${z1}`] : [f1 <= h * 1.4 ? 'quasi' : 'no', `Troppo alto per il woofer. ${z1}`]; }
    } else if (!sub && (ruolo === 'full' || ruolo === 'coax')) {
      G.fullHp = { lr2: ['ok', ''], bw2: ['ok', ''], 1: ['quasi', 'Protegge poco il cono dai bassi'], no: ['quasi', 'Senza filtro il cono si muove di più e distorce prima'] };
      G.bsc = { true: ['ok', ''], false: ['quasi', 'Senza, la cassa suona chiara e magra'] };
      G.bscDb = { 2: ['quasi', 'Basta solo se la cassa è attaccata al muro'], 3: ['ok', ''], 4: ['ok', ''], 5: ['ok', ''], 6: ['quasi', 'Serve solo lontano da tutti i muri'] };
      G.zobelFull = { true: ['ok', ''], false: ['quasi', 'Senza, il filtro lavora meno bene sugli alti'] };
    }
    return G;
  }
  // amplificatore: w = potenza che serve per ogni livello di volume, pe = potenza che regge l'altoparlante
  function giudiziAmp({ w, pe, sub, vie, uso, usoGuida, casse, dist, stanza }) {
    const G = {}, W = v => String(Math.round(v));
    G.ampSpl = {}; Object.entries(w).forEach(([k, v]) => { G.ampSpl[k] = !pe || v <= pe * 1.05 ? ['ok', ''] : v <= pe * 2 ? ['quasi', `Servono ${W(v)} W, l'altoparlante ne regge ${W(pe)}`] : ['no', `Servono ${W(v)} W, l'altoparlante ne regge solo ${W(pe)}`]; });
    if (usoGuida) { const a = usoGuida === 'auto', k = a ? 'auto' : 'casa', o = a ? 'casa' : 'auto'; G.ampUso = { [k]: ['ok', ''], [o]: ['no', a ? 'Hai scelto un impianto per auto' : 'Il tuo impianto non è per auto'], '': uso === k ? ['ok', ''] : ['no', a ? 'Hai scelto un impianto per auto' : 'Il tuo impianto non è per auto'] }; }
    G.ampConf = { integrato: ['ok', ''], prefin: ['ok', ''], biamp: vie > 1 ? ['quasi', 'Costa il doppio e si sente poco'] : ['no', 'Con una via sola non serve'], attivo: vie > 2 ? ['ok', ''] : vie > 1 ? ['quasi', 'Il migliore per regolare tutto, ma serve un microfono'] : ['no', 'Con una via sola non serve'] };
    if (dist) { const m = Math.sqrt(stanza || 20); G.ampDist = dist <= m * 0.85 && dist >= 1 ? ['ok', ''] : dist <= m * 1.35 ? ['quasi', dist < 1 ? 'Molto vicino: le vie non fanno in tempo a unirsi' : `In ${W(stanza)} m² saresti contro il muro`] : ['no', `È più lontano di quanto permette una stanza da ${W(stanza)} m²`]; }
    G.nCasse = {}; for (let i = 1; i <= 8; i++) G.nCasse[i] = sub ? ['ok', ''] : casse === 1 ? (i === 1 ? ['ok', ''] : ['quasi', 'Per questo uso ne basta una']) : i === 1 ? ['quasi', 'Una cassa sola suona in mono'] : i % 2 ? ['quasi', 'Numero dispari: un lato suona più forte'] : ['ok', ''];
    return G;
  }
  return { USI, F, CASSE, MUSICA, NOMI, BREVI, consiglia, giudizi, giudiziAmp };
})();
if (typeof module !== 'undefined') module.exports = Guida; else window.Guida = Guida;
