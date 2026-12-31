/* Amplificatori, preamplificatori, DSP, cavi: catalogo con prezzi e link diretti (dicembre 2026) e calcoli di potenza.
   Prezzi IVA inclusa come mostrati dai negozi: soundimports.eu (NL) e autogarsas.lt (LT). p8/p4/p2/p1 = W RMS per canale a 8/4/2/1 ohm;
   st = true quando la potenza a 8 ohm è stimata (55 % di quella a 4 ohm) perché il negozio non la dichiara. */
(function (g) {
  const SI = 'https://www.soundimports.eu/en/', AG = 'https://www.autogarsas.lt/en/products/';
  const A = (m, n, tipo, ch, pw, eur, url, extra) => Object.assign({ m, n, tipo, ch, eur, url: url.startsWith('http') ? url : SI + url + '.html', shop: url.includes('autogarsas') ? 'autogarsas.lt' : 'soundimports.eu' }, pw, extra || {});
  const AMP = [
    // integrati per casa: hanno volume e ingressi, vanno direttamente alle casse
    A('Arylic', 'A50+', 'integrato', 2, { p8: 30, p4: 50 }, 188.95, 'arylic-a50', { note: 'streaming, Bluetooth, uscita sub' }),
    A('Arylic', 'A30+', 'integrato', 2, { p4: 30 }, 134.95, 'arylic-a30', { note: 'streaming, Bluetooth' }),
    A('Arylic', 'B50', 'integrato', 2, { p4: 50 }, 139.95, 'arylic-b50', { note: 'Bluetooth, HDMI ARC' }),
    A('SMSL', 'A300', 'integrato', 2, { p8: 85, p4: 165 }, 214.95, 'smsl-a300'),
    A('SMSL', 'AO200 MKII', 'integrato', 2, { p4: 160 }, 314.95, 'smsl-ao200'),
    A('SMSL', 'SA300', 'integrato', 2, { p4: 80 }, 152.45, 'smsl-sa300'),
    A('SMSL', 'A100', 'integrato', 2, { p4: 80 }, 104.95, 'smsl-a100'),
    A('SMSL', 'DA-9', 'integrato', 2, { p4: 90 }, 262.45, 'smsl-da-9'),
    A('SMSL', 'VMV A2', 'integrato', 2, { p4: 200 }, 999.95, 'smsl-vmv-a2'),
    A('SMSL', 'A50 PRO (2.1)', 'integrato', 2, { p4: 75, psub: 100 }, 99.95, 'smsl-a50-pro', { note: '2.1: canale sub da 100 W' }),
    A('Dayton Audio', 'HTA100 (valvolare)', 'integrato', 2, { p4: 65 }, 479.95, 'dayton-audio-hta100bt', { note: 'ibrido a valvole' }),
    A('Dayton Audio', 'HTA200 (valvolare)', 'integrato', 2, { p4: 100 }, 679.95, 'dayton-audio-hta200', { note: 'ibrido a valvole' }),
    A('Dayton Audio', 'DTA-PRO', 'integrato', 2, { p4: 50 }, 229.95, 'dayton-audio-dta-pro'),
    A('Dayton Audio', 'DTA-100ST', 'integrato', 2, { p4: 45 }, 239.95, 'dayton-audio-dta-100st'),
    A('Dayton Audio', 'DTA-2.1BT2', 'integrato', 2, { p4: 50 }, 149.95, 'dayton-audio-dta-21bt2', { note: 'uscita sub' }),
    A('Dayton Audio', 'DA30', 'integrato', 2, { p4: 15 }, 143.95, 'dayton-audio-da30'),
    A('Monacor', 'SA-100', 'integrato', 2, { p4: 25 }, 169.95, 'monacor-sa-100'),
    A('Dynavox', 'DA-200', 'integrato', 2, { p4: 100 }, 189.95, 'dynavox-208087'),
    A('Dynavox', 'ESA-18 MK', 'integrato', 2, { p4: 75 }, 129.95, 'dynavox-207736'),
    A('Dynavox', 'CS-PA1 MKII', 'integrato', 2, { p4: 30 }, 119.95, 'dynavox-207740'),
    A('Fosi Audio', 'BT10A', 'integrato', 2, { p4: 50 }, 69.95, 'fosi-audio-bt10a'),
    A('Fosi Audio', 'BT20A', 'integrato', 2, { p4: 100 }, 89.95, 'fosi-audio-bt20a'),
    A('Fosi Audio', 'BT20A PRO', 'integrato', 2, { p4: 150, pb: 300 }, 162.95, 'fosi-audio-bt20a-pro', { st4: true }),
    A('Fosi Audio', 'BT20A MAX', 'integrato', 2, { p4: 300 }, 249.95, 'fosi-audio-bt20a-max'),
    A('Fosi Audio', 'V3', 'integrato', 2, { p4: 300 }, 129.95, 'fosi-audio-v3', { note: 'con alimentatore 48 V' }),
    A('Fosi Audio', 'ZA3', 'integrato', 2, { p4: 155, pb: 235, minZ: 2, p2: 155 }, 159.95, 'fosi-audio-za3', { note: 'ingresso bilanciato' }),
    A('Fosi Audio', 'MC101', 'integrato', 2, { p4: 100 }, 99.95, 'fosi-audio-mc101'),
    A('Fosi Audio', 'V1.0G', 'integrato', 2, { p4: 50 }, 54.95, 'fosi-audio-fosi-v10g'),
    A('Fosi Audio', 'BT30D (2.1)', 'integrato', 2, { p4: 50, psub: 100 }, 99.95, 'fosi-audio-bt30d', { note: '2.1: canale sub da 100 W' }),
    A('Fosi Audio', 'BT30D PRO (2.1)', 'integrato', 2, { p4: 165, psub: 350 }, 119.95, 'fosi-audio-bt30d-pro', { note: '2.1: canale sub da 350 W' }),
    A('Nobsound', 'NS-01G PRO', 'integrato', 2, { p4: 50 }, 44.95, 'nobsound-ns-01g-pro'),
    A('Lepai', 'LP-2020TI', 'integrato', 2, { p4: 20 }, 62.95, 'lepai-lp-2020ti'),
    A('miniDSP', 'SHD Power', 'integrato', 2, { p4: 120 }, 1899.95, 'minidsp-shd-power', { note: 'streaming + DSP con Dirac Live' }),
    // finali: solo potenza, vogliono un preamplificatore (o una sorgente con volume) davanti
    A('SMSL', 'PA40', 'finale', 2, { p4: 165 }, 159.95, 'smsl-pa40'),
    A('SMSL', 'AL200', 'finale', 2, { p4: 165 }, 269.95, 'smsl-al200'),
    A('SMSL', 'AL400', 'finale', 2, { p4: 165 }, 299.95, 'smsl-al400'),
    A('SMSL', 'PA200', 'finale', 2, { p4: 400 }, 449.95, 'smsl-smsl-pa200'),
    A('SMSL', 'PA400', 'finale', 2, { p4: 250 }, 549.95, 'smsl-pa400'),
    A('SoundImpress', 'HY252-2CH (Hypex Ncore)', 'finale', 2, { p8: 150, p4: 250, p2: 180, minZ: 2 }, 599.95, 'soundimpress-hy252-2ch'),
    A('SoundImpress', 'HY500-1CH mono (Hypex Ncore)', 'finale', 1, { p4: 500 }, 599.95, 'soundimpress-hy500-1ch', { st4: true }),
    A('Hypex', 'Nilai 500 stereo', 'finale', 2, { p4: 500 }, 1599.95, 'hypex-nilai500-2ch', { st4: true }),
    A('Hypex', 'Nilai 500 mono', 'finale', 1, { p4: 500 }, 1099.95, 'hypex-nilai500-1ch', { st4: true }),
    A('Fosi Audio', 'V3 mono', 'finale', 1, { p4: 240 }, 159.95, 'fosi-audio-v3-mono'),
    A('miniDSP', 'AMP-8 (8 canali)', 'finale', 8, { p4: 300 }, 2899.95, 'minidsp-amp-8'),
    // per subwoofer: piastre da montare sul retro della cassa e amplificatori per sub
    A('Dayton Audio', 'SPA100-D (piastra)', 'sub', 1, { p4: 100 }, 149.95, 'dayton-audio-spa100-d', { piastra: true }),
    A('Dayton Audio', 'SPA250 (piastra)', 'sub', 1, { p8: 156, p4: 252 }, 282.45, 'dayton-audio-spa250', { piastra: true }),
    A('Dayton Audio', 'SPA250DSP (piastra)', 'sub', 1, { p4: 250 }, 438.45, 'dayton-audio-spa250dsp', { piastra: true, note: 'DSP con app' }),
    A('Dayton Audio', 'SPA300-D (piastra)', 'sub', 1, { p4: 300 }, 239.95, 'dayton-audio-spa300-d', { piastra: true }),
    A('Dayton Audio', 'SPA500 (piastra)', 'sub', 1, { p8: 273, p4: 500 }, 574.95, 'dayton-audio-spa500', { piastra: true }),
    A('Dayton Audio', 'SPA1000 (piastra)', 'sub', 1, { p8: 497, p4: 950 }, 699.95, 'dayton-audio-spa1000', { piastra: true }),
    A('Hypex', 'FA251 FusionAmp (piastra)', 'sub', 1, { p4: 250 }, 349.95, 'hypex-fa251', { piastra: true, note: 'DSP' }),
    A('Hypex', 'FA501 FusionAmp (piastra)', 'sub', 1, { p8: 270, p4: 500, p2: 400, minZ: 2 }, 499.95, 'hypex-fa501', { piastra: true, note: 'DSP' }),
    A('Monacor', 'SAM-200D (piastra)', 'sub', 1, { p4: 200 }, 184.95, 'monacor-sam-200d', { piastra: true }),
    A('Monacor', 'SAM-300D (piastra)', 'sub', 1, { p4: 300 }, 249.95, 'monacor-sam-300d', { piastra: true }),
    A('Monacor', 'SAM-500D (piastra)', 'sub', 1, { p4: 500 }, 399.95, 'monacor-sam-500d', { piastra: true }),
    A('Yung International', 'SD300-6 (piastra)', 'sub', 1, { p4: 300 }, 347.95, 'yung-international-sd300-6', { piastra: true }),
    A('Fosi Audio', 'M04 mono', 'sub', 1, { p4: 100 }, 71.95, 'fosi-audio-m04'),
    A('Dayton Audio', 'DTA-100LF', 'sub', 1, { p4: 100 }, 219.95, 'dayton-audio-dta-100lf'),
    A('Dayton Audio', 'SA1000', 'sub', 1, { p4: 1000 }, 749.95, 'dayton-audio-sa1000', { st4: true }),
    A('Dayton Audio', 'SA1000DSP', 'sub', 1, { p4: 1000 }, 1199.95, 'dayton-audio-sa1000dsp', { st4: true, note: 'DSP' }),
    // auto (12 V): potenze RMS a 14,4 V, 1 % di distorsione
    A('Hertz', 'HCP 1D', 'auto', 1, { p4: 380, p2: 700, minZ: 2 }, 265, AG + 'hertz-hcp-1d-automobilinis-mono-garso-sitprintuvas'),
    A('Audison', 'SR 1.500', 'auto', 1, { p4: 500, p2: 800, p1: 1000, minZ: 1 }, 279, AG + 'audison-sr-1-500-automobilinis-mono-garso-stiprintuvas'),
    A('Ground Zero', 'GZHA MINI ONE', 'auto', 1, { p4: 220, p2: 390, p1: 630, minZ: 1 }, 199, AG + '1-kanalo-d-klases-kompaktiskas-garso-stiprintuvas-ground-zero-gzha-mini-one-750w'),
    A('Ground Zero', 'GZHA MINI ONE-K', 'auto', 1, { p4: 340, p2: 600, p1: 1000, minZ: 1 }, 249, AG + '1-kanalo-d-klases-kompaktiskas-garso-stiprintuvas-ground-zero-gzha-mini-one-k-1200w'),
    A('Ground Zero', 'GZFA 1.550D', 'auto', 1, { p4: 185, p2: 280, p1: 350, minZ: 1 }, 139, AG + 'ground-zero-gzfa-1-550d-automobilinis-garso-stiprintuvas'),
    A('Focal', 'FPX 1.1000', 'auto', 1, { p4: 420, p2: 700, p1: 1000, minZ: 1 }, 419, AG + 'd-klases-mono-stiprintuvas-focal-fpx-1-1000'),
    A('Helix', 'M ONE X', 'auto', 1, { p4: 400, p2: 700, p1: 1030, minZ: 1 }, 299, AG + 'garso-stiprintuvas-helix-m-one-x-1180w-pritaikytas-zemu-dazniu-garsiakalbiui'),
    A('Hertz', 'DP 4.300', 'auto', 4, { p4: 60, p2: 85, pb: 170, minZ: 2 }, 179, AG + 'hertz-dp-4-300-4-iu-kanalu-automobilinis-garso-stiprintuvas'),
    A('Audison', 'SR 4.300', 'auto', 4, { p4: 85, p2: 130, pb: 250, minZ: 2 }, 249, AG + 'audison-sr-4-300-4-riu-kanalu-automobilinis-garso-stiprintuvas'),
    A('Helix', 'AMPLIFY 204 DIRECT', 'auto', 4, { p4: 100, p2: 190, pb: 380, minZ: 2 }, 239, AG + 'helix-amplify-204-direct-4-iu-kanalu-automobilinis-garso-stiprintuvas'),
    A('Ground Zero', 'GZFA 4.100', 'auto', 4, { p4: 65, p2: 85, minZ: 2 }, 139, AG + 'ground-zero-gzfa-4-100-automobilinis-garso-stiprintuvas'),
    A('Ground Zero', 'GZHA MINI FOUR', 'auto', 4, { p4: 80, p2: 130, minZ: 2 }, 279, AG + '4-kanalu-d-klases-kompaktiskas-garso-stiprintuvas-gzha-mini-four-640w'),
    A('Pioneer', 'GM-A6704', 'auto', 4, { p4: 60, p2: 95, pb: 190, minZ: 2 }, 279, AG + 'pioneer-pioneer-gm-a6704-garso-stiprintuvas-automobiliui'),
    // preamplificatori
    A('Fosi Audio', 'P4', 'pre', 2, {}, 99.95, 'fosi-audio-fosi-p4'),
    A('Fosi Audio', 'ZP3', 'pre', 2, {}, 221.95, 'fosi-audio-zp3'),
    A('Fosi Audio', 'P3 (valvolare)', 'pre', 2, {}, 89.95, 'fosi-audio-fosi-p3'),
    A('Monacor', 'SLA-35', 'pre', 2, {}, 72.95, 'monacor-sla-35'),
    A('Audiomatica', 'PRE-01', 'pre', 2, {}, 349.95, 'audiomatica-pre-01'),
    A('Arylic', 'S10+ (streaming)', 'pre', 2, {}, 79.95, 'arylic-s10'),
    A('Arylic', 'S50 Pro+ (streaming)', 'pre', 2, {}, 179.95, 'arylic-s50-pro'),
    // DSP: crossover attivo, equalizzazione, ritardi
    A('miniDSP', '2x4 HD', 'dsp', 4, {}, 269.95, 'minidsp-2x4-hd-boxed', { note: '2 ingressi, 4 uscite: un 2 vie stereo attivo' }),
    A('Sure Electronics', 'AA-AP23124 DSP', 'dsp', 2, {}, 69.95, 'sure-electronics-aa-ap23124'),
    A('Sure Electronics', 'AA-AP23125 DSP', 'dsp', 2, {}, 89.95, 'sure-electronics-aa-ap23125')
  ];
  // misure reali (L × A × P mm) dalle schede dei negozi e dei produttori, dicembre 2026; dove mancano restano stimate
  const MISURE = {0:[113,37,120],1:[64,23,116],2:[155,50,185],3:[185,41,208],4:[154,40,188],5:[73,70,188],6:[150,43,165],7:[188,40,154],8:[280,43,255],9:[103,33,134],10:[272,185,167],11:[333,318,168],12:[132,31,127],13:[190,50,139],14:[130,38,152],15:[113,41,140],16:[212,56,250],17:[178,45,167],18:[220,50,230],19:[145,70,180],20:[100,35,130],21:[130,35,100],22:[105,35,166],23:[140,45,148],24:[166,35,105],25:[184,51,155],27:[130,35,100],28:[132,35,118],29:[120,40,160],30:[78,38,70],31:[147,42,120],33:[192,42,185],35:[80,28,126],36:[220,46,175],37:[254,48,242],38:[200,78,191],39:[200,78,191],40:[420,80,300],41:[205,80,300],42:[107,41,142],43:[442,90,336],44:[179,205,54],45:[249,249,127],46:[184,262,60],47:[180,210,60],48:[303,303,133],49:[303,303,133],50:[120,280,55],51:[135,280,55],52:[204,178,80],53:[255,188,90],54:[251,270,90],55:[254,187,64],56:[103,43,57],57:[190,50,140],58:[445,102,330],59:[432,53,231],60:[215,50,190],61:[264,48,155],62:[135,52,210],63:[135,52,322],64:[180,53,277],65:[297,53,132],66:[320,50,154],67:[252,50,166],68:[190,48,155],69:[248,40,114],70:[192,53,337],71:[135,52,210],74:[164,54,239],76:[88,37,103],78:[108,27,72],79:[113,37,120],80:[93,16,119]};
  AMP.forEach((a, i) => { if (MISURE[i]) a.dim = MISURE[i]; });

  // livello di qualità della marca: serve solo a scegliere "il migliore" tra quelli adatti
  const LIVELLO = { Hypex: 3, SoundImpress: 3, miniDSP: 3, Audison: 3, Helix: 3, Focal: 3, Audiomatica: 3, 'Dayton Audio': 2, SMSL: 2, 'Fosi Audio': 2, Arylic: 2, Monacor: 2, 'Yung International': 2, Hertz: 2, 'Ground Zero': 2, Pioneer: 2, Dynavox: 1, Lepai: 1, Nobsound: 1, 'Sure Electronics': 1 };
  const CAVI = [
    { mm2: 1.5, n: 'Cavo rosso/nero ICC 1,5 mm²', eur: 1.99, url: SI + 'icc-icc-15mm-1-meter.html' },
    { mm2: 2.5, n: 'Cavo rosso/nero ICC 2,5 mm²', eur: 2.99, url: SI + 'icc-icc-25mm-1-meter.html' },
    { mm2: 2.5, n: 'QED XT25 2,5 mm²', eur: 8.49, url: SI + 'qed-xt25-1m.html', hi: true },
    { mm2: 4, n: 'QED Reference XT40i 4 mm²', eur: 15.95, url: SI + 'qed-xt40i-1m.html' }
  ];
  const KIT_AUTO = [
    { mm2: 10, fus: 40, n: 'Spectron SPC-P40 (10 mm², fusibile 40 A)', eur: 20, url: AG + 'spectron-spc-p40-laidu-rinkinys-stiprintuvui-10mm' },
    { mm2: 20, fus: 60, n: 'Spectron SPC-P60 (20 mm², fusibile 60 A)', eur: 26, url: AG + 'spectron-spc-p60-laidu-rinkinys-stiprintuvui-20mm' },
    { mm2: 20, n: 'Ground Zero GZPK 20X-II (20 mm²)', eur: 59, url: AG + 'ground-zero-gzpk-20x-ii-laidu-rinkinys' },
    { mm2: 35, fus: 125, n: 'Auto-Connect PWK35CCA (35 mm², fusibile ANL 125 A)', eur: 35, url: AG + 'auto-connect-pwk35cca-automobilinio-stiprintuvo-pajungimo-laidu-komplektas' },
    { mm2: 50, n: 'Ground Zero GZPK 50X-II (50 mm²)', eur: 99, url: AG + 'ground-zero-gzpk-50x-ii-50-mm-kabeliu-rinkinys' }
  ];

  // potenza per canale sul carico dell'altoparlante (W RMS); null se l'amplificatore non regge quel carico
  function potenzaSu(a, z) {
    if (!(z > 0)) z = 8;
    const minZ = a.minZ || (a.tipo === 'auto' ? 2 : 4);
    if (z < minZ * 0.85) return null;
    if (z >= 6) return { w: a.p8 || Math.round((a.p4 || 0) * 0.55), stima: !a.p8 };
    if (z >= 3) return { w: a.p4 || 0, stima: !!a.st4 };
    if (z >= 1.5) return a.p2 ? { w: a.p2, stima: false } : null;
    return a.p1 ? { w: a.p1, stima: false } : null;
  }
  // quante casse: ogni canale ne regge in parallelo finché l'impedenza non scende sotto il suo minimo
  // (4 Ω in casa e 2 Ω in auto quando il negozio non lo dichiara). bassi = usa il canale sub dei 2.1
  function suCanale(a, z, k, bassi) {
    if (bassi && a.psub && a.tipo !== 'sub') return z / k >= 3.4 ? { w: a.psub, stima: false } : null;
    return potenzaSu(a, z / k);
  }
  const canali = (a, bassi) => (bassi && a.psub && a.tipo !== 'sub' ? 1 : a.ch || 1);
  function maxCasse(a, z, bassi) {
    if (a.tipo === 'pre' || a.tipo === 'dsp') return 0;
    let k = 0; while (k < 4 && suCanale(a, z || 8, k + 1, bassi)) k++;
    return Math.min(8, k * canali(a, bassi));
  }
  // potenza che arriva a ogni cassa quando sono n; null se l'amplificatore non le regge
  function potenzaPerCassa(a, z, n, bassi) {
    if (n > maxCasse(a, z, bassi)) return null;
    const k = Math.ceil(n / canali(a, bassi)), r = suCanale(a, z || 8, k, bassi);
    return r && { w: Math.round(r.w / k), stima: r.stima, k, canale: r.w };
  }
  // 1) quanta potenza serve per il volume voluto
  //    SPL = sensibilità + 10·log(P) − 20·log(distanza) + guadagni (stanza, coppia di casse, abitacolo)
  function potenzaNecessaria(o) {
    const sens = o.sens || 87, dist = Math.max(0.5, o.dist || 3);
    const guad = o.uso === 'auto' ? 6 + (o.sub ? 6 : 3) : 3 + (o.sub ? 6 : 3) - Math.max(0, 10 * Math.log10((o.stanza || 20) / 20));
    const margine = 3; // picchi della musica
    const db = o.spl + margine - sens - guad + 20 * Math.log10(o.uso === 'auto' ? 1 : dist);
    return { w: Math.max(1, 10 ** (db / 10)), guad, margine };
  }
  // intervallo ideale di potenza dell'amplificatore per l'altoparlante
  function intervallo(nec, pe) {
    if (pe > 0) return { lo: Math.max(nec * 0.9, pe * 0.5), hi: Math.max(pe * 1.6, nec * 1.2), ideale: Math.min(Math.max(nec * 1.3, pe), pe * 1.5) };
    return { lo: nec * 0.9, hi: nec * 4, ideale: nec * 1.6 };
  }
  function giudizio(w, iv, pe) {
    if (w == null) return { k: 'no', t: 'non regge l\'impedenza', v: 0 };
    if (w < iv.lo * 0.7) return { k: 'debole', t: 'troppo debole', v: 1 };
    if (w < iv.lo) return { k: 'quasi', t: 'appena sufficiente', v: 2 };
    if (pe > 0 && w > pe * 2.2) return { k: 'forte', t: 'troppo potente: attento al volume', v: 2 };
    return { k: 'ok', t: 'adatto', v: 3 };
  }
  // 2) volume massimo per frequenza: limite dell'amplificatore, della bobina (calore) e della corsa del cono (Xmax)
  function volumeMassimo(o) {
    const { d, curva, tipo, fb, pAmp, pe, dist } = o, r = Math.max(1, dist || 1);
    const out = [];
    for (let i = 0; i <= 120; i++) {
      const f = 15 * Math.pow(1000 / 15, i / 120);
      let rel = 0;
      if (curva && curva.length) { if (f <= curva[curva.length - 1][0]) { const j = curva.findIndex(p => p[0] >= f); rel = curva[Math.max(0, j)][1]; } }
      const s1 = (d.spl || 87) + rel - 20 * Math.log10(r);
      const amp = pAmp ? s1 + 10 * Math.log10(pAmp) : null;
      const term = pe ? s1 + 10 * Math.log10(pe) : null;
      // pistone che sposta Sd·Xmax: p = ρ·ω²·Sd·x / (2π·r)
      let xl = null;
      if (d.sd && d.xmax) {
        const p = 1.2 * (2 * Math.PI * f) ** 2 * (d.sd / 1e4) * (d.xmax / 1000) / (2 * Math.PI * r) / Math.SQRT2;
        xl = 20 * Math.log10(p / 2e-5);
        if (tipo === 'reflex' || tipo === 'radiatore') xl -= 20 * Math.log10(Math.max(0.1, Math.abs(1 - (fb / f) ** 2)));
        if (tipo === 'passabanda' || tipo === 'doppio') xl += 6;
        if (tipo === 'dipolo' && o.giro) xl += 20 * Math.log10(Math.max(0.05, 2 * Math.abs(Math.sin(Math.PI * f * o.giro / 343))));
        if (tipo === 'labirinto') xl += f < fb ? -20 * Math.log10(Math.max(1, (fb / f) ** 2)) : 3;
      }
      const lim = [amp, term, xl].filter(v => v != null), max = lim.length ? Math.min(...lim) : null;
      out.push({ f, amp, term, xl, max, chi: max == null ? '' : max === xl ? 'cono' : max === term ? 'bobina' : 'amplificatore' });
    }
    return out;
  }
  // 3) cavo per le casse: resistenza dei due fili sotto il 4 % dell'impedenza
  function cavo(lung, z) {
    const serve = 2 * Math.max(1, lung) * 0.0175 / (0.04 * Math.max(2, z || 8));
    const c = CAVI.filter(x => !x.hi).find(x => x.mm2 >= serve) || CAVI[CAVI.length - 1];
    return { serve: +serve.toFixed(2), c, perdita: +(20 * Math.log10(1 + 2 * lung * 0.0175 / c.mm2 / (z || 8))).toFixed(2), alt: CAVI.find(x => x.hi) };
  }
  // 4) auto: corrente, fusibile e sezione del cavo di alimentazione (fino a 5 m)
  function alimentazioneAuto(wTot, classeD) {
    const I = wTot / (14.4 * (classeD === false ? 0.5 : 0.8));
    const fus = [30, 40, 50, 60, 80, 100, 125, 150, 200, 250].find(x => x >= I * 1.2) || 300;
    const mm2 = fus <= 40 ? 10 : fus <= 80 ? 20 : fus <= 150 ? 35 : 50;
    const kit = KIT_AUTO.find(k => k.mm2 >= mm2 && (!k.fus || k.fus >= fus)) || KIT_AUTO[KIT_AUTO.length - 1];
    return { I: Math.round(I), fus, mm2, kit };
  }
  const api = { AMP, LIVELLO, CAVI, KIT_AUTO, potenzaSu, maxCasse, potenzaPerCassa, potenzaNecessaria, intervallo, giudizio, volumeMassimo, cavo, alimentazioneAuto };
  if (typeof module !== 'undefined') module.exports = api; else g.Amp = api;
})(this);
