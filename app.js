/* Interfaccia del Progettista casse. Usa Calc (calc.js) e three.js. */
{
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const n0 = v => Math.round(v).toLocaleString('it-IT');
const n1 = v => (Math.round(v * 10) / 10).toLocaleString('it-IT');
const n2 = v => (Math.round(v * 100) / 100).toLocaleString('it-IT');
const eur = v => '€ ' + Math.round(v).toLocaleString('it-IT', { useGrouping: 'always' });
const eur2 = v => '€ ' + v.toFixed(2).replace('.', ',');

const DRIVER_BASE = [
  { nome: 'Scan-Speak 10F/8424G00', ruolo: 'full', fs: 90, qts: 0.37, qes: 0.41, vas: 2.1, sd: 36, xmax: 2.6, dout: '', cut: '', prof: '', nViti: '', dViti: '', cViti: '', z: 8, re: 5.8, le: 0.25, spl: 87.6, vd: 0.05 },
  { nome: 'Focal 46 KX 4', ruolo: 'sub', fs: 29.4, qts: 0.345, qes: 0.37, vas: 206.31, sd: 1320, xmax: 10, dout: 475, cut: 428, prof: 223.5, nViti: 8, dViti: 7, cViti: 454, z: 4, re: '', le: '', spl: '', vd: '' }
];
const CAMPI_D = ['nome', 'ruolo', 'fs', 'qts', 'qes', 'vas', 'sd', 'xmax', 'dout', 'cut', 'prof', 'nViti', 'dViti', 'cViti', 'z', 're', 'le', 'spl', 'watt', 'vd', 'prezzo', 'scheda', 'pagina', 'acquista', 'diam'];

const DEF = {
  drv: Object.assign({}, DRIVER_BASE.find(d => d.nome === 'Focal 46 KX 4')), tipo: 'reflex', radConf: 'uno', radVas: '', suono: 'bilanciato', prop: 'aurea', orient: 'verticale', posDrv: 'centro', t: '19', portaTipo: 'slot', nTubi: '1',
  wFisso: '', hFisso: '', dFisso: '', modoMis: 'spazio', doppio: true, rinforzo: true, vbMan: '', fbMan: '', vmax: 17, terminale: 60, lastra: '2800x2070', kerf: 4,
  materiale: 'poliestere', xoModo: 'sub', xoFc: 2500, xoFc1: 400, xoOrd: 'lr2', midNome: '', midZ: 8, midSpl: 88, midDout: 130, midCut: 100, midProf: 65, midRe: '', midQts: '', midVas: '', midSd: '', twZ: 6, twSpl: 90, twDout: 100, twCut: 75, esploso: 0, esplXo: 0.3, esplAmp: 0, vista3: 'cassa', ampUso: '', ampSpl: 'forte', ampStanza: 20, ampDist: 3, cavoL: '', ampConf: 'integrato', ampTipo: 'adatti', ampMarca: '', ampPmin: '', ampEmax: '', ampOrd: 'migliore', ampSel: '', preSel: '', fullHp: 'lr2', fullFc: '', bsc: true, bscDb: '4', zobelFull: true, xoFullV: 1, camere: false, impila: false, adattaSp: true, ottimizza: true, attacchi: 'vaschetta',
  vis: { mdf: true, spk: true, imb: true, xo: true }, vista: 'pieno',
  sezione: 'sub', subUso: 'auto', subFiltro: 'attivo', subFc: 80, subN: 1, subConf: 'affiancati', subColl: 'auto', comp: [], compSel: 0, subDrv: null,
  finEff: 'rovere', finCol: '#d3bb94', finLuc: 'satinato', frDiv: true, frEff: 'tinta', frCol: '#dd5326', frLuc: 'satinato'
};
// Finiture esterne: effetto (disegno), colore di base suggerito
const FINITURE = {
  tinta: { nome: 'Tinta unita', col: '#1d1b19' },
  rovere: { nome: 'Venatura rovere', col: '#b8915c' },
  noce: { nome: 'Noce', col: '#6b4423' },
  ciliegio: { nome: 'Ciliegio', col: '#9a4f2c' },
  wenge: { nome: 'Wengé', col: '#3a2a20' },
  acero: { nome: 'Acero chiaro', col: '#dcc39a' },
  ebano: { nome: 'Ebano macassar (rigato)', col: '#2b1d14' },
  radica: { nome: 'Radica', col: '#8a5a33' },
  zebrano: { nome: 'Zebrano', col: '#c9a66b' },
  carbonio: { nome: 'Fibra di carbonio', col: '#222426' },
  martellato: { nome: 'Martellato metallico', col: '#5b6670' },
  pietra: { nome: 'Effetto pietra / granito', col: '#7c7a76' }
};
const PRESET_COL = ['#dd5326', '#d3bb94', '#3f7c8c', '#1d1b19', '#f2efe8', '#8f1d1d', '#1f3a5f', '#2f4a32', '#6b4423', '#b8915c', '#c0c3c6'];
let S = JSON.parse(JSON.stringify(DEF));
const LS = 'progettista-casse-v1';
try { const s = JSON.parse(localStorage.getItem(LS)); if (s && s.drv) { const nuovoStato = !('sezione' in s); S = Object.assign(S, s, { drv: Object.assign({}, DEF.drv, s.drv) }); if (nuovoStato) migraSezioni();
  // nuovo aspetto (dic 2026): solo chi non aveva mai cambiato la finitura prende quella nuova; la cassa parte montata
  if (!s.stile2) { if (s.finEff === 'noce' && s.finCol === '#6b4423' && !s.frDiv) ['finEff', 'finCol', 'finLuc', 'frDiv', 'frEff', 'frCol', 'frLuc'].forEach(k => { S[k] = DEF[k]; }); S.esploso = 0; S.stile2 = 1; } } } catch (e) {}
// dal 25 dic 2026 i full range hanno sempre un crossover di partenza (passa alto + baffle step + Zobel)
if (S.xoFullV !== 1) Object.assign(S, { fullHp: 'lr2', bsc: true, bscDb: S.bscDb || '4', zobelFull: true, xoFullV: 1 });
// Stati salvati prima delle sezioni: il sub resta nella sezione sub, il resto diventa una lista di componenti
function migraSezioni() {
  if (S.xoModo === 'sub') { S.sezione = 'sub'; return; }
  S.sezione = 'comp';
  const low = Object.assign({}, S.drv), r = low.ruolo === 'full' ? 'full' : 'woofer';
  S.comp = [{ ruolo: r, d: low }];
  if (S.xoModo === '3vie') S.comp.push({ ruolo: 'mid', d: { nome: S.midNome || 'Midrange', ruolo: 'mid', z: S.midZ, spl: S.midSpl, dout: S.midDout, cut: S.midCut, prof: S.midProf, re: S.midRe, qts: S.midQts, vas: S.midVas, sd: S.midSd } });
  if (S.xoModo === '2vie' || S.xoModo === '3vie') S.comp.push({ ruolo: 'tweeter', d: { nome: S.twNome || 'Tweeter', ruolo: 'tweeter', z: S.twZ, spl: S.twSpl, dout: S.twDout, cut: S.twCut } });
  S.compSel = 0;
}

let libUtente = [];
try { libUtente = JSON.parse(localStorage.getItem(LS + '-drv')) || []; } catch (e) {}

const num = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : 0; };
let P = null; // progetto corrente
let CONTO = false; // true = calcolo progetto e costi senza toccare la pagina
let J_AMP = null, G_PRIMA = null; // com'era il progetto prima di seguire il consiglio
const RISERVA = 0.3; // sui prezzi stimati tengo da parte il 30 %
const ELENCHI = {};
const TIPI_G = [['chiusa', 'Chiusa'], ['reflex', 'Aperta con condotto'], ['radiatore', 'Radiatore passivo'], ['labirinto', 'Labirinto'], ['passabanda', 'Passa banda'], ['dipolo', 'Aperta dietro']];
const NOMI_T = { reflex: 'cassa aperta con condotto', chiusa: 'cassa chiusa', radiatore: 'cassa con radiatore passivo', labirinto: 'cassa a labirinto', passabanda: 'cassa passa banda', dipolo: 'cassa aperta dietro (dipolo)' };
const spesaDi = x => { const m = S.gBudM || 'tutto'; return m === 'casse' ? x.casse : m === 'amp' ? x.amp : x.tot; };
const cautaDi = x => spesaDi(x) + ((S.gBudM || 'tutto') === 'amp' ? 0 : x.riserva); // con il margine sui prezzi stimati
const SCENDI = { torre: ['scaffale', 'scrivania'], scaffale: ['scrivania'], top: [], centrale: [], pianale: [], sub: [], chitarra: [], basso: [], scrivania: [] };
let SOL = { k: '', sol: null }, solTimer = 0;
const RISPOSTE = ['gUso', 'gCassa', 'gMus', 'gTipo', 'gN', 'gBud', 'gBudM', 'gBudQ', 'gMar'];
let camTimer = 0, ATTESA = false; // ATTESA = una risposta è cambiata e la cassa si sta rifacendo
const eurT = v => eur(v < 100 ? Math.round(v) : Math.round(v / 5) * 5);
const NOME_MAR = { sub: 'subwoofer', woofer: 'woofer', mid: 'midrange', tweeter: 'tweeter', full: 'full range', coax: 'coassiale' };
const QUOTE_VIE = { 1: [1], 2: [0.62, 0.38], 3: [0.5, 0.25, 0.25] }, SUB_D = { auto: [250, 310], casa: [250, 310], ht: [300, 390], pro: [380, 470] };
const nGuida = c => Math.max(1, (S.gFatto === 'si' && S.gEff && S.gEff.n) || num(S.gN) || c.f.casse), quotaCasse = c => Math.min(0.9, Math.max(0.3, (num(S.gBudQ) || (c.cassa === 'sub' ? 60 : 70)) / 100));
const eurC = v => eur(v < 100 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10); // cifre stimate: arrotondate
const ambitoDi = c => c.uso === 'ht' && c.cassa !== 'sub' ? 'casa' : c.uso; // in home theater torri e centrale usano gli stessi altoparlanti dell'Hi-Fi
window.__P = () => P;

function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2200 + Math.max(0, m.length - 40) * 40); }
function salva() { try { localStorage.setItem(LS, JSON.stringify(S)); } catch (e) {} }

// ---------- Form ----------
function riempiForm() {
  CAMPI_D.forEach(k => { const el = $('d_' + k); if (el) el.value = S.drv[k] ?? ''; });
  document.querySelectorAll('[data-k]').forEach(el => {
    const k = el.dataset.k;
    if (el.type === 'checkbox') el.checked = !!S[k]; else el.value = S[k] ?? '';
  });
  $('esploso').value = S.esploso;
  document.querySelectorAll('[data-vis]').forEach(el => { el.checked = S.vis[el.dataset.vis] !== false; });
  document.querySelectorAll('#vistaModo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.vista));
  $('ottimizzaL').hidden = S.modoMis !== 'esatte'; $('adattaSpL').hidden = S.modoMis !== 'esatte';
  frUI();
  aggiornaLibreria();
}
// ---------- Archivio altoparlanti ----------
const TIPI = { sub: 'Subwoofer', woofer: 'Woofer', mid: 'Midrange', tweeter: 'Tweeter', full: 'Full range', coax: 'Coassiale' };
const ARCHIVIO = (() => {
  const C = window.DRIVER_DB_CAMPI || [], out = [];
  (window.DRIVER_DB || []).forEach(r => {
    const o = {}; C.forEach((k, i) => { o[k] = r[i] || ''; });
    o.nome = o.marca + ' ' + o.modello; o.ruolo = o.tipo === 'sub' ? 'sub' : o.tipo === 'full' || o.tipo === 'coax' ? 'full' : 'woofer';
    out.push(o);
  });
  return out;
})();
const tipoBase = d => (S.tipoFix && S.tipoFix[d.nome]) || d.tipo || d.ruolo || 'woofer';
const AMBITI = { casa: 'casa', ht: 'home theater', auto: 'auto', pro: 'pro', strumenti: 'chitarra/basso' };
function tuttiDriver() {
  return [...DRIVER_BASE.map(d => Object.assign({ marca: d.nome.split(' ')[0], tipo: d.ruolo, ambiti: d.ruolo === 'sub' ? 'auto|casa|ht' : 'casa' }, d)),
    ...libUtente.map(d => Object.assign({ marca: 'I miei driver', tipo: d.ruolo, ambiti: 'casa|ht|auto|pro' }, d)), ...ARCHIVIO];
}
let LISTA = [];
function riempiMarche() {
  const fa = $('fAmbito').value, prima = $('fMarca').value;
  const m = [...new Set(tuttiDriver().filter(d => !fa || String(d.ambiti).split('|').includes(fa)).map(d => d.marca))].sort((a, b) => a.localeCompare(b));
  $('fMarca').innerHTML = '<option value="">Tutte (' + m.length + ')</option>' + m.map(x => `<option${x === prima ? ' selected' : ''}>${esc(x)}</option>`).join('');
  const tw = ARCHIVIO.filter(d => d.tipo === 'tweeter');
  $('twLib').innerHTML = '<option value="">Scegli un tweeter (' + tw.length + ')…</option>' + tw.map((d, i) => `<option value="${i}">${esc(d.nome)}${d.z ? ' · ' + d.z + ' Ω' : ''}${d.spl ? ' · ' + d.spl + ' dB' : ''}</option>`).join('');
  $('twLib').onchange = e => { const d = tw[+e.target.value]; if (d) usaTweeter(d); };
  const mi = ARCHIVIO.filter(d => d.tipo === 'mid' || (d.tipo === 'full' && num(d.sd) < 90) || (d.tipo === 'woofer' && num(d.sd) && num(d.sd) <= 60));
  $('midLib').innerHTML = '<option value="">Scegli un midrange (' + mi.length + ')…</option>' + mi.map((d, i) => `<option value="${i}">${esc(d.nome)} · ${TIPI[d.tipo]}${diametroTesto(d) ? ' ' + diametroTesto(d) : ''}</option>`).join('');
  $('midLib').onchange = e => { const d = mi[+e.target.value]; if (d) usaMid(d); };
}
function diametroTesto(d) {
  const mm = num(d.diam) || (num(d.sd) ? 2 * Math.sqrt(num(d.sd) / Math.PI) * 10 * 1.12 : 0);
  return mm ? (mm >= 60 ? Math.round(mm / 25.4 * 2) / 2 + '"' : Math.round(mm) + ' mm') : '';
}
function linkDriver() {
  // solo link diretti al modello scelto: se non ce ne sono, non si mostra niente
  const d = S.drv, el = $('drvLinks'); if (!el) return;
  const ok = u => /^https?:\/\//.test(String(u || '')) ? String(u) : '';
  const sch = ok(d.scheda), pag = ok(d.pagina), acq = ok(d.acquista);
  const a = (h, t) => `<a href="${esc(h)}" target="_blank" rel="noopener">${t}</a>`;
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const L = [];
  if (sch) L.push(a(sch, /\.pdf($|\?)|\/pdf\//i.test(sch) ? 'Scheda tecnica (PDF)' : 'Scheda tecnica'));
  if (pag && pag !== acq) L.push(a(pag, 'Pagina del produttore'));
  if (acq) L.push(a(acq, 'Compra su ' + host(acq)));
  el.innerHTML = d.nome && L.length ? `<b>${esc(d.nome)}</b>` + L.join('') : '';
  el.hidden = !el.innerHTML;
}
function aggiornaLibreria() {
  linkDriver();
  const fm = $('fMarca').value, ft = $('fTipo').value, fa = $('fAmbito').value, q = $('fTesto').value.toLowerCase().replace(',', '.').split(/\s+/).filter(Boolean);
  const tutti = tuttiDriver();
  LISTA = tutti.map((d, i) => i).filter(i => {
    const d = tutti[i];
    if (fm && d.marca !== fm) return false;
    if (fa && !String(d.ambiti).split('|').includes(fa)) return false;
    if (ft && tipoBase(d) !== ft && !(ft === 'woofer' && d.ruolo === 'woofer' && !d.tipo)) return false;
    if (q.length) { const t = (d.nome + ' ' + (TIPI[tipoBase(d)] || '') + ' ' + diametroTesto(d)).toLowerCase(); if (!q.every(w => t.includes(w))) return false; }
    return true;
  });
  const max = 400, cur = tutti.findIndex(d => d.nome === S.drv.nome);
  $('fConta').textContent = `${LISTA.length} altoparlanti trovati${LISTA.length > max ? `, ne mostro ${max}: restringi con marca, tipologia o codice` : ''}`;
  $('libreria').innerHTML = `<option value="">Scegli l'altoparlante…</option>` + LISTA.slice(0, max).map(i => { const d = tutti[i];
    return `<option value="${i}"${i === cur ? ' selected' : ''}>${esc(d.nome)} · ${TIPI[tipoBase(d)] || ''}${diametroTesto(d) ? ' ' + diametroTesto(d) : ''}${d.fs ? ' · Fs ' + d.fs : ''}${d.ambiti ? ' · ' + String(d.ambiti).split('|').map(a => AMBITI[a]).join('/') : ''}</option>`; }).join('');
  const sel = cur >= 0 ? tutti[cur] : null;
  $('tipoFixL').hidden = !sel; if (sel) $('tipoFix').value = tipoBase(sel);
}
['fMarca', 'fTipo'].forEach(id => $(id).addEventListener('change', aggiornaLibreria));
$('fAmbito').addEventListener('change', () => { riempiMarche(); aggiornaLibreria(); });
$('tipoFix').addEventListener('change', e => {
  const tutti = tuttiDriver(), d = tutti.find(x => x.nome === S.drv.nome); if (!d) return;
  S.tipoFix = Object.assign({}, S.tipoFix, { [d.nome]: e.target.value }); salva(); aggiornaLibreria();
  toast(`${d.nome}: ora è ${TIPI[e.target.value].toLowerCase()}`);
});
$('fTesto').addEventListener('input', aggiornaLibreria);
function usaMid(d) {
  S.midNome = d.nome; S.midZ = num(d.z) || 8; S.midSpl = num(d.spl) || 88;
  const st = num(d.sd) ? stimaMontaggio(num(d.sd)) : null;
  S.midDout = Math.round(num(d.dout) || (st ? st.dout : 130)); S.midCut = Math.round(num(d.cut) || (st ? st.cut : 100)); S.midProf = Math.round(num(d.prof) || (st ? st.prof : 65));
  S.midRe = num(d.re) || ''; S.midQts = num(d.qts) || ''; S.midVas = num(d.vas) || ''; S.midSd = num(d.sd) || '';
  S.xoModo = '3vie'; if (num(S.xoFc) < 1500) S.xoFc = 3000;
  riempiForm(); ricalcola(); toast(`${d.nome} impostato come mid del 3 vie`);
}
function usaTweeter(d) {
  S.twZ = num(d.z) || 6; if (num(d.spl)) S.twSpl = num(d.spl);
  const de = num(d.diam) || 26;
  S.twDout = Math.round(num(d.dout) || Math.max(de * 3.4, 90)); S.twCut = Math.round(num(d.cut) || Math.max(de * 2.6, 60)); S.twNome = d.nome;
  if (S.xoModo !== '2vie' && S.xoModo !== '3vie') S.xoModo = '2vie';
  riempiForm(); ricalcola(); toast(`${d.nome} impostato come tweeter del 2 vie`);
}
// dati di un altoparlante dell'archivio pronti per il progetto
function daArchivio(d, ruoloC) {
  const nuovo = Object.assign({}, DEF.drv);
  CAMPI_D.forEach(k => { nuovo[k] = d[k] != null && d[k] !== 0 ? d[k] : ''; });
  nuovo.nome = d.nome; nuovo.ruolo = ruoloC || d.ruolo || 'woofer';
  const manca = ['fs', 'qts', 'qes', 'vas', 'sd'].filter(k => !num(nuovo[k]));
  nuovo.xmaxStimato = false;
  if (!num(nuovo.xmax) && num(nuovo.sd)) { nuovo.xmax = Math.round(Math.min(12, Math.max(0.8, Math.sqrt(num(nuovo.sd)) * 0.15)) * 10) / 10; nuovo.xmaxStimato = true; }
  return { nuovo, manca };
}
const diamMm = d => num(d.diam) || (num(d.sd) ? 2 * Math.sqrt(num(d.sd) / Math.PI) * 10 * 1.12 : 0);
// prezzo: quello scritto nella casella (0 = ce l'ho già), poi quello letto in negozio, altrimenti una stima
function prezzoDi(d, ruolo) {
  d = d || {}; const t = String(d.prezzo == null ? '' : d.prezzo).trim(); if (t !== '' && isFinite(parseFloat(t.replace(',', '.')))) return { eur: num(t), come: 'tuo' };
  const x = Prezzi.di(d, diamMm(d), ruolo || d.ruolo); return { eur: x.eur, come: x.vero ? 'visto' : 'stimato', dove: x.dove };
}
// altoparlanti adatti alla cassa consigliata: tipo, uso, misura e parametri giusti. v = quanto si allontana dall'ideale
function adattiA(ruolo, uso, dd, tipo) {
  const key = [ruolo, uso, dd, tipo].join('|'); if (ELENCHI[key]) return ELENCHI[key];
  const [a, b] = dd || [0, 9999], c = (a + b) / 2, qi = { chiusa: 0.5, dipolo: 0.75, labirinto: 0.4, passabanda: 0.4 }[tipo] || 0.35, dati = d => ['fs', 'qts', 'qes', 'vas', 'sd'].every(k => num(d[k]));
  const voto = d => { const m = diamMm(d); return (num(d.dout) && num(d.cut) ? 0 : 2) + (d.acquista ? 0 : 1.2) + (num(d.xmax) ? 0 : 1) + (num(d.spl) ? 0 : 1) + (uso && !String(d.ambiti).split('|').includes(uso) ? 3 : 0) + (ruolo === 'tweeter' ? Math.abs(m - 26) / 5 : Math.abs(m - c) / (b - a || 1) * 2 + Math.abs(num(d.qts) - (ruolo === 'mid' ? 0.45 : qi)) * 6) + ([4, 6, 8].includes(num(d.z)) ? 0 : 1); };
  return ELENCHI[key] = ARCHIVIO.filter(d => tipoBase(d) === ruolo && (ruolo === 'tweeter' ? num(d.spl) && num(d.z) && !/horn|tromba/i.test(d.nome) : dati(d) && diamMm(d) >= a * 0.95 && diamMm(d) <= b * 1.05)).map(d => { const z = prezzoDi(d, ruolo); return { d, v: voto(d), eur: z.eur, caut: z.come === 'stimato' ? z.eur * (1 + RISERVA) : z.eur, vero: z.come !== 'stimato', amb: !uso || String(d.ambiti).split('|').includes(uso), marca: d.marca || '' }; }).sort((x, y) => x.v - y.v);
}
// il migliore dell'elenco; con un prezzo massimo il migliore che ci sta, se non ce n'è il più economico tra quelli adatti
function diPartenza(ruolo, uso, dd, tipo, max, marca) {
  let L = adattiA(ruolo, uso, dd, tipo); if (marca) L = L.filter(x => x.marca === marca); if (!L.length) return null; let s = L[0];
  if (max != null) { if (L.some(x => x.amb)) L = L.filter(x => x.amb); s = L[0]; const vm = L[0].v + (marca ? 7 : 4.5), A = L.filter(x => x.v <= vm), M = A.filter(x => x.caut <= max), k = x => x.v + (x.vero ? 0 : 2) + Math.log(Math.max(1, max) / x.caut) * 1.8; s = M.length ? M.reduce((p, x) => k(x) < k(p) ? x : p) : A.reduce((p, x) => x.caut < p.caut ? x : p); }
  const d = daArchivio(s.d, ruolo).nuovo; if (ruolo !== 'tweeter' && num(d.sd) && (!num(d.dout) || !num(d.cut) || !num(d.prof))) { const st = stimaMontaggio(num(d.sd)); Object.keys(st).forEach(k => { if (!num(d[k])) { d[k] = st[k]; d.stimato = true; } }); }
  d.messo = 1; return d; // messo = proposto dall'app, si può sostituire
}
$('libreria').addEventListener('change', e => {
  const tutti = tuttiDriver(), d = tutti[+e.target.value];
  if (!d) return;
  let ruoloC = null;
  if (S.sezione === 'sub') {
    if (['tweeter', 'mid'].includes(tipoBase(d))) { toast('In "Solo sub" scegli un subwoofer o un woofer. Per tweeter e mid usa "Altoparlanti e vie".'); aggiornaLibreria(); return; }
  } else {
    ruoloC = tipoBase(d) === 'sub' ? 'woofer' : tipoBase(d);
    const altro = S.comp.findIndex((c, i) => i !== S.compSel && (c.ruolo === ruoloC || (BASSI.includes(ruoloC) && BASSI.includes(c.ruolo))));
    if (altro >= 0) { toast(`Nella lista c'è già un ${RUOLI[S.comp[altro].ruolo].toLowerCase()}: modifica quella scheda o toglila`); aggiornaLibreria(); return; }
    S.comp[S.compSel].ruolo = ruoloC;
  }
  const { nuovo, manca } = daArchivio(d, ruoloC);
  S.drv = nuovo; S.vbMan = ''; S.fbMan = '';
  if (ruoloC !== 'tweeter') { S.wFisso = S.hFisso = S.dFisso = ''; }
  S.drv.stimato = false; if (ruoloC !== 'tweeter') controllaMontaggio();
  if (S.sezione === 'comp') S.comp[S.compSel].d = S.drv;
  riempiForm(); ricalcola();
  S.drv.scelto = 1; if (S.gMar) delete S.gMar[S.sezione === 'sub' ? 'sub' : ruoloC]; if (S.gFatto === 'si') { if (!manca.length) riottimizza(); else if (ruoloC !== 'tweeter' || !num(d.z)) { S.gNota = `${esc(d.nome)}: nella scheda mancano ${manca.join(', ')}. Scrivili nella sua casella o scegli un altro modello: senza non posso calcolare cassa e costi.`; S.gNotaG = 'no'; S.gMin = 0; guidaUI(); } else riottimizza(); }
  toast(manca.length ? `${d.nome}: mancano ${manca.join(', ')} nella scheda, inseriscili a mano` : d.nome + ' caricato' + (nuovo.xmaxStimato ? ' (Xmax stimato)' : ''));
});
$('nuovoDrv').addEventListener('click', () => {
  const r = S.sezione === 'comp' ? S.comp[S.compSel].ruolo : 'sub';
  S.drv = vuoto(r);
  if (S.sezione === 'comp') S.comp[S.compSel].d = S.drv;
  S.vbMan = S.fbMan = ''; if (r !== 'tweeter') S.wFisso = S.hFisso = S.dFisso = '';
  riempiForm(); $('d_nome').focus();
  $('avvisi').innerHTML = `<div class="warn">${r === 'tweeter' ? 'Scrivi nome, impedenza Z, SPL e, in "Misure di montaggio ed elettriche", Ø esterno e Ø foro del tweeter.' : 'Scrivi nome e parametri del nuovo altoparlante: servono almeno Fs, Qts, Qes, Vas, Sd e Xmax.'}</div>`;
  if (r === 'tweeter') document.querySelector('#formDrv details.more').open = true;
});
$('salvaDrv').addEventListener('click', () => {
  if (!S.drv.nome) { toast('Dai un nome al driver'); return; }
  libUtente = libUtente.filter(d => d.nome !== S.drv.nome).concat([Object.assign({}, S.drv)]);
  try { localStorage.setItem(LS + '-drv', JSON.stringify(libUtente)); } catch (e) {}
  riempiMarche(); aggiornaLibreria(); toast('Driver salvato in questo browser');
});
function suInput(e) {
  const el = e.target;
  if ((el.id === 'prop' || el.id === 'orient') && S.modoMis === 'esatte' && S.wFisso && S.hFisso && S.dFisso) {
    S.wFisso = S.hFisso = S.dFisso = ''; ['wFisso', 'hFisso', 'dFisso'].forEach(k => { $(k).value = ''; });
    toast(el.id === 'orient' ? 'Misure tornate automatiche per girare la cassa' : 'Misure tornate automatiche per seguire la proporzione');
  }
  if (el.dataset.d) {
    S.drv[el.dataset.d] = el.value; delete S.drv.messo; if (S.drv.nome) S.drv.scelto = 1;
    if (el.dataset.d === 'nome') aggiornaLibreria();
    if (['dout', 'cut', 'prof', 'nViti', 'dViti', 'cViti'].includes(el.dataset.d)) S.drv.stimato = false;
    if (el.dataset.d === 'sd' && controllaMontaggio()) {
      ['dout', 'cut', 'prof', 'nViti', 'dViti', 'cViti'].forEach(k => { $('d_' + k).value = S.drv[k]; });
      toast('Misure di montaggio stimate da Sd: controllale');
    }
  }
  else if (el.dataset.k) S[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
  else return;
  if (el.dataset.d === 'ruolo') {
    if (S.sezione === 'sub') { if (!['sub', 'woofer'].includes(el.value)) { S.drv.ruolo = 'sub'; el.value = 'sub'; toast('In "Solo sub" il ruolo è subwoofer o woofer'); } }
    else {
      const r = el.value === 'sub' ? 'woofer' : el.value;
      const altro = S.comp.findIndex((c, i) => i !== S.compSel && (c.ruolo === r || (BASSI.includes(r) && BASSI.includes(c.ruolo))));
      if (altro >= 0) { el.value = S.comp[S.compSel].ruolo; S.drv.ruolo = el.value; toast(`Nella lista c'è già un ${RUOLI[S.comp[altro].ruolo].toLowerCase()}`); }
      else { S.comp[S.compSel].ruolo = r; S.drv.ruolo = r; }
    }
  }
  ricalcola();
}
$('form').addEventListener('input', suInput);
$('formDrv').addEventListener('input', suInput);
$('formDrv').addEventListener('submit', e => e.preventDefault());
document.querySelectorAll('section [data-k], #spazio [data-k], #finituraBox [data-k], #sezioneBox [data-k]').forEach(el => el.addEventListener(el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input', () => {
  S[el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value;
  if (/^(fin|fr)[A-Z]/.test(el.dataset.k)) {
    if (el.dataset.k === 'finEff') { S.finCol = FINITURE[S.finEff].col; $('finCol').value = S.finCol; }
    if (el.dataset.k === 'frEff') { S.frCol = FINITURE[S.frEff].col; $('frCol').value = S.frCol; }
    finituraCambiata(); return;
  }
  if (el.dataset.k === 'materiale') document.querySelectorAll('[data-k=materiale]').forEach(x => { x.value = S.materiale; });
  // con le misure esatte, girare la cassa scambia larghezza e altezza
  if (el.dataset.k === 'orient' && S.modoMis === 'esatte' && num(S.wFisso) && num(S.hFisso) && (S.orient === 'orizzontale') === (num(S.hFisso) > num(S.wFisso))) {
    [S.wFisso, S.hFisso] = [S.hFisso, S.wFisso]; $('wFisso').value = S.wFisso; $('hFisso').value = S.hFisso;
    toast(`Cassa girata: ${S.wFisso} × ${S.hFisso} × ${S.dFisso} mm`);
  }
  if (el.dataset.k === 'prop' && S.modoMis === 'esatte' && S.wFisso && S.hFisso && S.dFisso) {
    S.wFisso = S.hFisso = S.dFisso = ''; ['wFisso', 'hFisso', 'dFisso'].forEach(k => { $(k).value = ''; });
    toast('Misure tornate automatiche per seguire la proporzione');
  }
  ricalcola();
  if (el.dataset.k === 'orient' && P && (S.orient === 'orizzontale') !== (P.ext.W > P.ext.H))
    toast(S.modoMis === 'esatte' ? 'Con le misure esatte che hai scritto la cassa resta così: cambia larghezza e altezza' : 'Con le misure massime che hai scritto la cassa non può girarsi: allarga lo spazio');
}));
$('form').addEventListener('submit', e => e.preventDefault());
$('subN').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; S.subN = +b.dataset.v; ricalcola(); });
$('modoMis').addEventListener('click', e => {
  const v = e.target.dataset.v; if (!v || v === S.modoMis) return;
  S.modoMis = v;
  if (v === 'esatte' && P) { S.wFisso = Math.round(P.ext.W); S.hFisso = Math.round(P.ext.H); S.dFisso = Math.round(P.ext.D); }
  if (v === 'spazio') { S.wFisso = S.hFisso = S.dFisso = ''; }
  riempiForm(); ricalcola();
});
$('aggiorna').addEventListener('click', () => {
  ['wFisso', 'hFisso', 'dFisso'].forEach(k => { S[k] = $(k).value; });
  ricalcola();
  try { V3.costruisci(P); } catch (e) {}
  su3D();
  toast(`Cassa aggiornata: ${n0(P.ext.W)} × ${n0(P.ext.H)} × ${n0(P.ext.D)} mm`);
});
$('usaTutto').addEventListener('click', () => {
  S.modoMis = 'esatte'; ['wFisso', 'hFisso', 'dFisso'].forEach(k => { S[k] = $(k).value; });
  riempiForm(); ricalcola(); try { V3.costruisci(P); } catch (e) {}
  su3D();
  toast(`Cassa ${n0(P.ext.W)} × ${n0(P.ext.H)} × ${n0(P.ext.D)} mm, ${n1(P.vNet)} L`);
});
$('liberaMis').addEventListener('click', () => { S.wFisso = S.hFisso = S.dFisso = ''; riempiForm(); ricalcola(); });
$('resetMan').addEventListener('click', () => { S.vbMan = ''; S.fbMan = ''; riempiForm(); ricalcola(); });

['finEff', 'frEff'].forEach(id => { $(id).innerHTML = Object.entries(FINITURE).map(([k, f]) => `<option value="${k}">${f.nome}</option>`).join(''); });
$('finPreset').innerHTML = PRESET_COL.map(c => `<button type="button" class="sw" data-c="${c}" style="background:${c}" aria-label="Colore ${c}"></button>`).join('');
$('finPreset').addEventListener('click', e => { const c = e.target.dataset.c; if (!c) return; S.finCol = c; $('finCol').value = c; salva(); finituraCambiata(); });
const SW = c => `<button type="button" class="sw" data-c="${c}" style="background:${c}" aria-label="Colore ${c}"></button>`;
$('frPreset').innerHTML = `<button type="button" class="sw corpo" data-corpo>Come il corpo</button>` + PRESET_COL.map(SW).join('');
$('frPreset').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { S.frCol = b.dataset.c; } else { S.frEff = S.finEff; S.frCol = S.finCol; S.frLuc = S.finLuc; } ['frEff', 'frCol', 'frLuc'].forEach(k => { $(k).value = S[k]; }); finituraCambiata(); });
$('frSeg').addEventListener('click', e => { const v = e.target.dataset.v; if (v == null) return; S.frDiv = v === '1'; finituraCambiata(); });
// stato dei tasti del frontale e dei colori scelti
function frUI() {
  $('frBox').hidden = !S.frDiv; document.querySelectorAll('#frSeg button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.v === '1') === !!S.frDiv));
  document.querySelectorAll('#finPreset .sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.finCol)); const ug = S.frEff === S.finEff && S.frCol === S.finCol && S.frLuc === S.finLuc;
  document.querySelectorAll('#frPreset .sw').forEach(b => b.setAttribute('aria-pressed', b.dataset.c ? !ug && b.dataset.c === S.frCol : ug));
}
function finituraCambiata() { salva(); frUI(); notaFinitura(); try { V3.finitura(); } catch (e) {} acquisti(); montaggio(); }
function notaFinitura() {
  const f = FINITURE[S.finEff] || FINITURE.tinta, legno = !['tinta', 'carbonio', 'martellato', 'pietra'].includes(S.finEff);
  $('finNota').textContent = legno
    ? `${f.nome}: si ottiene con impiallacciatura vera incollata e verniciata (${S.finLuc}), oppure con pellicola adesiva effetto legno, più facile su MDF.`
    : S.finEff === 'tinta' ? `Smalto all'acqua ${S.finLuc} a rullo su fondo per MDF: 2 mani di fondo, carteggio a 240, 2-3 mani di colore.`
    : `${f.nome}: pellicola adesiva o vernice spray a effetto, finitura ${S.finLuc}.`;
}
$('suono').innerHTML = Object.entries(Calc.SUONI).map(([k, s]) => `<button type="button" data-v="${k}">${s.nome}</button>`).join('');
$('prop').innerHTML = Object.entries(Calc.PROPORZIONI).map(([k, s]) => `<option value="${k}">${s.nome}</option>`).join('');
$('suono').addEventListener('click', e => { const v = e.target.dataset.v; if (v) { S.suono = v; S.vbMan = ''; S.fbMan = ''; riempiForm(); ricalcola(); } });
$('tipo').addEventListener('click', e => { const v = e.target.dataset.v; if (v) { S.tipo = v; S.vbMan = ''; S.fbMan = ''; riempiForm(); ricalcola(); } });

// Lettura della scheda tecnica incollata
$('leggi').addEventListener('click', () => {
  const t = $('incolla').value.replace(/,(\d)/g, '.$1');
  const pat = {
    fs: /\bF\s*[s0]\b[^0-9\n]{0,15}([0-9]+\.?[0-9]*)/i,
    qts: /\bQ\s*ts\b[^0-9\n]{0,10}([0-9]*\.?[0-9]+)/i,
    qes: /\bQ\s*es\b[^0-9\n]{0,10}([0-9]*\.?[0-9]+)/i,
    vas: /\bV\s*as\b[^0-9\n]{0,15}([0-9]+\.?[0-9]*)\s*(m3|m³|l|lt|litri|liters|litres|dm3|cu\.?\s*ft|ft)?/i,
    sd: /\bS\s*d\b[^0-9\n]{0,15}([0-9]+\.?[0-9]*)\s*(cm2|cm²|cm|m2|m²|mm2|mm²)?/i,
    xmax: /\bX\s*max\b[^0-9\n]{0,15}([0-9]+\.?[0-9]*)/i,
    re: /\b(?:Re|Rdc|Revc|R\s*e)\b[^0-9\n]{0,10}([0-9]+\.?[0-9]*)/,
    le: /\b(?:Le|L\s*e)\b[^0-9\n]{0,10}([0-9]+\.?[0-9]*)/,
    spl: /(?:SPL|sensitivity|sensibilit[aà]|efficienza)[^0-9\n]{0,30}([0-9]{2,3}\.?[0-9]*)/i,
    z: /(?:impedenza|impedance|\bZ\b|nominal)[^0-9\n]{0,20}([0-9]+\.?[0-9]*)\s*(?:ohm|Ω)/i
  };
  const letti = [];
  for (const [k, re] of Object.entries(pat)) {
    const m = t.match(re); if (!m) continue;
    let v = parseFloat(m[1]);
    if (k === 'vas' && m[2]) { const u = m[2].toLowerCase(); if (u.startsWith('m')) v *= 1000; else if (u.includes('ft')) v *= 28.317; }
    if (k === 'sd' && m[2]) { const u = m[2].toLowerCase(); if (u.startsWith('m2') || u === 'm²') v *= 1e4; else if (u.startsWith('mm')) v /= 100; }
    if (!isFinite(v)) continue;
    S.drv[k] = +v.toPrecision(4); letti.push(k);
  }
  const st = controllaMontaggio();
  riempiForm(); ricalcola();
  toast(letti.length ? 'Letti: ' + letti.join(', ') + (st ? '. Misure di montaggio stimate' : '') : 'Nessun valore riconosciuto');
});

// Misure di montaggio stimate dal diametro effettivo (da Sd) quando mancano o sono di un altro driver
function stimaMontaggio(sd) {
  const de = 2 * Math.sqrt(sd / Math.PI) * 10, r = v => Math.round(v);
  return { dout: r(de * 1.16 + 25), cut: r(de * 1.04 + 15), prof: r(de * 0.45 + 25), nViti: de > 200 ? 8 : 4, dViti: de > 200 ? 7 : 4.5, cViti: r(((de * 1.16 + 25) + (de * 1.04 + 15)) / 2) };
}
function controllaMontaggio() {
  const sd = num(S.drv.sd); if (!sd) return false;
  const st = stimaMontaggio(sd), dout = num(S.drv.dout), cut = num(S.drv.cut);
  const strano = !dout || !cut || dout < st.dout * 0.7 || dout > st.dout * 1.45 || cut >= dout;
  if (!strano) return false;
  Object.assign(S.drv, st); S.drv.stimato = true;
  return true;
}

// ---------- Sezioni: solo sub, oppure altoparlanti e vie ----------
const RUOLI = { tweeter: 'Tweeter', mid: 'Midrange', woofer: 'Woofer', full: 'Full range', coax: 'Coassiale' };
const BASSI = ['woofer', 'full', 'coax'];
// la via che fa un altoparlante: scelta sulla scheda, se no quella naturale del tipo
const VIE = { bassi: 'bassi', medi: 'medi', alti: 'alti' };
const viaDi = c => c.via || (c.ruolo === 'tweeter' ? 'alti' : c.ruolo === 'mid' ? 'medi' : 'bassi');
const NOME_VIA = { bassi: 'fa i bassi', medi: 'fa i medi', alti: 'fa gli alti' };
const bandaDi = c => [num(c.da) || 0, num(c.a) || 0];
let DER = { main: null };
function vuoto(ruolo) { const d = { nome: '', ruolo }; CAMPI_D.forEach(k => { if (!(k in d)) d[k] = ''; }); d.ruolo = ruolo; return d; }
// Dalla lista dei componenti: quale altoparlante fa la cassa, quante vie, i dati di tweeter e mid
function deriva() {
  if (S.sezione !== 'comp') { S.xoModo = 'sub'; return { main: S.drv, ruolo: 'sub' }; }
  if (!S.comp.length) S.comp = [{ ruolo: 'woofer', d: S.drv }];
  S.compSel = Math.min(S.compSel || 0, S.comp.length - 1);
  S.comp[S.compSel].d = S.drv;
  const f = v => S.comp.find(c => viaDi(c) === v);
  const tw = f('alti'), mid = f('medi'), low = f('bassi');
  if (tw) {
    const d = tw.d, de = num(d.diam) || 26, st = tw.ruolo !== 'tweeter' && num(d.sd) ? stimaMontaggio(num(d.sd)) : null;
    S.twNome = d.nome; S.twZ = num(d.z) || 6; S.twSpl = num(d.spl) || 90;
    S.twDout = Math.round(num(d.dout) || (st ? st.dout : Math.max(de * 3.4, 90))); S.twCut = Math.round(num(d.cut) || (st ? st.cut : Math.max(de * 2.6, 60)));
    TWX = { twProf: Math.round(num(d.prof) || (st ? st.prof : 35)), twVas: num(d.vas) || 0, twQts: num(d.qts) || 0, twSd: num(d.sd) || 0 };
  } else TWX = {};
  if (mid) {
    const d = mid.d, st = num(d.sd) ? stimaMontaggio(num(d.sd)) : null;
    S.midNome = d.nome; S.midZ = num(d.z) || 8; S.midSpl = num(d.spl) || 88;
    S.midDout = Math.round(num(d.dout) || (st ? st.dout : 130)); S.midCut = Math.round(num(d.cut) || (st ? st.cut : 100)); S.midProf = Math.round(num(d.prof) || (st ? st.prof : 65));
    S.midRe = num(d.re) || ''; S.midQts = num(d.qts) || ''; S.midVas = num(d.vas) || ''; S.midSd = num(d.sd) || '';
  }
  const o = { tw, mid, low, avviso: '' };
  // nel modo "da solo" il filtro dipende dalla via; full range e coassiali tengono le loro opzioni
  const rs = c => ['full', 'coax'].includes(c.ruolo) ? c.ruolo : { bassi: 'woofer', medi: 'mid', alti: 'tweeter' }[viaDi(c)];
  if (low && mid && tw) { S.xoModo = '3vie'; o.main = low.d; o.ruolo = low.ruolo; o.mainC = low; }
  else if (tw && (low || mid)) { S.xoModo = '2vie'; o.mainC = low || mid; o.main = o.mainC.d; o.ruolo = o.mainC.ruolo; }
  else if (low && mid) { S.xoModo = 'solo'; o.mainC = low; o.main = low.d; o.ruolo = rs(low); o.avviso = 'Per un 3 vie aggiungi anche chi fa gli alti: per ora la cassa è calcolata solo per i bassi.'; }
  else if (low || mid) { S.xoModo = 'solo'; o.mainC = low || mid; o.main = o.mainC.d; o.ruolo = rs(o.mainC); }
  else { S.xoModo = 'solo'; o.ruolo = rs(tw); if (o.ruolo !== 'tweeter') o.ruolo = 'tweeter'; o.soloTw = true; o.main = tw.d; o.mainC = tw; }
  // un midrange che fa da cassa principale lavora in cassa chiusa
  if (!low && mid) o.tipo = 'chiusa';
  return o;
}
function selezionaComp(i) {
  if (S.sezione !== 'comp') return;
  S.comp[S.compSel].d = S.drv; S.compSel = i; S.drv = S.comp[i].d;
  const r = S.comp[i].ruolo; $('fTipo').value = r === 'woofer' ? 'woofer' : r; $('fMarca').value = ''; $('fTesto').value = '';
  riempiForm(); ricalcola();
}
function aggiornaSezioni() {
  const comp = S.sezione === 'comp';
  document.querySelectorAll('#sezione button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.sezione));
  document.querySelectorAll('#vieN button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === S.comp.length));
  $('subBox').hidden = $('subGruppo').hidden = comp; $('compBox').hidden = !comp;
  $('camereL').hidden = $('impilaL').hidden = !comp || !(S.xoModo === '2vie' || S.xoModo === '3vie');
  $('camere').disabled = !!S.impila; $('camereL').style.opacity = S.impila ? 0.5 : '';
  $('subFiltroL').hidden = S.subUso !== 'casa';
  $('sezNota').textContent = comp
    ? 'Scegli quante vie. In ogni casella cambi il modello e i dati di quell\'altoparlante. Con "+" aggiungi anche full range e coassiali.'
    : 'Un subwoofer da solo, per l\'auto o per la casa. Se non lo trovi nell\'archivio premi "Nuovo" e scrivi nome e dati a mano.';
  $('xoModoL').hidden = true;
  document.querySelectorAll('.midCampo, .twCampo').forEach(el => { el.hidden = comp; });
  if (comp) $('xo3').querySelector('label:not(.midCampo)').hidden = !(S.xoModo === '3vie' || (S.xoModo === 'solo' && DER.ruolo === 'mid'));
  $('lnome').textContent = comp ? `Nome del ${RUOLI[S.comp[S.compSel].ruolo].toLowerCase()}` : 'Nome del subwoofer';
  const libere = Object.keys(VIE).filter(v => !S.comp.some(c => viaDi(c) === v));
  $('compAdd').innerHTML = '<option value="">+ Aggiungi…</option>' + (libere.length ? Object.entries(RUOLI).map(([r, n]) => `<option value="${r}">+ ${n}</option>`).join('') : '');
  $('compAdd').parentElement.hidden = $('compAdd').options.length < 2;
  const vie = { sub: 'Subwoofer', full: 'Full range', solo: 'Un altoparlante da solo', '2vie': '2 vie', '3vie': '3 vie' };
  $('xoRiassunto').textContent = 'Configurazione: ' + (vie[S.xoModo] || S.xoModo) + (comp ? ' (decisa dagli altoparlanti che hai aggiunto)' : '');
}
function riassuntoComp(c) {
  const xo = P && P.xo, d = c.d, v = viaDi(c), out = [];
  if (!d.nome) out.push('senza nome: scegli dall\'archivio o scrivi i dati');
  const ord = xo && xo.ord ? xo.ord.nome : '';
  if (DER.soloTw) { out.push('nessuna cassa', `passa alto da ${n0(num(c.da) || num(S.xoFc) || 2500)} Hz`); return out.join(' · '); }
  if (!P) return out.join(' · ');
  const b = xo.bande && xo.bande[v];
  const bTxt = b => b[0] && b[1] ? `da ${n0(b[0])} a ${n0(b[1])} Hz` : b[1] ? `fino a ${n0(b[1])} Hz` : b[0] ? `da ${n0(b[0])} Hz` : 'senza filtri';
  if (d === DER.main) {
    out.push(`cassa ${{ reflex: 'reflex', radiatore: 'con radiatore passivo', passabanda: 'passa banda', doppio: 'doppio reflex', labirinto: 'a labirinto', dipolo: 'aperta (dipolo)' }[P.inp.tipo] || 'chiusa'} ${n1(P.vNet)} L${P.al.fb ? ', accordo ' + n0(P.al.fb) + ' Hz' : ''}`);
    if (xo.full && !b) out.push(xo.diretto ? 'collegato diretto' : [xo.hp ? `passa alto ${n0(xo.fcHp)} Hz` : '', xo.bsc ? `baffle step −${n0(xo.bsc.db)} dB` : '', xo.zobel ? 'Zobel' : ''].filter(Boolean).join(' + '));
    else if (b) out.push(bTxt(b) + (xo.full && xo.bsc ? ` + baffle step −${n0(xo.bsc.db)} dB` : ''));
  } else if (v === 'medi') {
    const md = (P.moduli || []).find(x => x.k === 'mid');
    if (md) out.push(`modulo separato ${md.W} × ${md.H} × ${md.D} mm, ${n2(md.vReal)} L`);
    else if (P.camMid) out.push(`camera chiusa ${n2(P.camMid.vReal)} L`);
    out.push(b ? bTxt(b) : 'si attiva con chi fa gli alti');
  } else if (v === 'alti') {
    const mt = (P.moduli || []).find(x => x.k === 'tw');
    out.push(mt ? `modulo separato ${mt.W} × ${mt.H} × ${mt.D} mm, ${n2(mt.vReal)} L` : P.camTw ? `camera chiusa ${n2(P.camTw.vReal)} L` : 'senza camera'); if (b) out.push(bTxt(b));
  }
  if (ord && (xo.modo === '2vie' || xo.modo === '3vie' || (xo.modo === 'solo' && (xo.lp || xo.mid || xo.hp)))) out.push(ord);
  return out.join(' · ');
}
let drvAperto = false; // casella aperta: modello e proprietà stanno dentro quella dell'altoparlante scelto (S.compSel)
function renderComp() {
  const L = $('compLista'), fm = $('formDrv');
  if (S.sezione !== 'comp') { if (fm.parentElement.id !== 'sezioneBox' && L.contains(fm)) $('sezioneBox').after(fm); fm.classList.remove('riposto'); if (L.innerHTML) L.innerHTML = ''; return; }
  const xb = P && P.xo && P.xo.bande ? P.xo.bande : {};
  const ph = (v, k) => xb[v] && xb[v][k] ? n0(xb[v][k]) : (k ? 'max' : 'min');
  // le caselle restano le stesse mentre scrivi: si aggiorna solo la parte sopra, così il campo non perde il cursore
  if (L.querySelectorAll('.compCard').length !== S.comp.length) { if (L.contains(fm)) $('sezioneBox').after(fm); L.innerHTML = S.comp.map((c, i) => `<div class="compCard" data-i="${i}"><div class="cTop"></div><div class="cForm" id="cForm${i}"></div></div>`).join('') + '<div id="compAvv"></div>'; }
  S.comp.forEach((c, i) => { const v = viaDi(c), su = drvAperto && i === S.compSel, card = L.children[i], top = card.firstElementChild; card.setAttribute('aria-selected', su); const h = `
    <div style="flex:1;min-width:0"><div class="ruolo">${RUOLI[c.ruolo]}${su ? ' · in modifica' : ''}</div><div class="nm">${esc(c.d.nome || 'Senza nome')}</div><div class="det">${esc(riassuntoComp(c))}</div>
    <div class="bande" data-nuovo-k="bande">
     <label class="mini"><span>Lavora come</span><select data-via="${i}">${Object.keys(VIE).map(x => `<option value="${x}"${x === v ? ' selected' : ''}>${{ bassi: 'Bassi', medi: 'Medi', alti: 'Alti' }[x]}</option>`).join('')}</select></label>
     <label class="mini"><span>Da Hz</span><input type="number" inputmode="numeric" data-banda="${i}" data-k2="da" value="${esc(c.da || '')}" placeholder="${ph(v, 0)}"></label>
     <label class="mini"><span>A Hz</span><input type="number" inputmode="numeric" data-banda="${i}" data-k2="a" value="${esc(c.a || '')}" placeholder="${ph(v, 1)}"></label>
     <button type="button" class="ibtn" data-binfo aria-label="Spiegazione">i</button>
     <p class="info" hidden style="flex-basis:100%;margin:0">Lavora come: quale parte del suono fa questo altoparlante, bassi, medi o alti. Va bene qualsiasi tipo: un full range o un coassiale può fare i medi o gli alti. Da Hz e A Hz: le frequenze in cui vuoi che lavori; il crossover si costruisce su queste. Lascia vuoto per usare i tagli del crossover (il numero grigio). Mettendo lo stesso valore tra due vie vicine il passaggio è il più regolare.</p>
    </div></div>
    ${S.comp.length > 1 ? `<button type="button" class="x" data-tolgo="${i}" aria-label="Togli">✕</button>` : ''}
    <button type="button" class="cambia" data-cambia="${i}" aria-expanded="${su}" aria-controls="cForm${i}">${su ? 'Chiudi' : c.d.nome ? 'Cambia modello e dati' : 'Scegli il modello'}</button>`; if (top.h !== h) { const fu = document.activeElement, via = top.contains(fu) && fu.dataset ? fu.dataset : null; top.innerHTML = h; top.h = h; if (via && via.cambia != null) top.querySelector('.cambia').focus({ preventScroll: true }); } });
  const posto = $('cForm' + S.compSel); if (drvAperto && posto && fm.parentElement !== posto) posto.append(fm); fm.classList.toggle('riposto', !drvAperto);
  $('compAvv').innerHTML = avvisoBande() + (DER.avviso ? `<p class="avv" style="color:var(--acc2);font-size:14px;margin:0">${esc(DER.avviso)}</p>` : '');
}
$('compLista').addEventListener('click', e => {
  const ib = e.target.closest('[data-binfo]'); if (ib) { const p = ib.nextElementSibling; p.hidden = !p.hidden; }
  if (e.target.closest('.bande')) e.stopImmediatePropagation();
});
$('compLista').addEventListener('keydown', e => { if (e.target.closest('.bande, #formDrv')) e.stopPropagation(); }, true);
$('compLista').addEventListener('change', e => {
  const sv = e.target.closest('[data-via]'), sb = e.target.closest('[data-banda]');
  if (sv) {
    const i = +sv.dataset.via, v = sv.value, alt = S.comp.find((c, j) => j !== i && viaDi(c) === v);
    if (alt) alt.via = viaDi(S.comp[i]); // scambio: due altoparlanti non fanno la stessa via
    S.comp[i].via = v; S.comp[S.compSel].d = S.drv; ricalcola(); return;
  }
  if (sb) { const c = S.comp[+sb.dataset.banda], x = num(sb.value); c[sb.dataset.k2] = x > 0 ? Math.round(x) : ''; S.comp[S.compSel].d = S.drv; ricalcola(); }
});
// buchi o sovrapposizioni tra le bande scelte a mano
function testoBande(xo) {
  const b = xo.bande || {};
  const t = x => x[0] && x[1] ? `da ${n0(x[0])} a ${n0(x[1])} Hz` : x[1] ? `fino a ${n0(x[1])} Hz` : x[0] ? `sopra ${n0(x[0])} Hz` : 'senza filtro';
  return ['bassi', 'medi', 'alti'].filter(v => b[v]).map(v => `${v === 'bassi' ? 'il woofer' : v === 'medi' ? 'il mid' : 'il tweeter'} lavora ${t(b[v])}`).join(', ');
}
function avvisoBande() {
  const xb = P && P.xo && P.xo.bande; if (!xb || !S.comp.some(c => c.da || c.a)) return '';
  const ord = ['bassi', 'medi', 'alti'].filter(v => xb[v]), out = [];
  for (let i = 1; i < ord.length; i++) {
    const a = xb[ord[i - 1]][1], b = xb[ord[i]][0]; if (!a || !b) continue;
    const r = b / a, nA = { bassi: 'i bassi', medi: 'i medi', alti: 'gli alti' };
    if (r > 1.25) out.push(`Tra ${nA[ord[i - 1]]} (fino a ${n0(a)} Hz) e ${nA[ord[i]]} (da ${n0(b)} Hz) resta un buco: in quella zona il suono cala.`);
    else if (r < 0.8) out.push(`${nA[ord[i - 1]].charAt(0).toUpperCase() + nA[ord[i - 1]].slice(1)} (fino a ${n0(a)} Hz) e ${nA[ord[i]]} (da ${n0(b)} Hz) si sovrappongono: in quella zona il suono cresce.`);
  }
  return out.length ? `<p class="avv" style="color:var(--acc2);font-size:14px;margin:0">${out.join(' ')} Con lo stesso valore ai due lati il passaggio è il più regolare.</p>` : '';
}
$('compLista').addEventListener('click', e => {
  if (e.target.closest('#formDrv')) return;
  const x = e.target.closest('[data-tolgo]');
  if (x) { drvAperto = false; e.stopPropagation(); const i = +x.dataset.tolgo; S.comp[S.compSel].d = S.drv; S.comp.splice(i, 1); S.compSel = Math.max(0, Math.min(S.compSel > i ? S.compSel - 1 : S.compSel, S.comp.length - 1)); S.drv = S.comp[S.compSel].d; riempiForm(); ricalcola(); return; }
  const c = e.target.closest('.compCard'); if (!c) return; const i = +c.dataset.i;
  if (drvAperto && i === S.compSel) { drvAperto = false; renderComp(); return; }
  drvAperto = true; if (i === S.compSel) { riempiForm(); renderComp(); } else selezionaComp(i); allaCasella();
});
$('compAdd').addEventListener('change', e => {
  const r = e.target.value; if (!r) return; e.target.value = '';
  S.comp[S.compSel].d = S.drv;
  const libere = Object.keys(VIE).filter(v => !S.comp.some(c => viaDi(c) === v)), nat = viaDi({ ruolo: r });
  const via = libere.includes(nat) ? nat : (r === 'tweeter' ? ['medi', 'bassi'] : ['medi', 'alti', 'bassi']).find(v => libere.includes(v));
  if (!via) return;
  S.comp.push({ ruolo: r, via, d: vuoto(r) });
  if (via === 'alti' && num(S.xoFc) < 1500) S.xoFc = 3000;
  drvAperto = true; selezionaComp(S.comp.length - 1); allaCasella();
  toast(`${RUOLI[r]} aggiunto: sceglilo dall'archivio o scrivi nome e dati`);
});
$('vieN').addEventListener('click', e => {
  const n = +(e.target.closest('[data-v]') || { dataset: {} }).dataset.v; if (!n || S.sezione !== 'comp') return;
  drvAperto = false; S.comp[S.compSel].d = S.drv; S.compVia = S.compVia || {}; const messi = [], per = n === 1 ? ['bassi'] : n === 2 ? ['bassi', 'alti'] : ['bassi', 'medi', 'alti'];
  if (n === 1 && !S.comp.some(c => viaDi(c) === 'bassi')) per[0] = viaDi(S.comp[S.compSel]);
  S.comp = S.comp.filter(c => { const ok = per.includes(viaDi(c)); if (!ok) S.compVia[viaDi(c)] = c; return ok; });
  per.forEach(v => { if (S.comp.some(c => viaDi(c) === v)) return; const r = { bassi: 'woofer', medi: 'mid', alti: 'tweeter' }[v], g = guidaOra(); let c = S.compVia[v];
    if (!c || !c.d.nome) { c = { ruolo: r, via: v, d: diPartenza(r, g ? ambitoDi(g) : 'casa', r === 'mid' ? [80, 140] : [130, 180]) || vuoto(r) }; messi.push(c.d.nome); } S.comp.push(c); });
  S.comp.sort((a, b) => per.indexOf(viaDi(a)) - per.indexOf(viaDi(b))); S.compSel = 0; S.drv = S.comp[0].d; if (num(S.xoFc) < 1500) S.xoFc = 2500;
  riempiForm(); ricalcola(); if (messi.filter(Boolean).length) toast(`Aggiunto per iniziare: ${messi.filter(Boolean).join(' e ')}. Cambialo quando vuoi`);
});
$('sezione').addEventListener('click', e => {
  const v = e.target.dataset.v; if (!v || v === S.sezione) return;
  cambiaSezione(v); S.vbMan = S.fbMan = '';
  drvAperto = false; $('fTipo').value = v === 'sub' ? 'sub' : S.comp[S.compSel].ruolo; $('fMarca').value = ''; $('fTesto').value = '';
  riempiForm(); ricalcola();
});
function cambiaSezione(v) {
  if (v === S.sezione) return;
  if (v === 'comp') {
    S.subDrv = S.drv;
    if (!S.comp.length) S.comp = [{ ruolo: S.drv.ruolo === 'full' ? 'full' : 'woofer', d: Object.assign({}, S.drv, { ruolo: S.drv.ruolo === 'full' ? 'full' : 'woofer' }) }];
    S.compSel = Math.min(S.compSel || 0, S.comp.length - 1); S.drv = S.comp[S.compSel].d;
  } else {
    S.comp[S.compSel].d = S.drv; S.drv = S.subDrv || Object.assign({}, DEF.drv);
  }
  S.sezione = v;
}
// un tweeter da solo non ha cassa: si mostra solo il suo filtro e il foro
function modoSoloTweeter(on) {
  ['risposta', 'misure', 'taglio', 'imbottitura', 'acquisti', 'montaggio', 'spazio', 'form', 'finituraBox', 'kfig'].forEach(id => { const el = $(id); if (el) el.hidden = on; });
  const nav = document.querySelector('nav.scroll'); if (nav) nav.hidden = on;
  let m = $('v3dTw');
  if (on && !m) { m = document.createElement('div'); m.id = 'v3dTw'; $('v3d').append(m); }
  if (m) { m.hidden = !on; m.textContent = 'Il tweeter da solo non ha bisogno di una cassa: aggiungi un woofer o un midrange con "+" per vedere il 3D.'; }
}
function soloTweeter() {
  modoSoloTweeter(true);
  const d = driver(DER.main);
  P = null;
  const xo = Calc.crossover({ d: Object.assign({}, d, { z: num(S.twZ) || d.z || 6 }), inp: {} }, { modo: 'solo', ruolo: 'tweeter', ordine: S.xoOrd, fc: num(S.xoFc) || 3000, twZ: num(S.twZ) || 6 });
  DIST = Calc.distinta(xo, Object.assign({}, d, { z: num(S.twZ) || d.z || 6 }));
  V3.crossover(DIST);
  const lab = c => c.tipo === 'L' ? `${n2(c.com)} mH` : `${n2(c.com)} µF`;
  const hp = xo.hp.map(c => Object.assign({}, c, { lab: lab(c) }));
  $('xoDati').innerHTML = `<p class="big">${esc(S.twNome || 'Tweeter')}: passa alto ${esc(xo.ord.nome)} a ${n0(xo.f)} Hz</p>
   <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Quale crossover mettere.</b> Il tweeter non può ricevere i bassi: in serie va sempre almeno questo filtro passa alto, calcolato per ${n1(xo.Z)} Ω. Così puoi affiancarlo a un woofer o a casse che hai già. Foro sul pannello: Ø ${n0(num(S.twCut))} mm (bordo esterno Ø ${n0(num(S.twDout))} mm).</div>
   ${bloccoXo()}
   <p>${xo.ord.inv ? 'Con questo filtro, se lo affianchi a un woofer con filtro dello stesso tipo, collega il tweeter a polarità invertita.' : 'Collega il tweeter con polarità normale.'}</p>`;
  $('avvisi').innerHTML = '';
  renderComp();
  amplificatore();
}

// ---------- Calcolo ----------
function driver(src) {
  src = src || S.drv;
  const d = {}; CAMPI_D.forEach(k => { d[k] = k === 'nome' || k === 'ruolo' ? src[k] : num(src[k]); });
  if (!d.dout) d.dout = Math.sqrt(d.sd / Math.PI) * 2 * 10 * 1.25;
  if (!d.cut) d.cut = d.dout * 0.9;
  if (!d.prof) d.prof = d.dout * 0.45;
  if (!d.cViti) d.cViti = (d.dout + d.cut) / 2;
  if (!d.z) d.z = 8;
  return d;
}
// i contrapposti stanno sui fianchi: nel passa banda, dove gli altoparlanti sono sul divisorio, diventano push-pull
const SOLO_SUB = { passabanda: 1, doppio: 1, labirinto: 1, dipolo: 1 }, CAMERE2 = { passabanda: 1, doppio: 1 }, tipoOra = () => SOLO_SUB[S.tipo] && S.sezione !== 'sub' ? 'reflex' : S.tipo;
const confSub = (t, c) => { c = c || S.subConf || 'affiancati'; return SOLO_SUB[t] && c === 'contrapposti' ? 'pushpull' : c; };
const NOTA_CONF = {
  affiancati: 'Tutti sul frontale, uno accanto all\'altro. Serve il doppio del volume di uno solo e si guadagnano 6 dB di volume massimo, 3 a pari watt.',
  contrapposti: 'Uno per fianco, uno di fronte all\'altro: le spinte dei coni si annullano e la cassa non vibra e non cammina. Volume e suono come affiancati.',
  pushpull: 'Metà degli altoparlanti è girata, con il magnete fuori e i fili invertiti: spingono insieme ma i difetti dei due coni si compensano, quindi meno distorsione. Il frontale arretra, così il magnete resta dentro la sagoma.',
  isobarico: 'Un altoparlante dietro l\'altro, con un tunnel chiuso in mezzo: lavorano come uno solo con Vas dimezzata. Il volume utile si dimezza, ma servono il doppio dei watt per suonare uguale.'
};
function gruppoUI() {
  const b = $('subGruppo'); if (!b) return; const n = +S.subN || 1, t = tipoOra(), c = confSub(t);
  document.querySelectorAll('#subN button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.v === n));
  $('subConfL').hidden = $('subCollL').hidden = $('subNota').hidden = n < 2; if (n < 2) return;
  const cs = $('subConf'); [...cs.options].forEach(o => { o.hidden = o.disabled = !!SOLO_SUB[t] && o.value === 'contrapposti'; }); cs.value = c;
  const l = Calc.collegamenti(num(S.drv.z) || 8, n), h = '<option value="auto">Automatico</option>' + l.map(x => `<option value="${x.k}">${x.nome}, ${n1(x.z)} Ω</option>`).join('');
  const k = $('subColl'); if (k.innerHTML !== h) k.innerHTML = h; k.value = l.some(x => x.k === S.subColl) ? S.subColl : 'auto';
  const g = P && P.d && P.d.sg; $('subNota').textContent = (CAMERE2[t] && c === 'pushpull' ? 'Metà degli altoparlanti è girata, con il magnete nell\'altra camera e i fili invertiti: i difetti dei due coni si compensano e tutto resta dentro la cassa.' : NOTA_CONF[c]) + (g ? ` Collegamento: ${g.collNome.toLowerCase()}, l'amplificatore vede ${n1(g.z)} Ω.` : '');
}
function input() {
  return {
    driver: driver(DER.main), tipo: DER.tipo || tipoOra(), suono: S.suono, prop: S.prop, orient: S.orient || 'verticale', posDrv: S.posDrv || 'centro', t: num(S.t), doppio: !!S.doppio, rinforzo: !!S.rinforzo,
    radiatore: { conf: S.radConf || 'uno', vas: num(S.radVas) || 0 },
    porta: { tipo: S.portaTipo, n: num(S.nTubi) || 1, vmax: num(S.vmax) || 17 },
    sub: S.sezione === 'sub' && +S.subN > 1 ? { n: +S.subN, conf: confSub(tipoOra()), coll: S.subColl } : null,
    manuale: { vb: num(S.vbMan) || null, fb: num(S.fbMan) || null },
    ...(S.modoMis === 'esatte' ? { wFisso: num(S.wFisso), hFisso: num(S.hFisso), dFisso: num(S.dFisso) } : { maxW: num(S.wFisso), maxH: num(S.hFisso), maxD: num(S.dFisso) }), terminale: num(S.terminale) || 60,
    materiale: S.materiale, ottimizza: S.ottimizza !== false, adattaSp: S.adattaSp !== false, attacchi: S.attacchi,
    xo: { modo: S.xoModo, ruolo: DER.ruolo, uso: S.subUso, filtro: S.subFiltro, fcSub: num(S.subFc) || 80, fc: num(S.xoFc) || 2500, ordine: S.xoOrd, twZ: num(S.twZ) || 6, twSpl: num(S.twSpl) || 90, twDout: num(S.twDout) || 100, twCut: num(S.twCut) || 75, fc1: num(S.xoFc1) || 400, fullHp: S.fullHp, fullFc: num(S.fullFc), bsc: !!S.bsc, bscDb: num(S.bscDb) || 4, zobelFull: !!S.zobelFull,
      ...(S.sezione === 'comp' ? bandeInput() : {}), camTw: S.sezione === 'comp' && !!S.camere && !S.impila, impila: S.sezione === 'comp' && !!S.impila, ...TWX,
      mid: S.xoModo === '3vie' ? { nome: S.midNome, z: num(S.midZ) || 8, spl: num(S.midSpl), dout: num(S.midDout) || 130, cut: num(S.midCut) || 100, prof: num(S.midProf) || 65, re: num(S.midRe), qts: num(S.midQts), vas: num(S.midVas), sd: num(S.midSd) } : null }
  };
}
let TWX = {};
function bandeInput() {
  const f = v => S.comp.find(c => viaDi(c) === v), b = c => c ? bandaDi(c) : null;
  const o = { bw: b(f('bassi')), bm: b(f('medi')), bt: b(f('alti')) };
  if (DER && DER.mainC) { o.bSolo = bandaDi(DER.mainC); o.viaSolo = viaDi(DER.mainC); }
  return o;
}
const siglaTxt = x => !x.sigla ? '' : x.qta > 1 ? `${x.pezzi[0]}–${x.pezzi[x.pezzi.length - 1]}` : x.sigla;
function valido(d) { return d.fs > 0 && d.qts > 0 && d.qes > 0 && d.vas > 0 && d.sd > 0 && d.xmax > 0; }

let timer = null;
function ricalcola() {
  salva();
  document.querySelectorAll('#suono button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.suono));
  document.querySelectorAll('#tipo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.tipo));
  const pbOk = S.sezione === 'sub', tipoV = tipoOra(), refl = tipoV === 'reflex';
  ['tipoPB', 'tipoDR', 'tipoTL', 'tipoDP'].forEach(k => { $(k).hidden = !pbOk; }); if (!pbOk && SOLO_SUB[S.tipo]) document.querySelectorAll('#tipo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === 'reflex'));
  $('vbManL').hidden = $('rinforzo').closest('label').hidden = !!SOLO_SUB[tipoV];
  $('portaL').hidden = !refl; $('nTubiL').hidden = !refl || S.portaTipo !== 'tubo'; $('fbManL').hidden = S.tipo === 'chiusa' || tipoV === 'labirinto' || tipoV === 'dipolo'; $('radConfL').hidden = $('radVasL').hidden = S.tipo !== 'radiatore';
  DER = deriva();
  aggiornaSezioni();
  const vie = S.xoModo === '2vie' || S.xoModo === '3vie', solo = S.xoModo === 'solo' && DER.ruolo !== 'full' && DER.ruolo !== 'coax';
  const fullR = S.xoModo === 'solo' && (DER.ruolo === 'full' || DER.ruolo === 'coax');
  $('xoFull').hidden = !fullR; $('fullFcL').hidden = S.fullHp === 'no' || !S.fullHp; $('bscDbL').hidden = !S.bsc;
  $('xo2').hidden = !vie && !solo; $('xo3').hidden = S.xoModo !== '3vie' && !(solo && DER.ruolo === 'mid');
  $('lxoFc').textContent = S.xoModo === '3vie' ? 'Mid/tweeter Hz' : solo ? (DER.ruolo === 'woofer' ? 'Taglio passa basso Hz' : DER.ruolo === 'mid' ? 'Taglio alto del mid Hz' : 'Taglio passa alto Hz') : 'Frequenza di taglio Hz';
  if (DER.soloTw) { soloTweeter(); return; }
  modoSoloTweeter(false);
  const inp = input();
  if (!valido(inp.driver)) { $('avvisi').innerHTML = `<div class="warn">Mancano dei parametri${DER.main && DER.main !== S.drv && DER.main.nome ? ' di ' + esc(DER.main.nome) : ''}: servono almeno Fs, Qts, Qes, Vas, Sd e Xmax.</div>`; renderComp(); return; }
  P = Calc.progetta(inp);
  gruppoUI();
  P.imb = Calc.imbottitura(P);
  P.xo = Calc.crossover(P, inp.xo);
  DIST = Calc.distinta(P.xo, P.d);
  const [SW, SH] = S.lastra.split('x').map(Number);
  P.nest = Calc.nesting(P.pannelli, SW, SH, num(S.kerf) || 4);
  P.peso = P.pannelli.reduce((s, p) => s + p.qta * p.a * p.b * p.sp, 0) / 1e9 * 750;
  disegnaTutto();
  renderComp(); labora(); dipingi();
  clearTimeout(timer); timer = setTimeout(() => { try { V3.costruisci(P); } catch (e) { console.error(e); } }, 30);
}

function disegnaTutto() {
  notaFinitura();
  const p = P, refl = !!p.port, c = p.al.curva;
  const e = p.ebp;
  const es = S.modoMis === 'esatte';
  document.querySelectorAll('#modoMis button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === S.modoMis));
  $('lW').textContent = 'Larghezza'; $('lH').textContent = 'Altezza'; $('lD').textContent = 'Profondità';
  ['wFisso', 'hFisso', 'dFisso'].forEach((k, i) => { $(k).placeholder = es ? n0([p.ext.W, p.ext.H, p.ext.D][i]) : 'libero'; });
  $('modoNota').textContent = es
    ? 'Scrivi le misure esterne che vuoi. Con tutte e tre scritte il volume nasce dalle misure e il suono cambia di conseguenza.'
    : 'Scrivi lo spazio che hai (nicchia, mobile, bagagliaio). La cassa cambia forma per starci e tiene lo stesso volume e lo stesso accordo.';
  const nomiDim = { H: "l'altezza", W: 'la larghezza', D: 'la profondità' };
  const fzL = [...new Set(p.forzati)].map(k => nomiDim[k]);
  const fz = fzL.length > 1 ? fzL.slice(0, -1).join(', ') + ' e ' + fzL[fzL.length - 1] : (fzL[0] || ''), plur = new Set(p.forzati).size > 1;
  const vinc = p.forzati.length && !p.tutteFisse && !p.stretto ? ` ${fz.charAt(0).toUpperCase() + fz.slice(1)} ${plur ? 'sono' : 'è'} al minimo per far entrare l'altoparlante.` : '';
  const misure = `${n0(p.ext.W)} × ${n0(p.ext.H)} × ${n0(p.ext.D)} mm`;
  const lim = [num(S.wFisso), num(S.hFisso), num(S.dFisso)];
  const piuPiccola = !es && lim.every(x => x > 0) && !p.stretto && (p.ext.W < lim[0] - 5 || p.ext.H < lim[1] - 5 || p.ext.D < lim[2] - 5);
  $('usaTutto').hidden = !piuPiccola;
  $('misNota').textContent = piuPiccola
    ? `La cassa sta già nello spazio: ${misure}, ${n1(p.vNet)} L, suono invariato. Il suono scelto non chiede più volume. Se la vuoi grande quanto lo spazio (${lim.join(' × ')} mm) premi "Usa tutto lo spazio": il volume cresce e il suono cambia.`
    : es
    ? (p.tutteFisse ? `Cassa ${misure}: volume netto ${n1(p.vNet)} L, ricavato dalle tue misure.` : `Cassa ${misure}: le misure vuote si adattano per tenere ${n1(p.vNet)} L.`)
    : (p.stretto ? `Il suono non ci sta del tutto: cassa ${misure} con ${n1(p.vNet)} L invece di ${n1(p.vObiettivo)} L.` : `Cassa ${misure}, ${n1(p.vNet)} L netti: suono invariato.`);
  if (!piuPiccola) $('misNota').textContent += vinc;
  if (p.camera) {
    const cm = p.camera, pz = [];
    if (cm.retro) pz.push(`un divisorio dietro, a ${n0(cm.retro)} mm dal retro`);
    if (cm.cielo) pz.push(`un ripiano in alto, a ${n0(cm.cielo)} mm dal cielo`);
    if (cm.fianco) pz.push(`una parete sul fianco sinistro, a ${n0(cm.fianco)} mm`);
    $('misNota').textContent += ` Suono riportato all'ottimo: ${pz.join(', ')} chiudono ${n1(cm.v)} L di camera morta, sigillata e vuota. Restano ${n1(p.vNet)} L utili, F3 ${n0(p.al.curva.f3)} Hz.`;
  } else if (es && p.tutteFisse && S.ottimizza !== false && p.vNet < p.vObiettivo * 0.97) $('misNota').textContent += ` Il volume è meno dell'ottimale (${n1(p.vObiettivo)} L): una camera morta non può aggiungerlo, serve una cassa più grande.`;
  $('kfig').innerHTML = [
    p.dp ? ['Volume', 'aperto', 1] : ['Volume netto', n1(p.vNet) + ' L', 1],
    [p.tl ? 'Accordo linea' : p.al.fb ? 'Accordo Fb' : p.dp ? 'Risonanza Fs' : 'Risonanza Fc', n1(p.al.fb || p.al.fc) + ' Hz'],
    ['F3 (−3 dB)', c.f3 ? n0(c.f3) + ' Hz' : '—', 1],
    ['Esterno mm', `<span style="font-size:.64em;white-space:nowrap">${n0(p.ext.W)}×${n0(p.ext.H)}×${n0(p.ext.D)}</span>`],
    ['Peso legno', n0(p.peso) + ' kg'],
    ['Lastre ' + S.lastra.replace('x', '×'), String(p.nest.lastre.length)]
  ].map(([l, v, a]) => `<div class="${a ? 'a' : ''}"><small>${l}</small><b>${v}</b></div>`).join('');
  const av = (S.drv.stimato ? ['Misure di montaggio (Ø esterno, foro, profondità, viti) stimate da Sd: copiale dalla scheda del produttore in "Misure di montaggio ed elettriche" (passo Altoparlante) prima di tagliare.'] : []).concat(p.avvisi);
  $('avvisi').innerHTML = av.map(a => `<div class="warn">${esc(a)}</div>`).join('');

  // Risposta
  $('rispTitolo').textContent = `Bassi fino a ${c.f3 ? n0(c.f3) : '—'} Hz a −3 dB` + (c.picco > 0.5 ? `, con ${n1(c.picco)} dB di rinforzo a ${n0(c.fPicco)} Hz` : '');
  const r = [];
  r.push(['F3 / F6 / F10', `${n0(c.f3)} / ${n0(c.f6)} / ${n0(c.f10)} Hz`]);
  if (p.tl) {
    const q = p.tl;
    r.push(['Linea', `${n2(q.L)} m in ${q.n} tratti, accordata a ${n1(q.fL)} Hz`]);
    r.push(['Sezione della linea', `${n0(p.int.W)} × ${n0(q.s)} mm (${n0(q.S)} cm²)`]);
    r.push(['Altoparlante lungo la linea', `a ${n0(q.y)} mm dal capo chiuso (${n0(q.pos * 100)} %)`]);
    r.push(['Bocca', `dietro, in ${q.bassoOut ? 'basso' : 'alto'}, ${n0(p.int.W)} × ${n0(q.s)} mm`]);
  } else if (p.dp) {
    r.push(['Percorso tra davanti e dietro', `${n0(p.dp.D * 100)} cm`]);
    r.push(['Qts dell\'altoparlante', n2(p.d.qts)]);
  } else if (p.dr) {
    const cv = p.al.curva, q = p.port2;
    r.push(['Banda a −3 dB', `${n0(cv.f3)} – ${cv.fh ? n0(cv.fh) : '300+'} Hz`]);
    r.push(['Guadagno nella banda', `${cv.picco >= 0 ? '+' : ''}${n1(cv.picco)} dB`]);
    r.push(['Camera bassa (magnete)', `${n1(p.al.vf)} L a ${n1(p.al.fb)} Hz`]);
    r.push(['Condotto basso', `${n0(p.port.largo)} × ${n0(p.port.alto)} mm, lungo ${n0(p.port.l)} mm${p.port.piega ? ' (piegato a L)' : ''}`]);
    r.push(['Camera alta (cono)', `${n1(p.al.vr)} L a ${n1(p.al.fbr)} Hz`]);
    r.push(['Condotto alto', `${n0(q.largo)} × ${n0(q.alto)} mm, lungo ${n0(q.l)} mm${q.mens ? '' : ' (lo spessore del frontale)'}`]);
    r.push(['Velocità aria a Xmax', `${n1(p.port.v)} e ${n1(q.v)} m/s`]);
  } else if (refl && !p.bp) {
    r.push(['Accordo', n1(p.al.fb) + ' Hz']);
    r.push(['Condotto', p.port.tipo === 'slot' ? `fessura ${n0(p.port.largo)} × ${n0(p.port.alto)} mm` : `${p.port.n} tubo${p.port.n > 1 ? 'i' : ''} Ø int. ${p.port.dia} mm`]);
    r.push(['Area / lunghezza', `${n0(p.port.sp)} cm² / ${n0(p.port.l)} mm`]);
    r.push(['Velocità aria a Xmax', n1(p.port.v) + ' m/s']);
    r.push(['Risonanza del condotto', n0(p.port.fPipe) + ' Hz']);
    r.push(['Riferimento Keele', `${n0(p.al.vbKeele)} L a ${n1(p.al.fbKeele)} Hz`]);
  } else if (p.bp) {
    const cv = p.al.curva;
    r.push(['Banda a −3 dB', `${n0(cv.f3)} – ${cv.fh ? n0(cv.fh) : '300+'} Hz`]);
    r.push(['Guadagno nella banda', `${cv.picco >= 0 ? '+' : ''}${n1(cv.picco)} dB`]);
    r.push(['Camera chiusa (dietro al magnete)', `${n1(p.bp.vr)} L, Qbc ${n2(p.al.qbc)}`]);
    r.push(['Camera accordata', `${n1(p.bp.vf)} L a ${n1(p.al.fb)} Hz`]);
    r.push(['Fessura', `${n0(p.port.largo)} × ${n0(p.port.alto)} mm, lunga ${n0(p.port.l)} mm${p.port.piega ? ' (piegata a L)' : ''}`]);
    r.push(['Velocità aria a Xmax', n1(p.port.v) + ' m/s']);
  } else if (p.al.rad) {
    const q = p.al.rad;
    r.push(['Accordo', n1(p.al.fb) + ' Hz']);
    r.push(['Radiatori passivi', `${q.n} da ${String(q.pol).replace('.', ',')}" (Ø ${q.dout} mm, Sd ${q.sd} cm²)`]);
    r.push(['Massa mobile di ogni radiatore', `${n0(q.mms)} g (con le masse aggiunte)`]);
    r.push(['Escursione lineare minima', `${n1(q.xmax)} mm per lato`]);
    r.push(['Vas del radiatore', `${n0(q.vas)} L${q.vasStimata ? ' (stimata)' : ''}`]);
    r.push(['Buco nella risposta', `${n1(q.fp)} Hz, sotto la banda utile`]);
    r.push(['Riferimento Keele', `${n0(p.al.vbKeele)} L a ${n1(p.al.fbKeele)} Hz`]);
  } else {
    r.push(['Qtc', n2(p.al.qtc)]); r.push(['Fc', n1(p.al.fc) + ' Hz']);
  }
  if (p.d.sg) { const g = p.d.sg; r.unshift(['Altoparlanti', `${g.n} ${Calc.CONF_SUB[g.conf]}`], ['Collegamento', `${g.collNome.toLowerCase()}, ${n1(g.z)} Ω`]); }
  r.push(['EBP (Fs / Qes)', n0(e)]);
  $('rispDati').innerHTML = `<div class="card"><table>${r.map(([a, b]) => `<tr><th>${a}</th><td class="n">${b}</td></tr>`).join('')}</table></div>
   <p class="mut" style="margin-top:10px">${p.tl ? `Valori stimati con ovatta soffice nella linea. Sotto i ${n0(p.al.fb)} Hz il cono è meno frenato: usa il filtro subsonico.` : p.dp ? 'Valori stimati per il pannello da solo, lontano dai muri. I bassi calano perché davanti e dietro si annullano: vanno rialzati con l\'equalizzatore, e il cono si muove molto.' : ''}${p.dr ? `Il doppio reflex suona solo dai due condotti e sopra i ${n0(p.al.curva.fh || 300)} Hz si spegne da solo. Sotto i ${n0(p.al.fb)} Hz il cono è libero: usa sempre il filtro subsonico.` : ''}${p.bp ? `Il passa banda suona solo dalla fessura: sopra i ${n0(p.al.curva.fh || 300)} Hz si spegne da solo, per questo è adatto al sub in auto. Il passa basso dell'amplificatore va a ${n0(num(S.subFc) || 80)} Hz o meno.` : ''}${p.al.rad ? ' Scegli un radiatore con massa regolabile fino al valore indicato (si aggiungono i pesetti forniti) e con l\'escursione indicata: ne servono il doppio dello spostamento d\'aria del woofer.' : ''} In stanza i bassi sotto i 50 Hz di solito salgono di qualche dB.</p>`;
  graf();

  // Misure
  $('misTitolo').textContent = `${n0(p.ext.W)} × ${n0(p.ext.H)} × ${n0(p.ext.D)} mm fuori, ${n1(p.vReale)} L dentro`;
  const vol = [['Aria utile', p.vNet, 1], ['Altoparlante', p.vDrv], ['Condotto', p.vPort], ['Rinforzo e camere', p.vBrace]].filter(v => v[1] > 0.05);
  const mx = Math.max(...vol.map(v => v[1]));
  $('volumi').innerHTML = vol.map(([l, v, a]) => `<div><span>${l}</span><i class="${a ? 'a' : ''}" style="width:${(v / mx * 100).toFixed(1)}%"></i><span class="n">${n1(v)} L</span></div>`).join('');
  $('misDati').innerHTML = `<table style="margin-top:14px">
   <tr><th>Interno L × A × P</th><td class="n">${p.int.W} × ${p.int.H} × ${p.int.D} mm</td></tr>
   <tr><th>Esterno L × A × P</th><td class="n">${n0(p.ext.W)} × ${n0(p.ext.H)} × ${n0(p.ext.D)} mm</td></tr>
   <tr><th>Spessori</th><td class="n">pareti ${p.t} mm, frontale ${p.tb} mm</td></tr>
   <tr><th>Volume lordo interno</th><td class="n">${n1(p.vReale)} L</td></tr></table>`;
  schizzo();

  // Taglio
  taglio();
  // Imbottitura
  const im = p.imb, cm = n1(im.sp / 10);
  $('imbBreve').textContent = `${im.nome}: ${cm} cm su ${n2(im.m2)} m²${im.grammi ? ` + ${im.grammi} g sciolti` : ''}. Nel 3D è lo strato ${{ poliestere: 'bianco', lana: 'color panna', roccia: 'giallo-bruno', bugnato: 'nero', feltro: 'marrone' }[im.mat]}.`;
  $('imbTitolo').textContent = `Imbottitura: ${im.nome.toLowerCase()}, ${cm} cm`;
  $('imbDati').innerHTML = `<div class="row" style="gap:14px;align-items:flex-start"><span style="flex:none;width:64px;height:64px;border-radius:10px;background:${im.colore};border:1px solid var(--line)"></span>
    <p class="big" style="flex:1 1 260px;margin:0">${esc(im.sintesi)}</p></div>
    <div class="kfig" style="margin:16px 0;grid-template-columns:repeat(3,minmax(0,1fr))"><div><small>Spessore</small><b>${cm} cm</b></div><div><small>Superficie</small><b>${n2(im.m2)} m²</b></div><div><small>${im.grammi ? 'Riempimento' : 'Volume aggiunto'}</small><b>${im.grammi ? im.grammi + ' g' : n2(p.vImb) + ' L'}</b></div></div>
    <h3>Pannelli da tagliare</h3><ul class="plain">${im.righe.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <ul class="plain mut">${im.note.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  $('matNota').textContent = {
    poliestere: 'Bianco, non irrita la pelle, si taglia con le forbici, non assorbe umidità. È la scelta più semplice; serve più spessore degli altri.',
    lana: 'Assorbe meglio dell\'ovatta sintetica a pari spessore, soprattutto sui medio-bassi. Costa di più.',
    roccia: 'La più efficace a pari spessore, ma rilascia fibre: chiudila in tessuto non tessuto e usa guanti e mascherina.',
    bugnato: 'Nero, si incolla facilmente. Lavora soprattutto su medi e alti: serve spessore maggiore per i bassi.',
    feltro: 'Pannelli rigidi in fibra di legno, naturali. Occupano più volume: la cassa cresce un po\' per compensare.'
  }[S.materiale] + ' Cambiando materiale il programma ricalcola spessore e misure: il suono resta lo stesso.';
  crossover();
  amplificatore();
  acquisti();
  montaggio();
}

// ---------- Grafico risposta: tutta la banda 10 Hz – 20 kHz, una curva colorata per ogni via ----------
const COL_VIA = { bassi: '#3d8bff', medi: '#5ccf4a', alti: '#ff4a3a' };
// filtri come funzioni di trasferimento complesse, s = j·f/fc
const cx = (re, im) => ({ re, im });
const cmul = (a, b) => cx(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const cdiv = (a, b) => { const d = b.re * b.re + b.im * b.im; return cx((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d); };
const cpow = (a, n) => { let r = cx(1, 0); for (let i = 0; i < n; i++) r = cmul(r, a); return r; };
const UNO = cx(1, 0);
function denFiltro(k, s) {
  const p1 = cx(s.re + 1, s.im), q = (qq) => cx(1 + s.re / qq + (s.re * s.re - s.im * s.im), s.im / qq + 2 * s.re * s.im);
  if (k === '1') return [p1, 1];
  if (k === 'lr2') return [cmul(p1, p1), 2];
  if (k === 'bw2') return [q(Math.SQRT1_2), 2];
  if (k === 'bw3') return [cmul(p1, q(1)), 3];
  if (k === 'lr4') { const b = q(Math.SQRT1_2); return [cmul(b, b), 4]; }
  return [p1, 1];
}
function filtro(k, tipo, fc, f) {
  if (!(fc > 0)) return UNO;
  const s = cx(0, f / fc), [den, n] = denFiltro(k, s);
  return cdiv(tipo === 'hp' ? cpow(s, n) : UNO, den);
}
const PEND = { '1': '6 dB/ott (1° ordine)', lr2: '12 dB/ott (Linkwitz‑Riley)', bw2: '12 dB/ott (Butterworth)', bw3: '18 dB/ott (Butterworth)', lr4: '24 dB/ott (Linkwitz‑Riley)' };
const chiaveOrd = o => Object.keys(Calc.xoFormule).find(k => Calc.xoFormule[k] === o) || 'lr2';
// le vie del progetto: nome, banda, tipo di filtro, polarità, se ha sotto la curva della cassa
function vieGrafico() {
  const x = P.xo || {}, vie = [];
  const nomeDrv = via => { const c = S.sezione === 'comp' ? S.comp.find(c => viaDi(c) === via && c.d) : null; return c ? (c.d.nome || RUOLI[c.ruolo] || '') : P.d && P.d.nome || ''; };
  const ruoloVia = via => { const c = S.sezione === 'comp' ? S.comp.find(c => viaDi(c) === via) : null; return c ? c.ruolo : null; };
  const titolo = via => { const r = ruoloVia(via); if (S.sezione !== 'comp') return 'SUBWOOFER'; return r === 'full' ? 'FULL RANGE' : r === 'coax' ? 'COASSIALE' : r === 'tweeter' ? 'TWEETER' : r === 'mid' ? 'MIDRANGE' : r === 'woofer' ? 'WOOFER' : via.toUpperCase(); };
  if (x.modo === 'sub') {
    const k = x.filtro === 'passivo' && x.uso === 'casa' ? 'lr2' : 'lr4';
    vie.push({ via: 'bassi', titolo: 'SUBWOOFER', nome: nomeDrv('bassi'), da: x.sub || 0, a: x.lp, k, kHp: 'bw2', cassa: true, dove: k === 'lr2' ? 'filtro passivo nella cassa' : 'filtro dell\'amplificatore (consigliato)' });
  } else if (x.modo === '2vie' || x.modo === '3vie') {
    const k = chiaveOrd(x.ord), b = x.bande || {};
    vie.push({ via: 'bassi', titolo: titolo('bassi'), nome: nomeDrv('bassi'), da: b.bassi ? b.bassi[0] : 0, a: b.bassi ? b.bassi[1] : x.f1 || x.f, k, cassa: true });
    if (x.modo === '3vie') vie.push({ via: 'medi', titolo: titolo('medi'), nome: nomeDrv('medi'), da: b.medi ? b.medi[0] : x.f1, a: b.medi ? b.medi[1] : x.f, k, inv: !!x.invertiMid });
    vie.push({ via: 'alti', titolo: titolo('alti'), nome: nomeDrv('alti'), da: b.alti ? b.alti[0] : x.f, a: b.alti ? b.alti[1] : 0, k, inv: !!x.invertiTweeter });
  } else if (x.modo === 'solo') {
    const b = x.bande || {}, via = Object.keys(b)[0] || 'bassi', bb = b[via] || [0, 0];
    const k = x.full ? chiaveOrd(x.ordHp) : chiaveOrd(x.ord);
    vie.push({ via, titolo: titolo(via), nome: nomeDrv(via), da: bb[0] || 0, a: bb[1] || 0, k, cassa: via !== 'alti' && !!P.al });
  } else vie.push({ via: 'bassi', titolo: titolo('bassi'), nome: nomeDrv('bassi'), da: 0, a: 0, k: 'lr2', cassa: true });
  return vie;
}
function graf() {
  const svg = $('chart'), W = svg.clientWidth || 600, picc = W < 520, H = picc ? 330 : 380;
  const m = { l: 34, r: 10, t: 46, b: 34 }, DB0 = 10, DB1 = -30;
  const LF = Math.log(2000);
  const fx = f => m.l + Math.log(f / 10) / LF * (W - m.l - m.r);
  const fy = db => m.t + (DB0 - db) / (DB0 - DB1) * (H - m.t - m.b);
  const cl = db => Math.max(DB1 - 2, Math.min(DB0, db));
  // curva della cassa (calcolata fino a 300 Hz): sopra la prolungo con la pendenza finale
  const cp = P.al ? P.al.curva.pts : null;
  const cassaDb = f => {
    if (!cp) return 0;
    if (f <= cp[cp.length - 1][0]) { let i = 1; while (i < cp.length - 1 && cp[i][0] < f) i++; const [f0, d0] = cp[i - 1], [f1, d1] = cp[i]; return d0 + (d1 - d0) * Math.log(f / f0) / Math.log(f1 / f0); }
    const [fa, da] = cp[cp.length - 6], [fb, db] = cp[cp.length - 1], pend = Math.min(0, (db - da) / Math.log2(fb / fa));
    return db + pend * Math.log2(f / fb);
  };
  const vie = vieGrafico();
  const N = 360, F = Array.from({ length: N + 1 }, (_, i) => 10 * Math.pow(2000, i / N));
  const risp = v => F.map(f => {
    let h = cmul(filtro(v.kHp || v.k, 'hp', v.da, f), filtro(v.k, 'lp', v.a, f));
    if (v.cassa) { const g = Math.pow(10, cassaDb(f) / 20); h = cx(h.re * g, h.im * g); }
    if (v.inv) h = cx(-h.re, -h.im);
    return h;
  });
  const curve = vie.map(risp), dB = h => 20 * Math.log10(Math.max(1e-6, Math.hypot(h.re, h.im)));
  const somma = F.map((f, i) => curve.reduce((a, c) => cx(a.re + c[i].re, a.im + c[i].im), cx(0, 0)));
  const path = pts => pts.map((d, i) => (i ? 'L' : 'M') + fx(F[i]).toFixed(1) + ',' + fy(cl(d)).toFixed(1)).join('');
  let s = `<defs>${vie.map((v, i) => `<linearGradient id="gv${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${COL_VIA[v.via]}" stop-opacity=".75"/><stop offset="1" stop-color="${COL_VIA[v.via]}" stop-opacity=".05"/></linearGradient>`).join('')}</defs>`;
  s += `<rect x="0" y="0" width="${W}" height="${H}" rx="12" fill="#0e2129"/>`;
  // griglia: righe ogni 5 dB, colonne a 1-2-…-9 per decade
  for (let db = DB0; db >= DB1; db -= 5) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${fy(db)}" y2="${fy(db)}" stroke="#2c444d" stroke-width="${db === 0 ? 1.4 : 0.8}"/><text x="${m.l - 5}" y="${fy(db) + 4}" text-anchor="end" font-size="10.5" font-weight="700" fill="#e9e6e0">${db > 0 ? '+' + db : db}</text>`;
  for (let dec = 10; dec < 20000; dec *= 10) for (let k = 1; k < 10; k++) { const f = dec * k; if (f > 20000) break; s += `<line y1="${m.t}" y2="${H - m.b}" x1="${fx(f)}" x2="${fx(f)}" stroke="${k === 1 ? '#55555c' : '#26262b'}" stroke-width="${k === 1 ? 1 : 0.8}"/>`; }
  const etF = picc ? [10, 50, 100, 500, '1k', '5k', '10k', '20k'] : [10, 20, 50, 100, 200, 500, '1k', '2k', '5k', '10k', '20k'];
  etF.forEach(t => { const f = typeof t === 'string' ? parseFloat(t) * 1000 : t; s += `<text x="${fx(f)}" y="${H - m.b + 15}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#e9e6e0">${t}</text>`; });
  s += `<text x="${(m.l + W - m.r) / 2}" y="${H - 6}" text-anchor="middle" font-size="10.5" fill="#bdb8ae">Frequenza (Hz)</text><text x="${m.l - 5}" y="${m.t - 8}" text-anchor="end" font-size="10.5" font-weight="700" fill="#e9e6e0">dB</text>`;
  // aree colorate e curve delle vie
  curve.forEach((c, i) => {
    const d = c.map(dB), p = path(d);
    s += `<path d="${p}L${fx(20000).toFixed(1)},${fy(DB1)}L${fx(10)},${fy(DB1)}Z" fill="url(#gv${i})" clip-path="url(#clipG)"/><path d="${p}" fill="none" stroke="${COL_VIA[vie[i].via]}" stroke-width="2.4" clip-path="url(#clipG)"/>`;
  });
  s = s.replace('</defs>', `<clipPath id="clipG"><rect x="${m.l}" y="${m.t}" width="${W - m.l - m.r}" height="${H - m.t - m.b}"/></clipPath></defs>`);
  // somma acustica (se più vie) e cassa nell'altro tipo, per confronto
  if (vie.length > 1) s += `<path d="${path(somma.map(dB))}" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="5 4" clip-path="url(#clipG)"/>`;
  if (P.al && !P.bp && !P.dr && !P.tl && !P.dp) {
    const altro = Calc.allineamento(P.d, P.inp.tipo === 'reflex' ? 'chiusa' : 'reflex', P.inp.suono);
    s += `<path d="${altro.curva.pts.map(([f, d], i) => (i ? 'L' : 'M') + fx(f).toFixed(1) + ',' + fy(cl(d)).toFixed(1)).join('')}" fill="none" stroke="#9a968e" stroke-width="1.4" stroke-dasharray="2 3" clip-path="url(#clipG)"/>`;
  }
  // titoli sopra ogni banda
  vie.forEach((v, i) => {
    const f0 = v.da > 0 ? v.da : 10, f1 = v.a > 0 ? v.a : 20000, xc = Math.max(m.l + 30, Math.min(W - m.r - 30, (fx(f0) + fx(f1)) / 2));
    const tipo = v.da > 0 && v.a > 0 ? 'passa banda' : v.a > 0 ? 'passa basso' : v.da > 0 ? 'passa alto' : 'senza filtro';
    s += `<text x="${xc}" y="${m.t - 26}" text-anchor="middle" font-size="${picc ? 10.5 : 12.5}" font-weight="800" fill="${COL_VIA[v.via]}">${esc(v.titolo)}</text><text x="${xc}" y="${m.t - 13}" text-anchor="middle" font-size="${picc ? 9.5 : 11}" fill="${COL_VIA[v.via]}">(${tipo})</text>`;
  });
  // punti di incrocio tra vie vicine
  const incroci = [];
  for (let i = 0; i + 1 < vie.length; i++) {
    const a = curve[i].map(dB), b = curve[i + 1].map(dB); let j = -1;
    for (let k = 1; k <= N; k++) if ((a[k - 1] - b[k - 1]) * (a[k] - b[k]) <= 0 && F[k] > 15) { j = k; break; }
    if (j < 0) continue;
    const f = F[j], lv = (a[j] + b[j]) / 2; incroci.push({ f, lv, n: i + 1 });
    const X = fx(f), Y = fy(cl(lv)), ft = f >= 1000 ? (f / 1000).toFixed(1).replace('.', ',') + ' kHz' : Math.round(f) + ' Hz';
    s += `<line x1="${X}" x2="${X}" y1="${m.t}" y2="${H - m.b}" stroke="#ffffff" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    s += `<text x="${X}" y="${m.t + 12}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff" paint-order="stroke" stroke="#0e2129" stroke-width="3">INCROCIO ${i + 1}</text><text x="${X}" y="${m.t + 25}" text-anchor="middle" font-size="11" font-weight="800" fill="#fff" paint-order="stroke" stroke="#0e2129" stroke-width="3">${ft}</text>`;
    s += `<circle cx="${X}" cy="${Y}" r="4.5" fill="none" stroke="#fff" stroke-width="1.6"/><text x="${X}" y="${Y + 18}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" paint-order="stroke" stroke="#0e2129" stroke-width="3">${lv.toFixed(0).replace('-', '−')} dB</text>`;
  }
  const f3 = P.al && P.al.curva.f3;
  if (f3) s += `<circle cx="${fx(f3)}" cy="${fy(-3)}" r="4" fill="#ffd27a"/><text x="${fx(f3) + 6}" y="${fy(-3) - 6}" font-size="10.5" font-weight="700" fill="#ffd27a" paint-order="stroke" stroke="#0e2129" stroke-width="3">F3 ${Math.round(f3)} Hz</text>`;
  svg.style.height = H + 'px'; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s;
  // riquadri sotto: una scheda per via, come sul foglio di taratura
  const ff = f => f >= 1000 ? (f / 1000).toFixed(1).replace('.', ',') + ' kHz' : Math.round(f) + ' Hz';
  const el = $('chartVie'); if (!el) return;
  el.innerHTML = vie.map((v, i) => {
    const r = [];
    if (v.da > 0) r.push([S.sezione === 'sub' && x0(v) ? 'Subsonico (passa alto)' : 'Filtro passa alto', ff(v.da)]);
    if (v.a > 0) r.push(['Filtro passa basso', ff(v.a)]);
    if (v.da > 0 || v.a > 0) r.push(['Pendenza', PEND[v.a > 0 ? v.k : v.kHp || v.k] || '']);
    if (v.dove) r.push(['Dove', v.dove]);
    if (v.inv) r.push(['Polarità', 'invertita (+ e − scambiati)']);
    const inc = incroci.filter(q => q.n === i || q.n === i + 1).map(q => `${q.lv.toFixed(0).replace('-', '−')} dB a ${ff(q.f)}`);
    if (!r.length) r.push(['Filtro', 'nessuno, collegato diretto']);
    return `<div class="viaCard" style="--c:${COL_VIA[v.via]}"><b>${esc(v.titolo)}</b>${v.nome ? `<small>${esc(v.nome)}</small>` : ''}<table>${r.map(([a, b]) => `<tr><th>${a}</th><td>${esc(b)}</td></tr>`).join('')}</table>${inc.length ? `<p>Livello al punto di incrocio:</p><div class="incr">${inc.map(t => `<span>${t}</span>`).join('')}</div>` : ''}</div>`;
  }).join('') + `<p class="mut viaNota">Curve colorate: ogni altoparlante con il suo filtro${P.al ? ' e la sua cassa' : ''}. ${vie.length > 1 ? 'Tratteggio bianco: la somma, cioè quello che senti. ' : ''}${P.al && !P.bp && !P.dr && !P.tl && !P.dp ? `Puntini grigi: lo stesso driver in ${P.inp.tipo === 'reflex' ? 'cassa chiusa' : 'reflex'}, per confronto. ` : ''}Sopra i 300 Hz la curva è teorica: i filtri sono ideali e i livelli degli altoparlanti già pareggiati (con le resistenze del crossover). Dopo il montaggio regola i livelli a orecchio nel punto d'ascolto.</p>`;
}
const x0 = v => v.titolo === 'SUBWOOFER';
const roC = new ResizeObserver(() => P && graf()); roC.observe($('chart'));

// ---------- Quote ----------
function quota(x1, y1, x2, y2, txt, off, fs) {
  // linea di quota tra due punti, spostata di off (perpendicolare)
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = -dy / L * off, ny = dx / L * off;
  const a = [x1 + nx, y1 + ny], b = [x2 + nx, y2 + ny], k = fs * 0.4;
  const vert = Math.abs(dx) < Math.abs(dy);
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  return `<g stroke="var(--mut)" stroke-width="${fs / 14}" fill="none"><line x1="${x1}" y1="${y1}" x2="${a[0]}" y2="${a[1]}" stroke-dasharray="${fs / 4}"/><line x1="${x2}" y1="${y2}" x2="${b[0]}" y2="${b[1]}" stroke-dasharray="${fs / 4}"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>
   <line x1="${a[0] - k}" y1="${a[1] + k}" x2="${a[0] + k}" y2="${a[1] - k}"/><line x1="${b[0] - k}" y1="${b[1] + k}" x2="${b[0] + k}" y2="${b[1] - k}"/></g>
   <text x="${mx}" y="${my}" font-size="${fs}" fill="var(--ink)" text-anchor="middle" ${vert ? `transform="rotate(-90 ${mx} ${my})" dy="${-fs * 0.35}"` : `dy="${-fs * 0.35}"`}>${txt}</text>`;
}

function schizzo() {
  const p = P, { W: We, H: He, D: De } = p.ext, t = p.t, tb = p.tb, refl = !!p.port;
  const fs = Math.max(We, He, De) / 28, gap = Math.max(We, De) * 0.35, M = fs * 4;
  const Y = y => He - y; // da coordinate dal basso
  let s = '';
  const mdf = 'fill="var(--mdf)" fill-opacity=".85" stroke="var(--ink)" stroke-width="' + fs / 10 + '"';
  // vista frontale
  s += `<text x="${We / 2}" y="${-fs * 2.6}" font-size="${fs * 1.1}" font-weight="700" text-anchor="middle" fill="var(--ink)">Vista frontale</text>`;
  s += `<rect x="0" y="0" width="${We}" height="${He}" ${mdf}/>`;
  if (refl && p.port.tipo === 'slot') s += `<rect x="${t}" y="${Y(t + p.slotH)}" width="${p.int.W}" height="${p.slotH}" fill="#111"/>`;
  const bx = t, by0 = t + p.yBaffle0, R2 = p.port2;
  if (R2) s += `<rect x="${t}" y="${t}" width="${p.int.W}" height="${R2.alto}" fill="#111"/>`;
  const w = p.fori.woofer, WW = p.fori.woofers || [w];
  if (w.lato) WW.forEach(q => { const x = q.lato > 0 ? We - t : t, k = -q.lato, y = Y(by0 + q.y); s += `<path d="M${x + (k < 0 ? t : -t)},${y - q.dout / 2} L${x + k * p.d.prof * 0.4},${y - q.d * 0.2} L${x + k * (p.d.prof - t)},${y - q.d * 0.22} L${x + k * (p.d.prof - t)},${y + q.d * 0.22} L${x + k * p.d.prof * 0.4},${y + q.d * 0.2} L${x + (k < 0 ? t : -t)},${y + q.dout / 2}" fill="none" stroke="var(--ink)" stroke-dasharray="${fs / 2}" stroke-width="${fs / 8}"/>`; });
  else if (p.dr) { const yd = Y(t + p.dr.yD + t); s += `<line x1="${t}" x2="${We - t}" y1="${yd}" y2="${yd}" stroke="var(--ink)" stroke-dasharray="${fs / 2}" stroke-width="${fs / 8}"/>`; [...new Map(WW.map(q => [Math.round(q.x), q])).values()].forEach(q => { const k = q.inv ? -1 : 1, x = bx + q.x, dp = p.d.prof; s += `<path d="M${x - q.dout / 2},${yd} L${x - q.d * 0.2},${yd + k * dp * 0.55} L${x - q.d * 0.22},${yd + k * dp} L${x + q.d * 0.22},${yd + k * dp} L${x + q.d * 0.2},${yd + k * dp * 0.55} L${x + q.dout / 2},${yd}" fill="none" stroke="var(--ink)" stroke-dasharray="${fs / 2}" stroke-width="${fs / 8}"/>`; }); s += quota(0, yd, 0, He, n0(t + p.dr.yD + t), -M * 0.45, fs * 0.8); }
  else WW.forEach(w => { if (p.bp) s += `<circle cx="${bx + w.x}" cy="${Y(by0 + w.y)}" r="${w.dout / 2}" fill="none" stroke="var(--ink)" stroke-dasharray="${fs / 2}" stroke-width="${fs / 10}"/><text x="${bx + w.x}" y="${Y(by0 + w.y)}" font-size="${fs * 0.8}" text-anchor="middle" fill="var(--ink)">altoparlante dentro, sul divisorio</text>`;
  else s += `<circle cx="${bx + w.x}" cy="${Y(by0 + w.y)}" r="${w.dout / 2}" fill="#2a2724" stroke="#000" stroke-width="${fs / 8}"/><circle cx="${bx + w.x}" cy="${Y(by0 + w.y)}" r="${w.d / 2 * 0.86}" fill="#3a3632"/><circle cx="${bx + w.x}" cy="${Y(by0 + w.y)}" r="${w.d / 2 * (w.inv ? 0.45 : 0.22)}" fill="${w.inv ? '#77716a' : '#1a1816'}"/>`; });
  if (p.fori.tweeter) { const tw = p.fori.tweeter; s += `<circle cx="${bx + tw.x}" cy="${Y(by0 + tw.y)}" r="${tw.dout / 2}" fill="#2a2724"/><circle cx="${bx + tw.x}" cy="${Y(by0 + tw.y)}" r="${tw.d / 3}" fill="#58524b"/>`; }
  if (p.fori.mid) { const mi = p.fori.mid; s += `<circle cx="${bx + mi.x}" cy="${Y(by0 + mi.y)}" r="${mi.dout / 2}" fill="#2a2724"/><circle cx="${bx + mi.x}" cy="${Y(by0 + mi.y)}" r="${mi.d / 2 * 0.8}" fill="#3a3632"/>`; }
  (p.fori.tubi || []).forEach(tu => { s += `<circle cx="${bx + tu.x}" cy="${Y(by0 + tu.y)}" r="${tu.d / 2}" fill="#111"/>`; });
  (p.fori.pr || []).forEach(q => { s += `<circle cx="${bx + q.x}" cy="${Y(by0 + q.y)}" r="${q.dout / 2}" fill="#2a2724" stroke="#000" stroke-width="${fs / 8}"/><circle cx="${bx + q.x}" cy="${Y(by0 + q.y)}" r="${q.d / 2 * 0.86}" fill="#4a4540"/>`; });
  s += quota(0, He, We, He, n0(We), M * 0.9, fs);
  s += quota(0, He, 0, 0, n0(He), -M * 0.9, fs);
  if (!w.lato && !p.dr) s += quota(bx + w.x, Y(by0 + w.y), bx + w.x, He, n0(by0 + w.y), w.dout / 2 + fs * 1.2, fs * 0.8);
  // sezione laterale (fronte a destra)
  const ox = We + gap;
  s += `<g transform="translate(${ox},0)">`;
  s += `<text x="${De / 2}" y="${-fs * 2.6}" font-size="${fs * 1.1}" font-weight="700" text-anchor="middle" fill="var(--ink)">Sezione laterale</text>`;
  s += `<rect x="0" y="0" width="${De}" height="${He}" fill="var(--pan)" stroke="var(--ink)" stroke-width="${fs / 10}"/>`;
  s += `<rect x="0" y="${He - t}" width="${De}" height="${t}" ${mdf}/><rect x="0" y="0" width="${De}" height="${t}" ${mdf}/>`;
  { const hR = p.dp ? p.dp.hT : p.tl ? p.int.H - p.tl.s : p.int.H; s += `<rect x="0" y="${Y(t + (p.retroY || 0) + hR)}" width="${t}" height="${hR}" ${mdf}/>`; }
  const Df = De - (p.nic || 0); // faccia del frontale (arretrata nel push-pull)
  s += `<rect x="${Df - tb}" y="${Y(t + p.yBaffle0 + p.hBaffle)}" width="${tb}" height="${p.hBaffle}" ${mdf}/>`;
  const lO = refl ? p.port.lOriz || p.port.l : 0, pg = refl && p.port.piega;
  if (refl && p.port.tipo === 'slot') {
    s += `<rect x="${Df - lO}" y="${Y(t + p.slotH + t)}" width="${lO}" height="${t}" ${mdf}/>`;
    if (pg) s += `<rect x="${t + p.slotH}" y="${Y(t + p.slotH + t + pg.lv)}" width="${t}" height="${pg.lv}" ${mdf}/>`;
  }
  if (R2 && R2.mens) s += `<rect x="${Df - R2.l}" y="${t + R2.alto}" width="${R2.l}" height="${t}" ${mdf}/>`;
  if (refl && p.port.tipo === 'tubo') {
    const tu = p.fori.tubi[0], yc = t + p.yBaffle0 + tu.y;
    s += `<rect x="${Df - lO}" y="${Y(yc + tu.d / 2)}" width="${lO}" height="${tu.d}" fill="none" stroke="var(--ink)" stroke-width="${fs / 6}"/>`;
    if (pg) s += `<rect x="${Df - lO - tu.d / 2}" y="${Y(yc + pg.lv)}" width="${tu.d}" height="${pg.lv}" fill="none" stroke="var(--ink)" stroke-width="${fs / 6}"/>`;
  }
  if (p.tl) { const q = p.tl; for (let i = 1; i < q.n; i++) { const x = Df - tb - i * q.s - (i - 1) * t - t, h = p.int.H - q.s; s += `<rect x="${x}" y="${i % 2 ? t : t + q.s}" width="${t}" height="${h}" ${mdf}/>`; }
    const X = i => Df - tb - (i + 0.5) * q.s - i * t, a = t + q.s * 0.35, b = He - t - q.s * 0.35; let dd = `M${X(0)},${a}`; for (let i = 0; i < q.n; i++) { const giu = i % 2 === 0; dd += ` L${X(i)},${giu ? b : a} L${i < q.n - 1 ? X(i + 1) : -fs},${giu ? b : a}`; }
    s += `<path d="${dd}" fill="none" stroke="var(--acc2)" stroke-width="${fs / 6}" stroke-dasharray="${fs / 2} ${fs / 3}"/><text x="${X(q.n - 1)}" y="${He / 2}" font-size="${fs * 0.8}" text-anchor="middle" fill="var(--mut)" transform="rotate(-90 ${X(q.n - 1)} ${He / 2})">linea ${n0(q.L * 1000)}</text>`; s += quota(X(q.n - 1) - q.s / 2, He / 2, X(q.n - 1) + q.s / 2, He / 2, n0(q.s), fs * 5, fs * 0.8); }
  if (p.brace) s += `<rect x="${Df - tb - p.brace.z - t}" y="${Y(t + p.yBaffle0 + p.hBaffle)}" width="${t}" height="${p.hBaffle}" fill="var(--mdf)" fill-opacity=".45" stroke="var(--ink)" stroke-dasharray="${fs / 3}" stroke-width="${fs / 12}"/>`;
  // profilo driver: uno per ogni altezza
  const dp = p.d.prof;
  if (w.lato) WW.filter(q => q.lato > 0).forEach(q => { s += `<circle cx="${De - q.z}" cy="${Y(t + p.yBaffle0 + q.y)}" r="${q.dout / 2}" fill="#2a2724"/><circle cx="${De - q.z}" cy="${Y(t + p.yBaffle0 + q.y)}" r="${q.d / 2 * 0.86}" fill="#3a3632"/>`; });
  const cono = (x, k, cy) => { s += `<path d="M${x},${cy - w.dout / 2} L${x + k * dp * 0.55},${cy - w.d * 0.18} L${x + k * dp},${cy - w.d * 0.22} L${x + k * dp},${cy + w.d * 0.22} L${x + k * dp * 0.55},${cy + w.d * 0.18} L${x},${cy + w.dout / 2}" fill="#2a2724" fill-opacity=".85"/>`; };
  const cyTutti = w.lato || p.dr ? [] : [...new Map(WW.map(q => [Math.round(q.y) + (q.inv ? 'i' : ''), q])).values()];
  const tunS = (x, k, cy) => { const u = p.tun; s += `<rect x="${k > 0 ? x : x - u.Do}" y="${cy - u.Ho / 2}" width="${u.Do}" height="${u.Ho}" fill="none" stroke="var(--ink)" stroke-width="${t * 0.8}" stroke-opacity=".45"/>`; };
  if (p.dr) {
    const yd = Y(t + p.dr.yD + t), dc = [...new Map(WW.map(q => [Math.round(q.y) + (q.inv ? 'i' : ''), q])).values()];
    s += `<rect x="${t}" y="${yd}" width="${p.int.D}" height="${t}" ${mdf}/>`;
    const conoV = (x, y, k) => { s += `<path d="M${x - w.dout / 2},${y} L${x - w.d * 0.18},${y + k * dp * 0.55} L${x - w.d * 0.22},${y + k * dp} L${x + w.d * 0.22},${y + k * dp} L${x + w.d * 0.18},${y + k * dp * 0.55} L${x + w.dout / 2},${y}" fill="#2a2724" fill-opacity=".85"/>`; };
    dc.forEach(q => { const x = De - q.z; if (p.tun) { const u = p.tun; s += `<rect x="${x - u.Wo / 2}" y="${yd + t}" width="${u.Wo}" height="${u.Do}" fill="none" stroke="var(--ink)" stroke-width="${t * 0.8}" stroke-opacity=".45"/>`; conoV(x, yd + t + u.Do, 1); } conoV(x, yd, q.inv ? -1 : 1); });
    s += quota(Df - R2.l, t, Df, t, n0(R2.l), M * 0.5 + R2.alto, fs * 0.8);
  } else if (p.bp) {
    const xd = Df - tb - p.bp.dr - t; // faccia posteriore del divisorio, l'altoparlante guarda indietro
    s += `<rect x="${xd}" y="${Y(t + p.yBaffle0 + p.hBaffle)}" width="${t}" height="${p.hBaffle}" ${mdf}/>`;
    cyTutti.forEach(q => { const cy = Y(t + p.yBaffle0 + q.y); if (p.tun) { tunS(xd + t, 1, cy); cono(xd + t + p.tun.Do, 1, cy); } cono(xd, q.inv ? -1 : 1, cy); });
    s += `<text x="${Df - tb - p.bp.dr / 2}" y="${t + fs * 1.6}" font-size="${fs * 0.75}" text-anchor="middle" fill="var(--mut)">chiusa</text><text x="${t + p.bp.df / 2}" y="${t + fs * 1.6}" font-size="${fs * 0.75}" text-anchor="middle" fill="var(--mut)">accordata</text>`;
  } else cyTutti.forEach(q => { const cy = Y(t + p.yBaffle0 + q.y); if (p.tun) { tunS(Df - tb, -1, cy); cono(Df - tb - p.tun.Do, -1, cy); } cono(q.inv || ((p.tl || p.dp) && !p.tun) ? Df : Df - tb, q.inv ? 1 : -1, cy); });
  s += quota(0, He, De, He, n0(De), M * 0.9, fs);
  if (refl) s += quota(Df - lO, He - t, Df, He - t, (pg ? 'condotto a L ' : 'condotto ') + n0(p.port.l), -M * 0.5 - (p.port.tipo === 'slot' ? p.slotH : 0), fs * 0.8);
  s += `<text x="${De / 2}" y="${-fs * 1.2}" font-size="${fs * 0.8}" text-anchor="middle" fill="var(--mut)">interno ${p.int.W} × ${p.int.H} × ${p.int.D}</text>`;
  s += `</g>`;
  const VW = We + gap + De;
  const svg = $('schizzo');
  svg.setAttribute('viewBox', `${-M * 1.6} ${-M * 1.2} ${VW + M * 2.4} ${He + M * 2.6}`);
  svg.innerHTML = s;
}

// ---------- Taglio ----------
function foriTesto(pan) {
  const p = P, out = [];
  if (pan.fori) {
    const w = p.fori.woofer, WW = (p.fori.woofers || [w]).filter(q => !q.lato);
    WW.forEach((q, i) => out.push(`Foro altoparlante${WW.length > 1 ? ' ' + (i + 1) : ''} Ø ${n0(q.d)}, centro a ${n0(q.x)} da sinistra e ${n0(q.y)} ${p.dr ? 'dal bordo dietro' : 'dal basso'}${p.dr ? (q.inv ? ' (altoparlante girato, magnete in su)' : ' (l\'altoparlante si monta da sopra, cono in su)') : q.inv ? ' (altoparlante girato, magnete ' + (pan.id === 'dv' ? 'verso il retro)' : 'fuori)') : pan.id === 'dv' ? ' (l\'altoparlante si monta sulla faccia verso il retro)' : ''}`));
    if (WW.length && (pan.id === 'fr' || pan.id === 'dv') && w.viti) out.push(`${WW.length > 1 ? 'Per ogni foro ' : ''}${w.viti} fori Ø ${n1(w.dViti)} su circonferenza Ø ${n0(w.cViti)}`);
    if (pan.id === 'fr2') out.push('Strato interno: stesso foro, smussa il bordo posteriore a 45° per far respirare il cono');
    if (p.fori.mid) { const mi = p.fori.mid; out.push(`Foro mid Ø ${n0(mi.d)}, centro a ${n0(mi.x)} da sinistra e ${n0(mi.y)} dal basso`); }
    if (p.fori.tweeter) { const tw = p.fori.tweeter; out.push(`Foro tweeter Ø ${n0(tw.d)}, centro a ${n0(tw.x)} da sinistra e ${n0(tw.y)} dal basso`); }
    (p.fori.pr || []).forEach((q, i) => out.push(`Foro radiatore passivo${p.fori.pr.length > 1 ? ' ' + (i + 1) : ''} Ø ${n0(q.d)}, centro a ${n0(q.x)} da sinistra e ${n0(q.y)} dal basso (controlla il foro sulla scheda del radiatore scelto)`));
    (p.fori.tubi || []).forEach((tu, i) => out.push(`Foro tubo ${i + 1} Ø ${n0(tu.d)}, centro a ${n0(tu.x)} da sinistra e ${n0(tu.y)} dal basso`));
  }
  if (pan.terminale) {
    const y = n0(p.term ? p.term.y : Math.min(pan.b * 0.25, 160)), at = p.term ? p.term.at : p.inp.attacchi;
    if (at === 'banana') out.push(`2 fori Ø 10 per i morsetti a banana, interasse 19 mm, centrati a ${n0(pan.a / 2)} da sinistra e ${y} dal basso (rosso a destra guardando il retro)`);
    else if (at === 'speakon') out.push(`Foro Speakon Ø 24, centro a ${n0(pan.a / 2)} da sinistra e ${y} dal basso, più 2 viti M3`);
    else out.push(`Foro per la vaschetta Ø ${n0(p.inp.terminale)}, centro a ${n0(pan.a / 2)} da sinistra e ${y} dal basso`);
  }
  if (pan.id === 'mr' || pan.id === 'mf' || pan.id === 'mc') out.push('Camera chiusa del mid, incollata al frontale interno attorno al foro del mid e sigillata');
  if (pan.id === 'cm') out.push(`Va a ${n0(p.camera.retro)} mm dal retro, incollato su listelli 20 × 20 e sigillato: la camera dietro resta vuota`);
  if (pan.id === 'cm2') out.push(`Va a ${n0(p.camera.cielo)} mm dal cielo, su listelli e sigillato`);
  if (pan.id === 'cm3') out.push(`Va a ${n0(p.camera.fianco)} mm dal fianco sinistro, su listelli e sigillato`);
  if (pan.finestra) out.push(`Finestra ${n0(pan.a - 2 * pan.finestra)} × ${n0(pan.b - 2 * pan.finestra)}, cornice ${n0(pan.finestra)} mm`);
  if (pan.id === 'ms') out.push(`Fessura sotto la mensola: ${p.slotH} mm. Il bordo anteriore va a filo del frontale` + (p.port.piega ? `; il bordo posteriore resta a ${p.slotH} mm dal retro` : ''));
  if (pan.id === 'pl') out.push(p.tl.n > 2 ? `Tra i fianchi, paralleli al frontale, a ${n0(p.tl.s)} mm uno dall'altro: il primo tocca il cielo e lascia aperti ${n0(p.tl.s)} mm in basso, il secondo tocca il fondo e lascia aperto in alto${p.tl.n > 3 ? ', il terzo come il primo' : ''}` : `Tra i fianchi, parallelo al frontale, a ${n0(p.tl.s)} mm dal frontale: tocca il cielo e lascia aperti ${n0(p.tl.s)} mm in basso`);
  if (pan.id === 're' && p.tl) out.push(`Va a filo del ${p.tl.bassoOut ? 'cielo' : 'fondo'}: i ${n0(p.tl.s)} mm che restano aperti in ${p.tl.bassoOut ? 'basso' : 'alto'} sono la bocca della linea`);
  if (pan.id === 're' && p.dp) out.push('In basso dietro, tra le ali: il resto resta aperto');
  if (pan.id === 'dv' && p.dr) out.push(`Orizzontale, con la faccia di sopra a ${n0(p.dr.yD + p.t)} mm dal fondo interno, tra fianchi, frontale e retro: sigillalo tutto intorno`);
  if (pan.id === 'ma') out.push(`Fessura tra la mensola e il cielo: ${p.port2.alto} mm. Il bordo anteriore va a filo del frontale`);
  if (pan.id === 'mv') out.push(`In piedi sulla fine della mensola, a ${p.slotH} mm dal retro, tra i fianchi: fa salire il condotto lungo il retro (condotto piegato a L)`);
  if (pan.foriLato) p.fori.woofers.filter(q => q.lato > 0).forEach(q => out.push(`Foro altoparlante Ø ${n0(q.d)} in tutti e due i fianchi, centro a ${n0(q.y + p.yBaffle0)} dal bordo basso e ${n0(q.z)} dal bordo davanti` + (q.viti ? `, con ${q.viti} fori Ø ${n1(q.dViti)} su circonferenza Ø ${n0(q.cViti)}` : '')));
  if (pan.id === 'ur') out.push(`Foro Ø ${n0(pan.foroMod.d)} al centro: qui si monta il secondo altoparlante, dalla faccia posteriore`);
  if (pan.id === 'uf' || pan.id === 'uc') out.push('Tunnel chiuso tra i due altoparlanti, incollato dietro al foro e sigillato');
  if (pan.id === 'cf') out.push('Coprono i fianchi: misure piene esterne');
  if (pan.id === 'fi') out.push('Tra cielo e fondo');
  return out;
}
function svgPannello(pan, fsx) {
  const fs = Math.max(pan.a, pan.b) / 14, M = fs * 3;
  const Y = y => pan.b - y;
  let s = `<rect x="0" y="0" width="${pan.a}" height="${pan.b}" fill="var(--mdf)" fill-opacity=".8" stroke="var(--ink)" stroke-width="${fs / 10}"/>`;
  Calc.disegnaFori(P, pan, (x, y, d) => { s += `<circle cx="${x}" cy="${Y(y)}" r="${d / 2}" fill="var(--pan)" stroke="var(--acc2)" stroke-width="${fs / 10}"/>`; },
    (x, y, w, h) => { s += `<rect x="${x}" y="${Y(y + h)}" width="${w}" height="${h}" fill="var(--pan)" stroke="var(--acc2)" stroke-width="${fs / 10}"/>`; });
  if (pan.fori) (P.fori.woofers || [P.fori.woofer]).filter(q => !q.lato).forEach(w => {
    s += `<line x1="${w.x}" y1="${Y(w.y) - w.d * 0.6}" x2="${w.x}" y2="${Y(w.y) + w.d * 0.6}" stroke="var(--acc2)" stroke-width="${fs / 16}" stroke-dasharray="${fs / 2} ${fs / 4}"/><line y1="${Y(w.y)}" x1="${w.x - w.d * 0.6}" y2="${Y(w.y)}" x2="${w.x + w.d * 0.6}" stroke="var(--acc2)" stroke-width="${fs / 16}" stroke-dasharray="${fs / 2} ${fs / 4}"/>`;
  });
  s += quota(0, pan.b, pan.a, pan.b, n0(pan.a), M * 0.8, fs);
  s += quota(0, pan.b, 0, 0, n0(pan.b), -M * 0.8, fs);
  return `<svg viewBox="${-M * 1.2} ${-fs} ${pan.a + M * 1.4} ${pan.b + M * 1.4}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
function taglio() {
  const p = P;
  const tot = p.pannelli.reduce((s, x) => s + x.qta, 0);
  $('taglioTitolo').textContent = `${tot} pannelli in MDF ${p.t} mm, ${n2(p.nest.area)} m² in tutto`;
  $('tabTaglio').innerHTML = `<thead><tr><th>Pannello</th><th class="n">Q.tà</th><th class="n">Larghezza</th><th class="n">Altezza / prof.</th><th class="n">Spessore</th><th>Lavorazioni</th></tr></thead><tbody>` +
    p.pannelli.map(x => `<tr><td><b>${esc(siglaTxt(x))}</b> ${esc(x.nome)}</td><td class="n">${x.qta}</td><td class="n">${x.a}</td><td class="n">${x.b}</td><td class="n">${x.sp}</td><td>${foriTesto(x).map(esc).join('<br>')}</td></tr>`).join('') + '</tbody>';
  $('pannelli').innerHTML = p.pannelli.map(x => `<figure><figcaption><b>${esc(siglaTxt(x))}</b> ${esc(x.nome)}${x.qta > 1 ? ' × ' + x.qta : ''}</figcaption>${svgPannello(x)}<p class="mut" style="font-size:13px;margin:6px 0 0">${foriTesto(x).map(esc).join('. ')}</p></figure>`).join('') +
    `<figure><figcaption>Prima di tagliare</figcaption><p style="margin:0">Controlla con il calibro il diametro del foro e la profondità sul tuo altoparlante: i dati delle schede a volte differiscono dal pezzo reale. Il frontale va tagliato per ultimo, dopo la verifica.</p></figure>`;
  const [SW, SH] = S.lastra.split('x').map(Number);
  const fs = SW / 30;
  $('nesting').innerHTML = (p.nest.fuori.length ? `<div class="warn">Pannelli più grandi della lastra: ${p.nest.fuori.map(x => esc(x.nome)).join(', ')}</div>` : '') +
    `<p class="mut">Resa ${Math.round(p.nest.resa * 100)}%, con ${S.kerf} mm di lama tra i pezzi.</p><div class="panels">` +
    p.nest.lastre.map((L, i) => `<figure><figcaption>Lastra ${i + 1}</figcaption><svg viewBox="0 0 ${SW} ${SH}"><rect width="${SW}" height="${SH}" fill="var(--bg)" stroke="var(--ink)" stroke-width="${fs / 6}"/>` +
      L.pos.map(q => { const nm = q.nome.replace(/\s*\(.*?\)/g, ''), f = Math.min(fs, q.h / 3, q.w * 0.92 / (0.56 * Math.max(nm.length, 9))); const fS = Math.min(q.h / 2.2, q.w / 2.2, f * 2.2); return `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="var(--mdf)" stroke="var(--ink)" stroke-width="${fs / 8}"/>${q.sigla ? `<text x="${q.x + fS * 0.25}" y="${q.y + fS * 0.95}" font-size="${fS}" font-weight="800" fill="#b8410f">${esc(q.sigla)}</text>` : ''}<text x="${q.x + q.w / 2}" y="${q.y + q.h / 2}" font-size="${f}" text-anchor="middle" fill="#1a1612">${esc(nm)}</text><text x="${q.x + q.w / 2}" y="${q.y + q.h / 2 + f * 1.2}" font-size="${f * 0.9}" text-anchor="middle" fill="#1a1612">${q.w}×${q.h}</text>`; }).join('') +
      `</svg></figure>`).join('') + '</div>';
}

// ---------- Crossover ----------
function schema(lista, carico, lpad, zobel) {
  // scala: elementi pari in serie, dispari in parallelo; ogni elemento occupa uno spazio di 130 px
  const top = 30, bot = 130, step = 130;
  const el = lista.slice();
  if (lpad) el.push({ c: 'R1', tipo: 'R', lab: n2(lpad.R1) + ' Ω', serie: true }, { c: 'R2', tipo: 'R', lab: n2(lpad.R2) + ' Ω', serie: false });
  if (zobel) el.push({ c: 'Zobel', tipo: 'R', lab: n1(zobel.R) + ' Ω + ' + n1(zobel.C) + ' µF', serie: false });
  let x = 20, s = '';
  const comp = (c, x1, y1, x2, y2) => {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vert = x1 === x2;
    const w = vert ? 18 : 44, h = vert ? 44 : 18;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-width="2"/><rect x="${mx - w / 2}" y="${my - h / 2}" width="${w}" height="${h}" rx="${c.tipo === 'L' ? 9 : 2}" fill="var(--pan)" stroke="var(--acc)" stroke-width="2"/>` +
      (vert ? `<text x="${mx + 14}" y="${my - 2}" font-size="13" font-weight="700" fill="var(--ink)">${c.c}</text><text x="${mx + 14}" y="${my + 14}" font-size="12" fill="var(--ink)">${c.lab}</text>`
            : `<text x="${mx}" y="${my - 14}" font-size="13" font-weight="700" fill="var(--ink)" text-anchor="middle">${c.c} ${c.lab}</text>`);
  };
  el.forEach((c, i) => {
    const serie = c.serie != null ? c.serie : i % 2 === 0;
    if (serie) { s += comp(c, x, top, x + step, top); x += step; }
    else { s += comp(c, x + 10, top, x + 10, bot) + `<line x1="${x}" y1="${top}" x2="${x + 10}" y2="${top}" stroke="var(--ink)" stroke-width="2"/>`; x += step - 20; }
  });
  s += `<line x1="${x}" y1="${top}" x2="${x + 20}" y2="${top}" stroke="var(--ink)" stroke-width="2"/>`;
  s += `<rect x="${x + 20}" y="${top - 10}" width="80" height="${bot - top + 20}" rx="8" fill="var(--mdf)"/><text x="${x + 60}" y="${(top + bot) / 2 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#1a1612">${carico}</text>`;
  s = `<text x="4" y="${top + 5}" font-size="14" fill="var(--ink)">+</text><text x="4" y="${bot + 5}" font-size="14" fill="var(--ink)">−</text><line x1="12" y1="${top}" x2="20" y2="${top}" stroke="var(--ink)" stroke-width="2"/><line x1="12" y1="${bot}" x2="${x + 20}" y2="${bot}" stroke="var(--ink)" stroke-width="2"/><line x1="12" y1="${top}" x2="${x + 20}" y2="${top}" stroke="var(--ink)" stroke-width="2"/>` + s;
  const W = x + 110;
  return `<div class="scroll"><svg viewBox="0 0 ${W} 160" style="width:100%;min-width:${Math.min(560, W)}px;max-width:${W * 1.3}px;height:auto">${s}</svg></div>`;
}
// ---------- Crossover reale: sigle, schema, distinta componenti ----------
let DIST = null;
const valXo = (tipo, v) => tipo === 'L' ? `${n2(v)} mH` : tipo === 'C' ? `${n2(v)} µF` : `${n2(v)} Ω`;
const NOME_XO = { L: 'Bobina', C: 'Condensatore', R: 'Resistenza' };
function ruoloXo(c) {
  if (c.ruolo === 'zobel') return c.tipo === 'R' ? 'Zobel, verso il −: con il condensatore accanto rende piatta l\'impedenza dell\'altoparlante agli acuti, così il filtro taglia dove deve.' : 'Zobel, in serie alla sua resistenza verso il −: lavora solo alle alte frequenze, dove la bobina mobile alza l\'impedenza.';
  if (c.ruolo === 'bsc') return c.tipo === 'R' ? 'Compensazione baffle: abbassa medi e acuti per riequilibrarli con i bassi.' : 'Compensazione baffle, in parallelo alla resistenza: ai bassi la scavalca e lascia passare tutto il segnale.';
  if (c.tipo === 'R') return c.ruolo === 'serie' ? 'Attenuatore (L-pad), in serie: abbassa il volume di questa via per pareggiarla alle altre.' : 'Attenuatore (L-pad), verso il −: tiene giusta l\'impedenza che vede il filtro.';
  if (c.ruolo === 'serie') return c.tipo === 'L' ? 'In serie: lascia passare i bassi e frena gli acuti.' : 'In serie: blocca i bassi e lascia passare gli acuti.';
  return c.tipo === 'C' ? 'Verso il −: scarica gli acuti che arrivano fin qui.' : 'Verso il −: scarica i bassi che arrivano fin qui.';
}
function codiciXo(c) {
  if (!c.sc) return `<span class="mut">nessun pezzo standard vicino: cerca ${valXo(c.tipo, c.v)} ${c.tipo === 'C' ? 'in film' : c.tipo === 'L' ? 'in aria' : '10 W'}</span>`;
  const g = {}; c.sc.parti.forEach(x => { (g[x.cod] = g[x.cod] || { x, n: 0 }).n++; });
  const leg = c.tipo === 'C' ? ' in parallelo' : ' in serie';
  return Object.values(g).map(({ x, n }) => `${n > 1 ? n + ' × ' : ''}${x.url ? `<a href="${x.url}" target="_blank" rel="noopener">${esc(x.cod)}</a>` : esc(x.cod)} <span class="mut">(${valXo(c.tipo, x.v)})</span>`).join(' + ') + (c.sc.parti.length > 1 ? `<br><span class="mut">${c.sc.parti.length} pezzi${leg}</span>` : '');
}
function htmlDistinta(D) {
  if (!D) return '';
  const IVA = D.iva, righe = D.righe;
  const tr = righe.map(c => `<tr data-ref="${c.ref}"><td><b class="sigla">${c.ref}</b></td><td>${esc(c.ramo)}</td><td>${NOME_XO[c.tipo]} ${c.tipo === 'L' ? (c.sc && c.sc.parti[0].awg ? 'in aria ' + c.sc.parti[0].awg + ' AWG' : 'in aria') : c.tipo === 'C' ? (c.sc && /elettrolitico/.test(c.sc.parti[0].desc) ? 'elettrolitico bipolare' : 'in film') : '10 W'}</td>
    <td class="n">${valXo(c.tipo, c.v)}</td><td class="n">${c.sc ? valXo(c.tipo, c.sc.v) : '—'}</td><td>${codiciXo(c)}</td><td class="n">${c.sc ? c.sc.parti.length : 1}</td><td class="n">${c.sc ? eur2(c.sc.eur * IVA) : '—'}</td></tr>`).join('');
  const pezzi = righe.reduce((a, c) => a + (c.sc ? c.sc.parti.length : 1), 0);
  const perd = righe.filter(c => c.perdita >= 0.5);
  return `<h3>Lista componenti</h3>
   <div class="scroll"><table class="stack bom"><thead><tr><th>Sigla</th><th>Via</th><th>Componente</th><th class="n">Calcolato</th><th class="n">Reale</th><th>Codice</th><th class="n">Pezzi</th><th class="n">Prezzo</th></tr></thead><tbody>${tr}
   <tr><td colspan="6"><b>Totale per una cassa</b> (${pezzi} pezzi)</td><td></td><td class="n"><b>${eur2(D.tot)}</b></td></tr>
   <tr><td colspan="6"><b>Per la coppia stereo</b></td><td></td><td class="n"><b>${eur2(D.tot * 2)}</b></td></tr></tbody></table></div>
   <p class="mut">Codici e prezzi di soundimports.eu (dicembre 2026, IVA 22 % compresa, spedizione esclusa): controllali prima di ordinare. I codici con il link portano alla pagina del prodotto. "Reale" è il valore del pezzo che compri: sta entro il 5 % del calcolato, come la tolleranza dei componenti.${perd.length ? ` <b>Attenzione:</b> ${perd.map(c => `${c.ref} ha una resistenza del filo che toglie ${n1(c.perdita)} dB`).join(', ')}: con valori così grandi conviene una bobina con nucleo in ferrite di pari valore, con resistenza sotto 0,3 Ω.` : ''}</p>
   <h3>Cosa fa ogni componente</h3>
   <ul class="plain xoDesc">${righe.map(c => `<li data-ref="${c.ref}"><b class="sigla">${c.ref}</b> ${NOME_XO[c.tipo].toLowerCase()} ${c.sc ? valXo(c.tipo, c.sc.v) : valXo(c.tipo, c.v)}, ${esc(c.ramo.toLowerCase())}. ${ruoloXo(c)}</li>`).join('')}</ul>
   <h3>Come montarlo</h3>
   <ul class="plain">
    <li>Basetta in multistrato o MDF da 6 mm, circa ${n0(D.bw || 200)} × ${n0(D.bd || 150)} mm: incolla i pezzi con colla a caldo o silicone e bloccali con fascette. Scrivi sulla basetta le sigle (L1, C1, R1…) accanto a ogni pezzo, come nel 3D.</li>
    <li>Le bobine stanno ad almeno 5 cm l'una dall'altra e con gli assi a 90° (una sdraiata e una in piedi), così non si "parlano".</li>
    <li>Collega i reofori dei componenti tra loro e salda a stagno; per ingresso e uscite usa cavo da 1,5 mm² (rosso per il +, nero per il −) e una morsettiera a vite.</li>
    <li>Le resistenze da 10 W scaldano: tienile sollevate di qualche millimetro e lontane dai condensatori.</li>
    <li>Fissa la basetta dentro la cassa vicino ai morsetti, su un pannello senza imbottitura sopra.</li>
   </ul>`;
}
function schemaRamo(r) {
  const top = 34, bot = 140, step = 106, ink = 'var(--ink)';
  let x = 20, s = '';
  const box = (c, mx, my, vert) => {
    const w = vert ? 18 : 44, h = vert ? 44 : 18;
    return `<rect x="${mx - w / 2}" y="${my - h / 2}" width="${w}" height="${h}" rx="${c.tipo === 'L' ? 9 : 2}" fill="var(--pan)" stroke="var(--acc)" stroke-width="2"/>`;
  };
  const lab = c => `${c.ref} ${valXo(c.tipo, c.com || c.v)}`;
  const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ink}" stroke-width="2"/>`;
  const txt = (tx, ty, t, a) => `<text x="${tx}" y="${ty}" font-size="14" font-weight="700" fill="${ink}"${a ? ' text-anchor="middle"' : ''}>${t}</text>`;
  r.el.forEach(c => {
    if (c.tipo === 'P') { // due pezzi in parallelo, in serie alla linea
      const a = c.sub[0], b = c.sub[1], y1 = top - 14, y2 = top + 22;
      s += line(x, top, x + 20, top) + line(x + 20, y1, x + 20, y2) + line(x + step - 20, y1, x + step - 20, y2) + line(x + step - 20, top, x + step, top);
      s += line(x + 20, y1, x + step - 20, y1) + line(x + 20, y2, x + step - 20, y2) + box(a, x + step / 2, y1, false) + box(b, x + step / 2, y2, false);
      s += txt(x + step / 2, y1 - 13, lab(a), 1) + txt(x + step / 2, y2 + 25, lab(b), 1);
      x += step;
    } else if (c.tipo === 'Z') { // resistenza + condensatore in serie verso il −
      const a = c.sub[0], b = c.sub[1], cx = x + 10;
      s += line(x, top, cx, top) + line(cx, top, cx, bot) + box(a, cx, top + 30, true) + box(b, cx, bot - 28, true);
      s += txt(cx + 14, top + 34, lab(a)) + txt(cx + 14, bot - 24, lab(b));
      x += step - 20;
    } else if (c.serie) {
      s += line(x, top, x + step, top) + box(c, x + step / 2, top, false) + txt(x + step / 2, top - 14, lab(c), 1);
      x += step;
    } else {
      const cx = x + 10;
      s += line(x, top, cx, top) + line(cx, top, cx, bot) + box(c, cx, (top + bot) / 2, true) + txt(cx + 14, (top + bot) / 2 + 4, lab(c));
      x += step - 20;
    }
  });
  s += line(x, top, x + 20, top);
  s += `<rect x="${x + 20}" y="${top - 10}" width="74" height="${bot - top + 20}" rx="8" fill="var(--mdf)"/><text x="${x + 57}" y="${(top + bot) / 2 + 5}" text-anchor="middle" font-size="14" font-weight="700" fill="#1a1612">${esc(r.carico)}</text>`;
  s = `<text x="2" y="${top + 5}" font-size="14" fill="${ink}">+</text><text x="2" y="${bot + 5}" font-size="14" fill="${ink}">−</text>` + line(12, top, 20, top) + line(12, bot, x + 20, bot) + s;
  const W = x + 98;
  return `<div class="scroll"><svg viewBox="0 0 ${W} 175" style="width:100%;max-width:${W * 1.3}px;height:auto">${s}</svg></div>`;
}
function bloccoXo() {
  if (!DIST) return '';
  return `<h3>Schema elettrico</h3><p class="mut">Ogni via parte dai morsetti d'ingresso (+ in alto, − in basso). Le sigle sono le stesse del 3D e della lista.</p>` +
    DIST.rami.map(r => `<h4 style="margin:10px 0 2px">${esc(r.nome)}</h4>${schemaRamo(r)}`).join('') + htmlDistinta(DIST);
}
function crossover() {
  const xo = P.xo, el = $('xoDati');
  const labC = c => c.tipo === 'L' ? `${n2(c.com)} mH` : `${n2(c.com)} µF`;
  const tabella = righe => `<div class="scroll"><table class="stack"><thead><tr><th>Ramo</th><th>Sigla</th><th>Componente</th><th class="n">Calcolato</th><th class="n">Da comprare</th></tr></thead><tbody>${righe}</tbody></table></div>`;
  const rigaC = (c, ramo) => `<tr><td>${ramo}</td><td><b>${c.c}</b></td><td>${c.tipo === 'L' ? 'Bobina' : 'Condensatore poliestere/polipropilene'}</td><td class="n">${c.tipo === 'L' ? n2(c.v) + ' mH' : n2(c.v) + ' µF'}</td><td class="n">${labC(c)}</td></tr>`;
  if (xo.modo === 'sub') {
    const subs = xo.sub ? `<tr><th>Filtro subsonico</th><td class="n">${xo.sub} Hz, 24 dB/ottava</td></tr>` : '';
    const prot = `<p>${xo.sub ? P.dp ? 'Nel dipolo niente frena il cono: il filtro subsonico è necessario.' : `Sotto l'accordo (${n1(P.al.fb)} Hz) il cono non è più frenato dall'aria ${P.tl ? 'della linea' : 'del condotto'} e può superare Xmax: il filtro subsonico lo protegge.` : 'In cassa chiusa il filtro subsonico è facoltativo.'} Regola la fase ascoltando dal punto d'ascolto: la posizione con più bassi in incrocio è quella giusta.</p>`;
    if (xo.uso === 'auto') {
      el.innerHTML = `<p class="big">Sub per auto: filtra con l'amplificatore.</p>
       <table><tr><th>Passa basso</th><td class="n">${xo.lp} Hz, 24 dB/ottava</td></tr>${subs}<tr><th>Impedenza da reggere</th><td class="n">${n0(P.d.z)} Ω</td></tr></table>
       <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Quale crossover mettere.</b> Nessun filtro dentro la cassa: usa un amplificatore monofonico per auto (classe D) con passa basso regolato a ${xo.lp} Hz${xo.sub ? ` e subsonico a ${xo.sub} Hz` : ''}, stabile a ${n0(P.d.z)} Ω. Con una bobina doppia collega le due bobine in serie o in parallelo per arrivare all'impedenza che l'amplificatore regge meglio. Alimentazione dalla batteria con fusibile vicino al polo positivo.</div>
       <p>In auto l'abitacolo piccolo rinforza da solo i bassi più profondi: se senti rimbombo abbassa il guadagno o alza un po' il passa basso.</p>${prot}`;
      return;
    }
    if (xo.filtro === 'passivo' && xo.lpPass) {
      const lp = xo.lpPass.map(c => Object.assign({}, c, { lab: labC(c) }));
      el.innerHTML = `<p class="big">Sub per casa: passa basso passivo a ${n0(xo.lp)} Hz</p>
       <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Quale crossover mettere.</b> Un filtro passivo ${esc(xo.ord.nome)} a ${n0(xo.lp)} Hz dentro la cassa, tra i morsetti e il sub, calcolato per ${n1(xo.Z)} Ω. Così il sub funziona con un amplificatore normale: le voci restano alle casse principali. Alle frequenze del sub la bobina è grande: prendila con nucleo in ferrite o lamierini e filo grosso (almeno 1,5 mm), perché la sua resistenza deve stare sotto 0,5 Ω. Il condensatore può essere elettrolitico bipolare.</div>
       ${bloccoXo()}
       <p>Un amplificatore attivo resta la soluzione migliore: puoi regolare taglio, volume e fase. Il filtro passivo è comodo se hai solo un amplificatore stereo libero.</p>${prot}`;
      return;
    }
    el.innerHTML = `<p class="big">Sub per casa: filtra con l'amplificatore.</p>
     <table><tr><th>Passa basso</th><td class="n">${xo.lp} Hz, 24 dB/ottava</td></tr>${subs}<tr><th>Impedenza da reggere</th><td class="n">${n0(P.d.z)} Ω</td></tr></table>
     <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Quale crossover mettere.</b> Dentro la cassa non va nessun filtro: usa un modulo amplificatore a piastra da montare sul retro, o un amplificatore per subwoofer, con passa basso regolabile fino a ${xo.lp} Hz e filtro subsonico, stabile a ${n0(P.d.z)} Ω. Collegalo all'uscita SUB/LFE del sintoamplificatore. Se hai solo un amplificatore normale, scegli "Filtro passivo nella cassa".</div>${prot}`;
    return;
  }
  if (xo.modo === 'solo') {
    const d = P.d, nome = esc(d.nome || RUOLI[xo.ruolo]);
    if (xo.full) {
      const base = xo.ruolo === 'coax' ? 'il coassiale ha già il suo filtro per il tweeter' : 'il full range copre da solo tutta la gamma';
      if (xo.diretto) {
        el.innerHTML = `<p class="big">${nome}: collegamento diretto.</p><p><b>Quale crossover mettere:</b> hai tolto tutti i filtri: va bene, perché ${base}, e i morsetti vanno direttamente al + e al − dell'altoparlante.</p>
         <p>Puoi però aggiungere qui a destra un <b>passa alto</b> (per affiancarlo a un sub: il cono si muove meno e distorce meno), la <b>compensazione del baffle step</b> (bassi e medi più pieni lontano dalle pareti) e la <b>Zobel</b>. Lo schema e i componenti compaiono qui e nella vista "Solo crossover".</p>`;
        return;
      }
      const pz = [];
      if (xo.hp) pz.push(`un passa alto ${esc(xo.ordHp.nome)} a ${n0(xo.fcHp)} Hz: sotto questo taglio i bassi li fa il sub, il cono si muove meno, distorce meno e regge più volume`);
      if (xo.bsc) pz.push(`la compensazione del baffle step: sopra circa ${n0(xo.bsc.f3)} Hz (frontale largo ${n0(P.ext.W)} mm) il suono si concentra in avanti e i bassi sembrano deboli; la rete abbassa medi e acuti di ${n1(xo.bsc.db)} dB, così l'equilibrio torna giusto (la sensibilità scende della stessa quantità)`);
      if (xo.zobel) pz.push(`la Zobel, che rende piatta l'impedenza alle alte frequenze così il filtro lavora sul valore giusto`);
      el.innerHTML = `<p class="big">${nome}: filtro facoltativo</p>
       <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Quale crossover mettere.</b> Di per sé ${base}, ma il crossover di partenza (che puoi cambiare o togliere qui sotto) mette ${pz.join('; ')}. Calcolato per ${n1(xo.Z)} Ω.${xo.hp ? ' Il taglio somma il suo effetto a quello della cassa: tienilo uguale al passa basso del sub.' : ''}</div>
       ${bloccoXo()}`;
      return;
    }
    const lista = (xo.lp || xo.mid || xo.hp).map(c => Object.assign({}, c, { lab: labC(c) }));
    const titolo = xo.lp ? `passa basso ${esc(xo.ord.nome)} a ${n0(xo.f)} Hz` : `passa banda ${esc(xo.ord.nome)} da ${n0(xo.f1)} a ${n0(xo.f)} Hz`;
    const ramo = RUOLI[xo.ruolo];
    el.innerHTML = `<p class="big">${nome}: ${titolo}</p>
     <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Quale crossover mettere.</b> Il filtro di questo ${ramo.toLowerCase()} da solo, calcolato per ${n1(xo.Z)} Ω, per affiancarlo agli altri altoparlanti del tuo impianto. Quando aggiungi gli altri con "+", il crossover diventa a 2 o 3 vie e si ricalcola tutto insieme.</div>
     ${bloccoXo()}`;
    return;
  }
  const lab = c => c.tipo === 'L' ? `${n2(c.com)} mH` : `${n2(c.com)} µF`;
  const lp = xo.lp.map(c => Object.assign({}, c, { lab: lab(c) })), hp = xo.hp.map(c => Object.assign({}, c, { lab: lab(c) }));
  const tre = xo.modo === '3vie', md = (xo.mid || []).map(c => Object.assign({}, c, { lab: lab(c) }));
  const padRiga = (pd, ramo) => pd ? `<tr><td>${ramo}</td><td><b>R1 / R2</b></td><td>Attenuatore −${n1(pd.att)} dB, resistenze 10 W</td><td class="n">${n2(pd.R1)} / ${n2(pd.R2)} Ω</td><td class="n">${n2(pd.R1)} / ${n2(pd.R2)} Ω</td></tr>` : '';

  const riga = (c, ramo) => `<tr><td>${ramo}</td><td><b>${c.c}</b></td><td>${c.tipo === 'L' ? 'Bobina in aria' : 'Condensatore poliestere/polipropilene'}</td><td class="n">${c.tipo === 'L' ? n2(c.v) + ' mH' : n2(c.v) + ' µF'}</td><td class="n">${c.lab}</td></tr>`;
  if (tre) {
    el.innerHTML = `<p class="big">3 vie, ${esc(xo.ord.nome)}: ${n0(xo.f1)} Hz e ${n0(xo.f)} Hz</p>
   <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Quale crossover mettere.</b> Un crossover passivo a 3 vie: ${testoBande(xo)}. Impedenze: woofer ${n0(P.d.z)} Ω, mid ${n0(num(S.midZ))} Ω, tweeter ${n0(num(S.twZ))} Ω. Costruiscilo con i componenti qui sotto, o comprane uno già fatto con gli stessi tagli e impedenze. ${P.camTw ? 'Cassa divisa: mid e tweeter lavorano ognuno nella sua camera chiusa, con la sua imbottitura, così il woofer non li disturba.' : 'Il mid lavora nella sua camera chiusa, così il woofer non lo disturba.'}</div>
   ${bloccoXo()}
   <ul class="plain">
    <li>${xo.invertiMid ? 'Collega il <b>mid a polarità invertita</b> (+ del filtro sul − del mid); woofer e tweeter normali.' : 'Collega tutti e tre gli altoparlanti con polarità normale.'}</li>
    <li>Camera del mid: ${P.camMid ? `${n2(P.camMid.vReal)} L interni (${P.camMid.W} × ${P.camMid.H} × ${P.camMid.D} mm), chiusa e riempita di ovatta senza pressarla.` : '—'}</li>${P.camTw ? `<li>Camera del tweeter: ${n2(P.camTw.vReal)} L interni (${P.camTw.W} × ${P.camTw.H} × ${P.camTw.D} mm), chiusa, con la sua imbottitura: le vibrazioni del woofer non arrivano al tweeter.</li>` : ''}${P.moduli ? P.moduli.map(md => `<li>Modulo ${md.nome} da impilare: esterno ${md.W} × ${md.H} × ${md.D} mm, ${n2(md.vReal)} L per l'altoparlante${md.cam ? ` (camera chiusa interna ${md.cam.W} × ${md.cam.H} × ${md.cam.D} mm, il resto del modulo resta vuoto e sigillato)` : ''}.</li>`).join('') + `<li>Altezza totale con i moduli impilati: ${n0(P.hTot)} mm.</li>` : ''}
    <li>Monta le bobine a 90° una dall'altra e ad almeno 5 cm, su una basetta fissata al retro.</li>
    <li>Un crossover passivo preciso si rifinisce misurando: usa questi valori come punto di partenza.</li>
   </ul>`;
    return;
  }
  el.innerHTML = `<p class="big">${esc(xo.ord.nome)} a ${n0(xo.f)} Hz</p>
   <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Quale crossover mettere.</b> Un crossover passivo a 2 vie, ${esc(xo.ord.nome)}: ${testoBande(xo)}; per woofer da ${n0(P.d.z)} Ω e tweeter da ${n0(num(S.twZ))} Ω. Puoi costruirlo con i componenti qui sotto (consigliato: è calcolato per i tuoi driver) oppure comprarne uno già fatto con lo stesso taglio e le stesse impedenze. Va su una basetta avvitata all'interno del retro, vicino ai morsetti.</div>
   ${bloccoXo()}
   <ul class="plain">
    <li>${xo.invertiTweeter ? 'Con questo filtro collega il tweeter a <b>polarità invertita</b> (+ del filtro sul − del tweeter).' : 'Collega il tweeter con polarità normale.'}</li>
    <li>Le formule usano impedenze costanti: woofer ${n1(P.d.re ? P.d.re * 1.25 : P.d.z)} Ω, tweeter ${n1(num(S.twZ))} Ω. ${xo.zobel ? 'La Zobel serve proprio a tenere piatta quella del woofer.' : 'Inserisci Re e Le del woofer per calcolare la Zobel.'}</li>
    <li>Monta le bobine a 90° una dall'altra e ad almeno 5 cm, su una basetta in MDF fissata al retro.</li>
    <li>Un crossover passivo preciso si rifinisce misurando: usa questi valori come punto di partenza.</li>
   </ul>`;
}

// ---------- Amplificatore: scelta, potenza giusta, volume massimo, cavi, DSP ----------
let AMPV = null; // stato calcolato per la vista e per gli acquisti
const SPL_VOL = { casa: { basso: 85, medio: 92, forte: 100, max: 106 }, auto: { basso: 100, medio: 110, forte: 118, max: 126 }, sub: { basso: 95, medio: 102, forte: 110, max: 116 }, subAuto: { basso: 110, medio: 118, forte: 126, max: 134 } };
const NOME_TIPO_AMP = { integrato: 'Integrato', finale: 'Finale', sub: 'Per sub', auto: 'Auto', pre: 'Pre', dsp: 'DSP' };
const idAmp = a => a.m + '|' + a.n;
function sensibilita(d) {
  if (num(d.spl)) return num(d.spl);
  if (d.fs && d.vas && d.qes) return 112.1 + 10 * Math.log10(9.78e-7 * d.fs ** 3 * (d.vas / 1000) / d.qes); // dai parametri T/S
  return 87;
}
function amplificatore() {
  const el = $('ampDati'); if (!el || !window.Amp) return;
  if (!P) { el.innerHTML = '<p>Il tweeter da solo non ha una cassa: scegli l\'amplificatore quando aggiungi il woofer.</p>'; AMPV = null; V3.amp && V3.amp(null); return; }
  const d = P.d, sub = S.sezione === 'sub' || DER.ruolo === 'sub';
  const uso = S.ampUso || (S.sezione === 'sub' ? (S.subUso === 'auto' ? 'auto' : 'casa') : 'casa');
  const vie = S.xoModo === '2vie' || S.xoModo === '3vie';
  const z = num(d.z) || 8, pe = d.sg ? num(d.watt) || 0 : num(S.drv.watt) || num(d.watt) || 0;
  let sens = sensibilita(d); if (P.xo && P.xo.bsc) sens -= P.xo.bsc.db;
  const tab = sub ? (uso === 'auto' ? SPL_VOL.subAuto : SPL_VOL.sub) : SPL_VOL[uso];
  const spl = tab[S.ampSpl] || tab.forte, dist = uso === 'auto' ? 1 : Math.max(1, num(S.ampDist) || 3);
  // numero di casse: quello scelto, mai più di quante ne regge l'amplificatore
  const maxDi = a => Amp.maxCasse(a, z, sub), base = sub ? 1 : 2, voluto = Math.max(1, num(S.nCasse) || base);
  const conf = (S.ampConf === 'biamp' || S.ampConf === 'attivo') && !vie ? 'integrato' : (S.ampConf === 'integrato' && uso === 'auto' ? 'integrato' : S.ampConf || 'integrato');
  // apparecchi adatti al progetto
  const adatto = a => {
    if (uso === 'auto') return a.tipo === 'auto' && (sub ? a.ch === 1 : a.ch >= 2);
    if (sub) return a.tipo === 'sub' || (a.tipo === 'finale' && a.ch === 1) || !!a.psub;
    if (conf === 'prefin' || conf === 'biamp' || conf === 'attivo') return a.tipo === 'finale' && a.ch >= 2;
    return a.tipo === 'integrato';
  };
  const scelto = Amp.AMP.find(a => idAmp(a) === S.ampSel && adatto(a) && maxDi(a) > 0);
  const nC = Math.min(voluto, scelto ? maxDi(scelto) : Math.max(base, ...Amp.AMP.filter(adatto).map(maxDi)));
  const piu = 10 * Math.log10(nC / base); // più casse insieme suonano più forte
  const nec = Amp.potenzaNecessaria({ sens: sens + piu, dist, spl, uso, sub, stanza: num(S.ampStanza) || 20 });
  const iv = Amp.intervallo(nec.w, pe);
  const pSu = a => Amp.potenzaPerCassa(a, z, nC, sub);
  const tutte = Amp.AMP.map(a => { const p = pSu(a), g = ['pre', 'dsp'].includes(a.tipo) ? { k: 'acc', t: a.tipo === 'pre' ? 'preamplificatore' : 'processore', v: 1 } : !p && maxDi(a) > 0 ? { k: 'no', t: `regge al massimo ${maxDi(a)} ${maxDi(a) === 1 ? 'cassa' : 'casse'}`, v: 0, max: true } : Amp.giudizio(p && p.w, iv, pe); return { a, p, g, ad: adatto(a) }; });
  const marche = [...new Set(Amp.AMP.map(a => a.m))].sort();
  const selM = $('ampMarca'); if (selM.options.length !== marche.length + 1) { selM.innerHTML = '<option value="">Tutte</option>' + marche.map(m => `<option>${esc(m)}</option>`).join(''); }
  selM.value = S.ampMarca || '';
  const t = S.ampTipo || 'adatti';
  let lista = tutte.filter(x => t === 'adatti' ? x.ad : t === 'tutti' ? true : x.a.tipo === t);
  if (S.ampMarca) lista = lista.filter(x => x.a.m === S.ampMarca);
  if (num(S.ampPmin)) lista = lista.filter(x => x.p && x.p.w >= num(S.ampPmin));
  if (num(S.ampEmax)) lista = lista.filter(x => x.a.eur <= num(S.ampEmax));
  const vicin = x => x.p ? Math.abs(Math.log(x.p.w / iv.ideale)) : 9;
  const ord = { caro: (u, v) => v.a.eur - u.a.eur, economico: (u, v) => u.a.eur - v.a.eur, potente: (u, v) => (v.p ? v.p.w : 0) - (u.p ? u.p.w : 0),
    migliore: (u, v) => v.g.v - u.g.v || vicin(u) - vicin(v) || u.a.eur - v.a.eur }[S.ampOrd || 'migliore'];
  lista.sort(ord);
  // le tre proposte tra quelli adatti al progetto
  const limA = limiteAmp(voluto), lungA = num(S.cavoL) || (uso === 'auto' ? 5 : 3), costoA = x => x.a.eur + Amp.cavo(lungA, z).c.eur * Math.ceil(lungA) * nC + (uso === 'auto' && x.p ? Amp.alimentazioneAuto(x.p.canale * (sub ? 1 : Math.min(4, x.a.ch))).kit.eur : 0); let ok = tutte.filter(x => x.ad && x.g.k === 'ok');
  if (limA != null) { const quasi = tutte.filter(x => x.ad && x.p && x.g.k === 'quasi'), d1 = ok.filter(x => costoA(x) <= limA), d2 = quasi.filter(x => costoA(x) <= limA); ok = d1.length ? d1 : d2.length ? d2 : (ok.length ? ok : quasi).slice().sort((u, v) => u.a.eur - v.a.eur).slice(0, 1); }
  const migliore = ok.slice().sort((u, v) => (Amp.LIVELLO[v.a.m] || 1) - (Amp.LIVELLO[u.a.m] || 1) || vicin(u) - vicin(v) || u.a.eur - v.a.eur)[0];
  const qp = ok.filter(x => (Amp.LIVELLO[x.a.m] || 1) >= 2).sort((u, v) => u.a.eur * (1 + vicin(u)) - v.a.eur * (1 + vicin(v)))[0];
  const econ = ok.slice().sort((u, v) => u.a.eur - v.a.eur)[0];
  let sel = tutte.find(x => idAmp(x.a) === S.ampSel && x.p);
  if (!sel || !sel.ad) sel = (limA == null && S.gFatto === 'si' && qp) || migliore || qp || econ || lista.find(x => x.p) || null;
  const pre = conf === 'prefin' && uso === 'casa' ? (tutte.find(x => idAmp(x.a) === S.preSel) || tutte.filter(x => x.a.tipo === 'pre').sort((u, v) => (Amp.LIVELLO[v.a.m] || 1) - (Amp.LIVELLO[u.a.m] || 1) || u.a.eur - v.a.eur)[0]) : null;
  const dsp = conf === 'attivo' ? tutte.find(x => x.a.n === '2x4 HD') : null;
  // bi-amplificazione / attivo: potenza per le vie alte
  const vieAlte = [];
  if (vie && (conf === 'biamp' || conf === 'attivo')) {
    const st = num(S.twSpl) || 90; vieAlte.push({ via: 'Tweeter', w: Math.max(5, nec.w * 10 ** ((sens - st) / 10) * 0.25), z: num(S.twZ) || 6 });
    if (S.xoModo === '3vie') vieAlte.push({ via: 'Midrange', w: Math.max(10, nec.w * 10 ** ((sens - (num(S.midSpl) || 88)) / 10) * 0.5), z: num(S.midZ) || 8 });
    vieAlte.forEach(v => { v.amp = tutte.filter(x => x.a.tipo === 'finale' && x.a.ch >= 2).map(x => Object.assign({}, x, { p: Amp.potenzaPerCassa(x.a, v.z, nC) })).filter(x => x.p && x.p.w >= v.w).sort((u, w) => u.a.eur - w.a.eur)[0]; if (v.amp) v.amp.g = { k: 'ok', t: `adatto (${n0(v.amp.p.w)} W, ne servono circa ${n0(v.w)})` }; });
  }
  const pAmp = sel && sel.p ? sel.p.w : null;
  const vm = Amp.volumeMassimo({ d: Object.assign({}, d, { spl: sens + piu }), curva: P.al.curva.pts, tipo: P.inp.tipo, fb: P.al.fb || 0, giro: P.dp ? P.dp.D : 0, pAmp, pe, dist });
  const lung = num(S.cavoL) || (uso === 'auto' ? 5 : 3), cv = Amp.cavo(lung, z);
  const wTot = uso === 'auto' && sel && sel.p ? sel.p.canale * (sub ? 1 : Math.min(4, sel.a.ch)) : 0;
  const alim = uso === 'auto' && wTot ? Amp.alimentazioneAuto(wTot) : null;
  AMPV = { sel, pre, dsp, vieAlte, cv, lung, alim, uso, sub, conf, z, n: nC, voluto, max: sel ? maxDi(sel.a) : nC };
  if (!CONTO) casseUI();
  { const g = guidaOra(), w = {}; Object.entries(tab).forEach(([k, v]) => { w[k] = Amp.potenzaNecessaria({ sens: sens + piu, dist, spl: v, uso, sub, stanza: num(S.ampStanza) || 20 }).w; });
    J_AMP = Guida.giudiziAmp({ w, pe, sub, vie: S.xoModo === '3vie' ? 3 : vie ? 2 : 1, uso, usoGuida: g && g.uso, casse: g ? g.f.casse : sub ? 1 : 2, dist: uso === 'auto' ? 0 : dist, stanza: num(S.ampStanza) || 20 }); if (CONTO) return; segna(J_AMP); }
  // ---- testo ----
  const nome = x => `${esc(x.a.m)} ${esc(x.a.n)}`, link = x => `<a href="${x.a.url}" target="_blank" rel="noopener">${nome(x)}</a>`;
  const wTxt = x => x.p ? `${n0(x.p.w)} W${x.p.stima ? '*' : ''}` : '—';
  const carta = (x, tit) => x ? `<div class="card${sel && x === sel ? ' sel' : ''}" data-amp="${esc(idAmp(x.a))}"><b>${tit}</b> ${giu(x.g)}<br>${link(x)}<br>${wTxt(x)} per cassa · ${eur2(x.a.eur)}${x.a.note ? `<br><span class="mut">${esc(x.a.note)}</span>` : ''}</div>` : '';
  const giu = g => `<span class="badgeG ${classeG(g)}">${g.t}</span>`;
  const righe = lista.map(x => `<tr data-amp="${esc(idAmp(x.a))}"${sel && x === sel ? ' class="sel"' : ''}><td>${link(x)}${x.a.note ? `<br><span class="mut">${esc(x.a.note)}</span>` : ''}</td><td>${NOME_TIPO_AMP[x.a.tipo]}</td><td class="n">${x.a.ch}</td><td class="n">${wTxt(x)}</td><td class="n">${eur2(x.a.eur)}</td><td>${giu(x.g)}</td></tr>`).join('');
  const lim = f => { const r = vm.reduce((a, b) => Math.abs(b.f - f) < Math.abs(a.f - f) ? b : a); return r; };
  const r50 = lim(sub ? 40 : 100), r1k = lim(sub ? 80 : 1000);
  const xb = (P.xo && P.xo.bande) || {}, bTab = b => !b ? '—' : b[0] && b[1] ? `${n0(b[0])}–${n0(b[1])} Hz` : b[1] ? `fino a ${n0(b[1])} Hz` : b[0] ? `da ${n0(b[0])} Hz` : 'senza filtro';
  el.innerHTML = `<p class="big">${sel ? `Consigliato: ${nome(sel)}` : 'Nessun amplificatore della lista va bene'}</p>
   ${verdetto(sel, vieAlte)}
   <div class="warn" style="background:var(--pan);color:var(--ink);border:1px solid var(--line)"><b>Potenza giusta.</b> Per arrivare a circa ${n0(spl)} dB ${uso === 'auto' ? 'in auto' : `a ${n1(dist)} m in una stanza di ${n0(num(S.ampStanza) || 20)} m²`} con ${sub ? 'questo sub' : 'queste casse'} (sensibilità ${n1(sens)} dB${num(d.spl) ? '' : ', stimata dai parametri'}${P.xo && P.xo.bsc ? ', già tolti i dB della compensazione baffle' : ''}) servono circa <b>${n0(nec.w)} W</b> per cassa con ${nC === 1 ? 'una cassa' : nC + ' casse'}, margine per i picchi compreso.
    ${pe ? `L'altoparlante regge ${n0(pe)} W RMS: l'ideale è un amplificatore tra <b>${n0(iv.lo)} e ${n0(iv.hi)} W</b> su ${n0(z)} Ω. Un po' più potente dell'altoparlante va bene: un amplificatore che non arriva in distorsione è più sicuro di uno piccolo spinto al massimo.` : `Non conosco la potenza che regge l'altoparlante: scrivila in "Watt max" tra i dati dell'altoparlante per un consiglio più preciso. Intanto cerco tra <b>${n0(iv.lo)} e ${n0(iv.hi)} W</b>.`}</div>
   <div class="ampScelta">${carta(migliore, 'Il migliore')}${qp && qp !== migliore ? carta(qp, 'Qualità/prezzo') : ''}${econ && econ !== migliore && econ !== qp ? carta(econ, 'Il più economico adatto') : ''}</div>
   ${conf === 'prefin' && pre ? `<p><b>Pre + finale.</b> Il preamplificatore (${link(pre)}, ${eur2(pre.a.eur)}) sceglie la sorgente e regola il volume; il finale dà solo la potenza. Collegali con un cavo RCA (o XLR se entrambi lo hanno). Totale ${eur2(pre.a.eur + (sel ? sel.a.eur : 0))}.</p>` : ''}
   ${vie && conf === 'biamp' ? `<p><b>Un finale per via (bi-amplificazione).</b> Il crossover passivo resta, ma va diviso in due: woofer e tweeter hanno ciascuno i suoi morsetti sul retro (due coppie, togli i ponticelli) e il loro finale. Woofer: ${sel ? link(sel) : '—'}. ${vieAlte.map(v => `${v.via}: servono circa ${n0(v.w)} W su ${n0(v.z)} Ω${v.amp ? `, per esempio ${link(v.amp)} (${eur2(v.amp.a.eur)})` : ''}.`).join(' ')} I finali devono avere lo stesso guadagno, o un controllo di livello.</p>` : ''}
   ${vie && conf === 'attivo' ? `<p><b>Crossover attivo con DSP.</b> Niente crossover passivo: il ${dsp ? link(dsp) : 'DSP'} ${dsp ? `(${eur2(dsp.a.eur)})` : ''} divide il segnale prima dei finali, poi ogni via ha il suo finale collegato direttamente all'altoparlante. Impostazioni di partenza nel DSP:</p>
    <table class="stack"><thead><tr><th>Uscita</th><th>Filtro</th><th class="n">Taglio</th><th class="n">Livello</th></tr></thead><tbody>
     <tr><td>Woofer</td><td>Passa basso Linkwitz-Riley 24 dB/ott</td><td class="n">${bTab(xb.bassi)}</td><td class="n">0 dB</td></tr>
     ${S.xoModo === '3vie' ? `<tr><td>Midrange</td><td>Passa banda LR 24 dB/ott</td><td class="n">${bTab(xb.medi)}</td><td class="n">${n1(Math.min(0, sens - (num(S.midSpl) || 88)))} dB</td></tr>` : ''}
     <tr><td>Tweeter</td><td>Passa alto Linkwitz-Riley 24 dB/ott</td><td class="n">${bTab(xb.alti)}</td><td class="n">${n1(Math.min(0, sens - (num(S.twSpl) || 90)))} dB</td></tr></tbody></table>
    <p>${vieAlte.map(v => `${v.via}: circa ${n0(v.w)} W${v.amp ? `, per esempio ${link(v.amp)} (${eur2(v.amp.a.eur)})` : ''}.`).join(' ')} Con il DSP puoi anche correggere la stanza e allineare i tempi (ritardo sul tweeter di qualche decimo di millisecondo): si rifinisce con un microfono di misura.</p>` : ''}
   <h3>Volume massimo</h3>
   <svg id="ampGraf" class="chart" style="width:100%;height:auto"></svg>
   <p>${pAmp ? `Con ${nome(sel)}: circa <b>${n0(r50.max)} dB</b> a ${n0(r50.f)} Hz (limita ${r50.chi === 'cono' ? 'la corsa del cono, Xmax' : r50.chi === 'bobina' ? 'la potenza che regge la bobina' : 'l\'amplificatore'}) e <b>${n0(r1k.max)} dB</b> a ${n0(r1k.f)} Hz (limita ${r1k.chi === 'cono' ? 'il cono' : r1k.chi === 'bobina' ? 'la bobina' : 'l\'amplificatore'}).` : ''} ${uso === 'auto' ? 'Valori a 1 m, senza il rinforzo dell\'abitacolo.' : `Valori a ${n1(dist)} m in campo libero: la stanza aggiunge qualche dB.`} Dove comanda il cono, più potenza non serve: alzando il volume si rischia solo di rovinarlo.${P.inp.tipo !== 'chiusa' && P.inp.tipo !== 'passabanda' ? ' Sotto l\'accordo il cono non è più frenato: per questo serve il filtro subsonico.' : ''}</p>
   <h3>Cavi</h3>
   <p>Per ${n1(lung)} m di cavo su ${n0(z)} Ω serve almeno ${n2(cv.serve)} mm²: <a href="${cv.c.url}" target="_blank" rel="noopener">${esc(cv.c.n)}</a> (${eur2(cv.c.eur)} al metro, ${n0(Math.ceil(lung) * nC)} m per ${nC === 1 ? 'una cassa' : nC + ' casse'}). Si perde ${n2(cv.perdita)} dB. Se vuoi un cavo più curato: <a href="${cv.alt.url}" target="_blank" rel="noopener">${esc(cv.alt.n)}</a> (${eur2(cv.alt.eur)} al metro).</p>
   ${alim ? `<h3>Alimentazione in auto</h3><p>L'amplificatore (${n0(wTot)} W RMS in tutto) assorbe fino a circa ${alim.I} A dalla batteria: cavo di alimentazione da <b>${alim.mm2} mm²</b> (fino a 5 m), fusibile da <b>${alim.fus} A</b> entro 30 cm dal polo positivo, massa corta sulla carrozzeria pulita dalla vernice. Kit adatto: <a href="${alim.kit.url}" target="_blank" rel="noopener">${esc(alim.kit.n)}</a> (${eur2(alim.kit.eur)})${alim.kit.fus ? '' : ', con il suo portafusibile: monta un fusibile da ' + alim.fus + ' A'}.</p>` : ''}
   <h3 class="ampL">Tutti gli apparecchi (${lista.length})</h3>
   <div class="scroll ampL"><table class="stack amp"><thead><tr><th>Modello</th><th>Tipo</th><th class="n">Canali</th><th class="n">Per cassa</th><th class="n">Prezzo</th><th>Giudizio</th></tr></thead><tbody>${righe || '<tr><td colspan="6">Nessun apparecchio con questi filtri.</td></tr>'}</tbody></table></div>
   <p class="mut ampL">Prezzi IVA compresa di soundimports.eu e autogarsas.lt (dicembre 2026), spedizione esclusa: controllali prima di ordinare. Potenze RMS dichiarate dal costruttore, per ogni cassa da ${n0(z)} Ω quando sono ${nC}; * = a ${n0(z)} Ω stimata perché il negozio dà solo quella a 4 Ω. Tocca una riga per sceglierla e vederla nel 3D.</p>`;
  $('ampStanzaL').hidden = $('ampDistL').hidden = uso === 'auto';
  $('ampConfL').hidden = uso === 'auto' || sub;
  grafAmp(vm);
  V3.amp && V3.amp(AMPV);
}
// scelta del numero di casse: gli stessi tasti nella sezione Amplificatore e nella vista AR
const numCasse = () => (AMPV && AMPV.n) || (S.sezione === 'sub' ? 1 : 2);
function casseUI() {
  const V = AMPV, max = V && V.sel ? V.max : numCasse(), n = numCasse();
  const tasti = Array.from({ length: Math.max(1, max) }, (_, i) => `<button type="button" data-ncasse="${i + 1}" aria-pressed="${n === i + 1}">${i + 1}</button>`).join('');
  let t = 'Scegli un amplificatore per sapere quante casse regge.';
  if (V && V.sel) {
    const a = V.sel.a, k = V.sel.p ? V.sel.p.k : 1, ch = Math.max(1, V.sub && a.psub && a.tipo !== 'sub' ? 1 : a.ch), mz = a.minZ || (a.tipo === 'auto' ? 2 : 4);
    t = `${a.m} ${a.n} regge al massimo ${max} ${max === 1 ? 'cassa' : 'casse'} da ${n0(V.z)} Ω: ${ch === 1 ? '1 canale' : ch + ' canali'}, impedenza minima ${mz} Ω${a.minZ ? '' : ' (valore tipico, il negozio non lo dichiara: controlla il manuale)'}.`;
    if (V.sel.p) t += ` Con ${n === 1 ? '1 cassa' : n + ' casse'}: ${n0(V.sel.p.w)} W${n > 1 ? ' ciascuna' : ''}${k > 1 ? `, fino a ${k} in parallelo sullo stesso canale, che vede ${n1(V.z / k)} Ω` : ch > 1 && n > 1 ? ', una per canale' : ''}.`;
    if (!V.sub && ch > 1 && n % 2) t += n === 1 ? ' Una sola cassa suona in mono.' : ' Con un numero dispari un lato suona più forte dell\'altro.';
    if (V.voluto > n) t += ` Ne avevi scelte ${V.voluto}, ma questo amplificatore non le regge.`;
    t += ' Per metterne di più scegli un amplificatore con più canali o con un\'impedenza minima più bassa.';
  }
  ['ampCasse', 'arNum'].forEach(id => { const el = $(id); if (!el) return; el.querySelector('.seg').innerHTML = tasti; el.querySelector('p.mut').textContent = t; });
}
function scegliCasse(n) {
  if (!AMPV || !AMPV.sel) return; n = Math.max(1, Math.min(AMPV.max, n));
  if (!S.ampSel || S.ampSel !== idAmp(AMPV.sel.a)) S.ampSel = idAmp(AMPV.sel.a); // l'amplificatore proposto resta quello
  S.nCasse = n; S.gN = n; if (S.gFatto === 'si' && num(S.gBud)) { riottimizza(); return; } salva(); amplificatore(); acquisti();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ncasse]'); if (b) scegliCasse(+b.dataset.ncasse); });
// verde = adatto, arancione = più o meno adatto, rosso = non adatto
function classeG(g) { return { ok: 'v-ok', quasi: 'v-quasi', forte: 'v-quasi', debole: 'v-no', no: 'v-no', acc: 'v-acc' }[g.k] || 'v-acc'; }
function verdetto(sel, vieAlte) {
  if (!sel) return '<div class="verdetto v-no">✗ Non adatto: nessun apparecchio con questi filtri va bene per questo altoparlante. Allarga i filtri di marca, potenza o prezzo.</div>';
  const g = sel.g, c = classeG(g), nm = `${esc(sel.a.m)} ${esc(sel.a.n)}`;
  const t = c === 'v-ok' ? `✓ Adatto: ${nm} ha la potenza giusta per ${AMPV && AMPV.sub ? 'questo sub' : 'questo impianto'}.`
    : c === 'v-quasi' ? `≈ Più o meno adatto: ${nm} è ${g.t}.`
    : g.max ? `✗ Non adatto: ${nm} ${g.t}.` : `✗ Non adatto: ${nm} è ${g.t === 'non regge l\'impedenza' ? 'non regge l\'impedenza dell\'altoparlante' : g.t}.`;
  const vie = (vieAlte || []).map(v => v.amp ? `<div class="verdetto ${classeG(v.amp.g)}" style="font-weight:600">✓ ${esc(v.via)}: ${esc(v.amp.a.m)} ${esc(v.amp.a.n)}, ${esc(v.amp.g.t)}</div>` : `<div class="verdetto v-no" style="font-weight:600">✗ ${esc(v.via)}: nessun finale della lista arriva a ${n0(v.w)} W su ${n0(v.z)} Ω</div>`).join('');
  return `<div class="verdetto ${c}">${t}</div>${vie}`;
}
function grafAmp(vm) {
  const svg = $('ampGraf'); if (!svg || !vm) return;
  const W = Math.max(320, svg.clientWidth || 600), H = 280, m = { l: 40, r: 12, t: W < 460 ? 44 : 28, b: 30 };
  const f0 = 15, f1 = 1000, fx = f => m.l + Math.log(f / f0) / Math.log(f1 / f0) * (W - m.l - m.r);
  const vals = vm.flatMap(r => [r.max, r.amp]).filter(v => v != null);
  const top = Math.ceil((Math.max(...vals) + 6) / 10) * 10, bot = top - 60;
  const fy = v => m.t + (top - Math.max(bot, Math.min(top, v))) / (top - bot) * (H - m.t - m.b);
  const path = k => { let s = ''; vm.forEach(r => { if (r[k] == null) return; s += (s ? 'L' : 'M') + fx(r.f).toFixed(1) + ',' + fy(r[k]).toFixed(1); }); return s; };
  let s = '';
  for (let v = bot; v <= top; v += 10) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${fy(v)}" y2="${fy(v)}" stroke="var(--line)"/><text x="${m.l - 5}" y="${fy(v) + 4}" text-anchor="end" font-size="11" fill="var(--mut)">${v}</text>`;
  [20, 30, 50, 100, 200, 500, 1000].forEach(f => { s += `<line y1="${m.t}" y2="${H - m.b}" x1="${fx(f)}" x2="${fx(f)}" stroke="var(--line)"/><text x="${fx(f)}" y="${H - 10}" text-anchor="middle" font-size="11" fill="var(--mut)">${f}</text>`; });
  const lin = (k, col, dash, w, lab) => { const p = path(k); return p ? `<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>` : ''; };
  s += lin('xl', '#7f8c8d', '5 4', 2) + lin('term', '#c0392b', '5 4', 2) + lin('amp', '#2471a3', '5 4', 2) + lin('max', 'var(--acc)', '', 3.5);
  const righeL = W < 460 ? 2 : 4, leg = [['var(--acc)', 'volume massimo'], ['#2471a3', 'amplificatore'], ['#c0392b', 'bobina'], ['#7f8c8d', 'corsa del cono']];
  leg.forEach(([c, t], i) => { const x = m.l + 8 + (i % righeL) * Math.min(130, (W - m.l) / righeL), yL = Math.floor(i / righeL) * 15; s += `<rect x="${x}" y="${8 + yL}" width="14" height="4" fill="${c}"/><text x="${x + 18}" y="${14 + yL}" font-size="11" fill="var(--ink)">${t}</text>`; });
  s += `<text x="${m.l + 4}" y="${H - m.b - 6}" font-size="11" fill="var(--mut)">dB</text><text x="${W - m.r - 2}" y="${H - m.b - 6}" font-size="11" text-anchor="end" fill="var(--mut)">Hz</text>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s;
}
document.addEventListener('click', e => {
  const r = e.target.closest('[data-amp]'); if (!r || e.target.closest('a')) return;
  const a = Amp.AMP.find(x => idAmp(x) === r.dataset.amp); if (!a) return;
  if (a.tipo === 'pre') S.preSel = idAmp(a); else if (a.tipo !== 'dsp') S.ampSel = idAmp(a);
  salva(); amplificatore(); acquisti();
  if (S.vista3 === 'amp') su3D();
});

// ---------- Acquisti ----------
const PREZZO_M2 = { 12: 10, 16: 12, 18: 13, 19: 14, 22: 17, 25: 20, 30: 26 };
// materiali di una cassa sola, senza amplificatore
function vociCassa() {
  const p = P, refl = !!p.port, it = [];
  const pezzi = p.pannelli.reduce((s, x) => s + x.qta, 0);
  const add = (art, q, dove, prezzo, url) => it.push({ art, q, dove, prezzo, url });
  add(`Pannelli MDF ${p.t} mm tagliati a misura (lista di taglio)`, `${n2(p.nest.area)} m² · ${pezzi} pezzi`, 'Rivendita legname / falegnameria', p.nest.area * 1.15 * (PREZZO_M2[p.t] || 15));
  add('Servizio di taglio con sezionatrice', `circa ${pezzi * 2} tagli`, 'Rivendita legname / brico', pezzi * 2 * 0.8);
  let sSpk = 0, sXo = 0, stime = 0, riserva = 0; const stimati = []; const nD = p.d.sg ? p.d.sg.n : 1;
  const spk = (d, ruolo, nome, q) => { const z = prezzoDi(d, ruolo); if (z.come === 'stimato') { stime++; riserva += z.eur * q * RISERVA; stimati.push((d && d.nome) || ruolo); } sSpk += z.eur * q; add(`${nome} ${(d && d.nome) || ''}`.trim(), String(q), z.come === 'tuo' ? 'Prezzo scritto da te' : z.come === 'visto' ? `${z.dove}, prezzo letto a fine 2026` : 'Negozio audio, prezzo stimato', z.eur * q, z.come === 'visto' && d.acquista ? d.acquista : ''); };
  const compDi = v => (S.sezione === 'comp' && S.comp.find(c => viaDi(c) === v) || {}).d;
  { const dp = (S.sezione === 'comp' && DER.main) || S.drv; spk(dp, S.sezione === 'sub' ? 'sub' : DER.ruolo, 'Altoparlante', nD); }
  if (p.al.rad) { const q = p.al.rad; add(`Radiatore passivo ${String(q.pol).replace('.', ',')}" (Ø ${q.dout} mm), massa regolabile fino a ${n0(q.mms)} g, escursione almeno ${n1(q.xmax)} mm`, String(q.n), 'Negozio audio / online', q.n * [0, 30, 40, 55, 75, 95, 130, 180][Math.max(0, Calc.RADIATORI.findIndex(r => r[0] === q.pol) + 1)]); }
  if (S.xoModo === '2vie' || S.xoModo === '3vie') spk(compDi('alti') || { nome: S.twNome }, 'tweeter', 'Tweeter', 1);
  if (S.xoModo === '3vie') { spk(compDi('medi') || { nome: S.midNome, sd: S.midSd }, 'mid', 'Midrange', 1); if (p.camMid) add(`Ovatta per la camera del mid (${n2(p.camMid.vReal)} L), riempita senza pressare`, '1 sacchetto', 'Negozio audio / tessuti', 6); }
  if (p.moduli) {
    add(`Morsetti a molla o a vite per il retro dei moduli (${p.moduli.length} coppie)`, String(p.moduli.length), 'Elettronica / online', 3);
    add(`Cavo 2 × 1,5 mm² dal crossover ai moduli, circa ${n1(p.moduli.length * 0.8)} m`, '1', 'Elettronica / brico', 2);
    add('Piedini in gomma o feltro sotto ogni modulo (4 per modulo)', String(p.moduli.length * 4), 'Ferramenta', 3);
    add(`Ovatta per l'interno dei moduli`, '1 sacchetto', 'Negozio audio / tessuti', 6);
  }
  if (p.camTw) add(`Ovatta per la camera del tweeter (${n2(p.camTw.vReal)} L)`, '1 manciata', 'Negozio audio / tessuti', 0);
  if (refl && p.port.tipo === 'tubo') add(`Tubo reflex Ø interno ${p.port.dia} mm (o tubo PVC), lunghezza ${n0(p.port.l)} mm`, String(p.port.n), 'Negozio audio / idraulica', p.port.n * (p.port.dia > 90 ? 18 : 9));
  if (refl && p.port.tipo === 'tubo' && p.port.piega) add(`Curva PVC a 90° Ø ${p.port.dia} mm per piegare il tubo`, String(p.port.n), 'Idraulica / brico', p.port.n * 3);
  add('Colla vinilica D3 per legno', p.nest.area > 2 ? '750 g' : '250 g', 'Brico / ferramenta', p.nest.area > 2 ? 9 : 5);
  if (p.dr) add('Viti 4 × 40 mm, solo per il cielo che resta apribile', '12', 'Brico / ferramenta', 3);
  if (p.d.nViti) add(p.d.dout > 300 ? `Bulloni M6 × 50 con inserti filettati a T` : 'Viti per legno 4 × 25 nere', String(p.d.nViti * nD + (S.xoModo === '2vie' ? 4 : S.xoModo === '3vie' ? 8 : 0)), 'Ferramenta', p.d.dout > 300 ? 10 : 4);
  add('Guarnizione adesiva in neoprene 3 × 10 mm', `${n1(Math.PI * p.d.dout / 1000 * 1.1 * nD + (S.xoModo === '2vie' ? 0.4 : S.xoModo === '3vie' ? 0.9 : 0))} m`, 'Brico / negozio audio', 7);
  add('Sigillante acrilico o silicone per gli spigoli interni', '1 cartuccia', 'Brico', 5);
  const AT = p.term ? p.term.at : S.attacchi;
  if (AT === 'speakon') add('Presa Speakon NL4 da pannello + spina volante', '1 + 1', 'Negozio audio / online', 14);
  else if (AT === 'banana') add('Coppia morsetti a banana passanti 4 mm placcati oro, rosso e nero, con dadi e capicorda', '1 coppia', 'Negozio audio / elettronica / online', 10);
  else add('Vaschetta per terminali con 2 morsetti a banana 4 mm rosso e nero', '1', 'Negozio audio / elettronica / online', 9);
  if (AT !== 'speakon') add('Spine a banana 4 mm per il cavo dell\'amplificatore (2 rosse, 2 nere)', '4', 'Elettronica / online', 6);
  add(`Cavo interno, dai morsetti all'altoparlante, ${p.d.dout > 300 ? '2 × 2,5' : '2 × 1,5'} mm²`, nD > 1 ? n1(1.5 * nD) + ' m' : '1,5 m', 'Elettronica / brico', 4 * nD);
  add('Capicorda faston 6,3 mm isolati', '1 confezione', 'Elettronica / ferramenta', 4);
  const imb = p.imb, mm = Calc.MATERIALI[imb.mat];
  add(`${imb.nome}, pannelli da ${imb.sp} mm`, `${n2(imb.m2 * 1.1)} m²`, 'Negozio audio / brico / online', imb.m2 * 1.1 * mm.eurM2 * Math.pow(imb.sp / 25, 0.7));
  if (imb.grammi) add(`${imb.nome} sciolto per il riempimento`, `${imb.grammi} g`, 'Negozio audio / tessuti / online', Math.max(6, imb.grammi / 1000 * 14));
  add('Colla spray o colla a caldo per l\'imbottitura', '1', 'Brico', 8);
  add('Piedini antivibranti', '4', 'Brico / negozio audio', 8);
  add('Stucco per legno, carta abrasiva 120 e 240, fondo per MDF', '1 kit', 'Brico / colorificio', 25);
  const mq = (2 * (p.ext.W * p.ext.H + p.ext.W * p.ext.D + p.ext.H * p.ext.D)) / 1e6;
  const fin = (eff, luc, col, area, dove) => {
    const f = FINITURE[eff] || FINITURE.tinta, legno = !['tinta', 'carbonio', 'martellato', 'pietra'].includes(eff);
    if (eff === 'tinta') add(`Smalto all'acqua ${luc}, colore ${col} (fallo tintometrare)${dove}`, `${n2(area)} m², 0,75 L`, 'Colorificio', 18);
    else if (legno) add(`${f.nome}: pellicola adesiva effetto legno, o impiallacciatura + vernice trasparente ${luc}${dove}`, `${n2(area * 1.2)} m²`, 'Brico / colorificio / falegnameria', area * 1.2 * 12 + 10);
    else add(`${f.nome}: pellicola adesiva o vernice spray a effetto, finitura ${luc}${dove}`, `${n2(area * 1.2)} m²`, 'Brico / colorificio', area * 1.2 * 15 + 8);
  };
  const aFr = p.ext.W * p.ext.H / 1e6;
  if (S.frDiv) { fin(S.finEff, S.finLuc, S.finCol, mq - aFr, ' per la cassa'); fin(S.frEff, S.frLuc, S.frCol, aFr, ' per il frontale'); }
  else fin(S.finEff, S.finLuc, S.finCol, mq, '');
  if (S.finLuc === 'lucido' || S.finLuc === 'laccato') add('Carta abrasiva ad acqua 600-1500 e polish per lucidare', '1 kit', 'Colorificio / autoricambi', 15);
  const primaXo = it.length;
  if (DIST) {
    DIST.righe.forEach(c => {
      if (!c.sc) { add(`${c.ref}: ${NOME_XO[c.tipo].toLowerCase()} ${valXo(c.tipo, c.v)} (valore da cercare)`, '1', 'Negozio di componenti audio', c.tipo === 'L' ? 10 : 4); return; }
      const g = {}; c.sc.parti.forEach(x => { (g[x.cod] = g[x.cod] || { x, n: 0 }).n++; });
      Object.values(g).forEach(({ x, n }) => add(`${c.ref}: ${x.cod}, ${x.desc} ${valXo(c.tipo, x.v)}`, String(n), 'soundimports.eu', x.eur * n * DIST.iva, x.url));
    });
    add('Basetta in multistrato 6 mm, morsettiera a vite, cavo 1,5 mm² rosso e nero, fascette, stagno', '1', 'Elettronica / brico', 8);
  }
  sXo = it.slice(primaXo).reduce((s, x) => s + x.prezzo, 0);
  return { it, sSpk, sXo, stime, riserva, stimati, una: it.reduce((s, x) => s + x.prezzo, 0) };
}
function acquisti() {
  const p = P, { it, sSpk, sXo, stime, riserva, stimati, una: unaC } = vociCassa(), add = (art, q, dove, prezzo, url) => it.push({ art, q, dove, prezzo, url });
  const primaAmp = it.length; let comune = 0;
  if (AMPV && AMPV.sel) {
    const A1 = x => add(`${x.a.m} ${x.a.n}${x.a.tipo === 'pre' ? ' (preamplificatore)' : x.a.tipo === 'dsp' ? ' (DSP)' : ''}`, '1', x.a.shop, x.a.eur, x.a.url);
    A1(AMPV.sel); if (AMPV.pre) A1(AMPV.pre); if (AMPV.dsp) A1(AMPV.dsp);
    AMPV.vieAlte.forEach(v => v.amp && A1(v.amp));
    add(`${AMPV.cv.c.n} per le casse`, `${Math.ceil(AMPV.lung) * AMPV.n} m`, 'soundimports.eu', AMPV.cv.c.eur * Math.ceil(AMPV.lung) * AMPV.n, AMPV.cv.c.url);
    if (AMPV.alim) add(AMPV.alim.kit.n + (AMPV.alim.kit.fus === AMPV.alim.fus ? '' : ` (monta un fusibile da ${AMPV.alim.fus} A)`), '1', 'autogarsas.lt', AMPV.alim.kit.eur, AMPV.alim.kit.url);
    comune = it.slice(primaAmp).reduce((s, x) => s + x.prezzo, 0);
  } else if (S.xoModo === 'sub' && !p.xo.lpPass) add(`Amplificatore per subwoofer stabile a ${n0(p.d.z)} Ω, con passa basso e subsonico regolabili`, '1', 'Negozio audio / online', 0);
  const tot = it.reduce((s, x) => s + x.prezzo, 0);
  { const n = (AMPV && AMPV.n) || num(S.nCasse) || 1, si = AMPV && AMPV.sel; acquisti.costi = { n, spk: sSpk, xo: sXo, mat: unaC - sSpk - sXo, una: unaC, casse: unaC * n, amp: comune, ampNome: si ? `${si.a.m} ${si.a.n}` : '', ampG: si ? si.g.k : 'no', tot: unaC * n + comune, riserva: riserva * n, stimati }; }
  if (CONTO) return;
  $('acqTitolo').textContent = `Lista della spesa: circa ${eur(tot)} con gli altoparlanti${stime ? ' (prezzo stimato)' : ''}${AMPV && AMPV.sel ? ', con l\'amplificatore scelto' : ''}`;
  $('tabAcq').innerHTML = `<thead><tr><th>Articolo</th><th>Quantità</th><th>Dove</th><th class="n">Prezzo</th></tr></thead><tbody>` +
    it.map(x => `<tr><td>${x.url ? `<a href="${x.url}" target="_blank" rel="noopener">${esc(x.art)}</a>` : esc(x.art)}</td><td>${esc(x.q)}</td><td>${esc(x.dove)}</td><td class="n">${x.prezzo ? eur(x.prezzo) : '—'}</td></tr>`).join('') +
    `<tr><td><b>Totale indicativo</b></td><td></td><td></td><td class="n"><b>${eur(tot)}</b></td></tr></tbody>`;
  if (AMPV && AMPV.n > 1) $('tabAcq').tBodies[0].insertAdjacentHTML('beforeend', `<tr><td><b>Per ${AMPV.n} casse uguali</b><br><span class="mut">materiali × ${AMPV.n}, ${AMPV.sel ? 'amplificatore e cavi una volta sola' : 'senza amplificatore'}</span></td><td></td><td></td><td class="n"><b>${eur((tot - comune) * AMPV.n + comune)}</b></td></tr>`);
  acquisti.lista = it;
  try { guidaUI(); } catch (e) {}
  negozi();
}

// Zona dei negozi: la sceglie chi usa l'app e resta solo nel suo browser
let zona = '';
try { zona = localStorage.getItem(LS + '-zona') || ''; } catch (e) {}
function negozi() {
  const maps = q => 'https://www.google.com/maps/search/' + encodeURIComponent(q + ' ' + (zona || 'vicino a me'));
  $('negoziTitolo').textContent = zona ? 'Dove comprare: ' + zona : 'Dove comprare vicino a te';
  $('negozi').innerHTML = [
    ['Legno tagliato a misura', 'Rivendite di legname e falegnamerie della zona tagliano l\'MDF con la sezionatrice, al millimetro. Porta la lista di taglio stampata o il DXF su chiavetta, e chiedi bordi a 90° puliti.', maps('rivendita legname taglio pannelli MDF'), 'Cerca su Maps'],
    ['Fai da te', 'Per colla, morsetti, guarnizioni, stucco e vernici: vanno bene catene come OBI, Brico io e Bricofer. Alcuni punti vendita tagliano anche i pannelli: chiedi prima.', maps('negozio bricolage fai da te'), 'Cerca su Maps'],
    ['Ferramenta', 'Inserti filettati a T, bulloni M6, viti nere per il driver e capicorda si trovano in ogni ferramenta di zona.', maps('ferramenta'), 'Cerca su Maps'],
    ['Componenti audio', 'Per tubi reflex, morsettiere, fonoassorbenti e componenti del crossover: negozi di elettronica della tua zona, oppure online (SoundImports spedisce in Italia).', 'https://www.soundimports.eu/it/', 'SoundImports'],
    ['Elettronica vicino a te', 'Condensatori, resistenze, stagno e cavo si trovano anche nei negozi di componenti elettronici.', maps('negozio componenti elettronici'), 'Cerca su Maps']
  ].map(([t, d, u, l]) => `<figure><figcaption>${t}</figcaption><p style="margin:0 0 8px">${d}</p><a href="${u}" target="_blank" rel="noopener">${l}</a></figure>`).join('');
}
$('zona').value = zona;
$('zona').addEventListener('input', e => { zona = e.target.value.trim(); try { localStorage.setItem(LS + '-zona', zona); } catch (er) {} negozi(); });

// ---------- Montaggio ----------
function montaggio() {
  const p = P, refl = !!p.port, w = p.fori.woofer, xo2 = S.xoModo === '2vie' || S.xoModo === '3vie';
  const passi = [
    p.bp ? `Passa banda: il frontale è pieno e l'altoparlante sta sul divisorio interno, rivolto verso il retro. La camera davanti (chiusa, ${n1(p.bp.vr)} L) contiene il magnete, quella dietro (${n1(p.bp.vf)} L) è accordata dalla fessura sotto la mensola.` : null,
    p.tl ? `Labirinto: dietro all'altoparlante c'è un tubo lungo ${n2(p.tl.L)} m, largo ${n0(p.int.W)} mm e profondo ${n0(p.tl.s)} mm, piegato in ${p.tl.n} tratti. Comincia chiuso in alto dietro al frontale ed esce dal retro in ${p.tl.bassoOut ? 'basso' : 'alto'}.` : null,
    p.dp ? 'Dipolo: un pannello con due ali, cielo e fondo, aperto dietro. Il suono esce davanti e dietro.' : null,
    p.dr ? `Doppio reflex: l'altoparlante sta dentro, sul divisorio orizzontale, con il cono in su. La camera di sotto (${n1(p.al.vf)} L) contiene il magnete ed è accordata a ${n0(p.al.fb)} Hz dalla fessura sul fondo; quella di sopra (${n1(p.al.vr)} L) è accordata a ${n0(p.al.fbr)} Hz dalla bocca sotto il cielo.` : null,
    `Fai tagliare ${[8, 11].includes(p.pannelli.reduce((s, x) => s + x.qta, 0)) ? 'gli' : 'i'} ${p.pannelli.reduce((s, x) => s + x.qta, 0)} pannelli della lista. A casa controlla ogni misura con il metro: tolleranza ±0,5 mm. Segna a matita il nome su ogni pezzo e la faccia esterna.`,
    p.d.sg ? { affiancati: null, contrapposti: 'Gli altoparlanti stanno sui fianchi, uno di fronte all\'altro alla stessa altezza: segna i due fori insieme, con i fianchi sovrapposti, così le spinte si annullano davvero.',
      pushpull: `Push-pull: ${p.dr ? 'monta metà degli altoparlanti girati, con il magnete nella camera di sopra' : p.bp ? 'monta metà degli altoparlanti girati, con il magnete nella camera accordata' : `il frontale va incollato ${n0(p.nic)} mm più indietro del bordo dei fianchi, e metà degli altoparlanti si monta girata, con il magnete fuori`}. A quelli girati scambia i fili (rosso sul −): tutti devono spingere l'aria nello stesso verso.`,
      isobarico: `Isobarico: incolla il tunnel (${p.tun ? `${n0(p.tun.W)} × ${n0(p.tun.H)} × ${n0(p.tun.D)} mm interni` : ''}) ${p.dr ? 'sotto' : 'dietro'} ad ogni foro e sigillalo. Avvita il secondo altoparlante sulla parete con il foro, da ${p.dr ? 'sotto' : 'dietro'} e rivolto come il primo, prima di chiudere la cassa: dopo non ci si arriva più.` }[p.d.sg.conf] : null,
    p.d.sg ? `Collega i ${p.d.sg.n} altoparlanti in ${p.d.sg.collNome.toLowerCase()}${p.d.sg.conf === 'pushpull' ? ' (quelli girati con i fili scambiati)' : ''}: l'amplificatore deve vedere ${n1(p.d.sg.z)} Ω. Misura con il tester prima di accendere: leggerai un po' meno.` : null,
    `Traccia il centro ${(p.fori.woofers || []).length > 1 ? 'di ogni foro' : 'del foro altoparlante'} sul ${p.bp || p.dr ? 'divisorio' : w.lato ? 'fianco' : 'frontale'} (${(p.fori.woofers || [w]).filter(q => !(q.lato < 0)).map(q => w.lato ? `${n0(q.z)} dal davanti, ${n0(q.y + p.yBaffle0)} dal basso` : `${n0(q.x)} da sinistra, ${n0(q.y)} ${p.dr ? 'dal bordo dietro' : 'dal basso'}`).join('; ')}) e taglia il foro Ø ${n0(w.d)} con la fresatrice e il compasso, o con il seghetto alternativo e poi la lima.` + (w.viti ? ` Fora ${w.viti === 8 ? 'gli' : 'i'} ${w.viti} fori Ø ${n1(w.dViti)} sulla circonferenza Ø ${n0(w.cViti)}, appoggiando il driver per controllare.` : ''),
    p.inp.doppio ? 'Incolla i due strati del frontale con colla vinilica stesa a pettine, ' + (p.dr || p.bp ? '' : 'allinea i fori con l\'altoparlante stesso e ') + 'stringi con i morsetti. Lascia asciugare 2 ore.' : null,
    (((p.term ? p.term.at : S.attacchi) === 'banana' ? 'Fora il retro con 2 fori Ø 10 a 19 mm di interasse e monta i morsetti a banana: rosso (+) a destra e nero (−) a sinistra guardando il retro, con le rondelle isolanti dentro e fuori.' : (p.term ? p.term.at : S.attacchi) === 'speakon' ? 'Fora il retro Ø 24 e avvita la presa Speakon NL4: pin 1+ e 1− verso l\'altoparlante.' : `Fora il retro Ø ${n0(p.inp.terminale)} e avvita la vaschetta con i due morsetti a banana: rosso (+) e nero (−). Una guarnizione sotto la flangia la rende stagna.`)).replace('Fora il retro', p.dp ? 'Fora la traversa' : 'Fora il retro') + (p.d.dout > 300 ? ` Sul ${p.dr || p.bp ? 'divisorio' : 'frontale'} monta gli inserti a T dall\'interno, battendoli con il martello.` : ''),
    'Prova a secco: appoggia fondo, fianchi e retro e controlla che tutto sia in squadra. Prepara i morsetti già aperti alla misura giusta: con la colla stesa hai circa dieci minuti.',
    `Incolla i due fianchi sul fondo, poi ${p.dp ? 'la traversa dietro, in basso,' : p.tl ? `il retro, a filo del ${p.tl.bassoOut ? 'cielo' : 'fondo'},` : 'il retro'} tra i fianchi. Colla su tutta la lunghezza del giunto e un morsetto ogni 20 cm circa: le viti non servono, il giunto incollato è più forte del legno. Controlla la squadra in diagonale.`,
    refl && p.port.tipo === 'slot' ? `Incolla la mensola del condotto a ${p.slotH} mm dal fondo, usando due distanziali provvisori alti ${p.slotH} mm. Tienila ferma con i morsetti finché la colla tira.` + (p.port.piega ? ` Il condotto è piegato a L: sulla fine della mensola incolla in piedi il pannello verticale (alto ${n0(p.port.piega.lv)} mm) a ${p.slotH} mm dal retro, usando gli stessi distanziali, e fissalo ai fianchi.` : '') : null,
    refl && p.port.tipo === 'tubo' ? (p.port.piega ? `I tubi sono piegati a L: taglia il tratto dritto a ${n0(p.port.piega.lh)} mm (misurati dalla faccia del frontale), monta la curva a 90° rivolta verso l'alto e aggiungi un tratto verticale di ${n0(p.port.piega.lv - p.port.dia / 2)} mm. Incolla il tubo nel foro del frontale e fissa il tratto verticale al retro con una fascetta.` : `Taglia i tubi a ${n0(p.port.l)} mm e incollali nei fori del frontale con colla a caldo o epossidica. L'estremità interna deve restare ad almeno ${n0(p.port.dia)} mm dal retro.`) : null,
    p.moduli ? `Moduli impilabili: monta ogni modulo come una cassetta (cielo e fondo coprono i fianchi, frontale e retro incassati), con colla vinilica e morsetti. ${p.moduli.some(md => md.cam) ? 'Dentro, incolla la camera chiusa dietro al foro dell\'altoparlante e riempila di ovatta senza pressarla. ' : 'Riempi il modulo di ovatta senza pressarla. '}Fai i fori per i morsetti sul retro di ogni modulo e porta un cavo dal crossover (nella cassa del woofer) ai morsetti: la cassa del woofer ha bisogno di una seconda coppia di morsetti per l'uscita verso i moduli, oppure fai uscire i cavi da un passacavo sigillato. Appoggia i moduli uno sull'altro con piedini in gomma: mid sotto, tweeter in cima.` : null,
    p.camTw ? `Camera del tweeter: incolla retro, fianchi, cielo e fondo della camera (${p.camTw.W} × ${p.camTw.H} × ${p.camTw.D} mm interni) sul frontale interno, centrata sul foro del tweeter. Cavi in un foro piccolo sigillato col silicone, un po' di ovatta dentro.` : null,
    p.camMid ? `Camera del mid: incolla retro, fianchi, cielo e fondo della camera (${p.camMid.W} × ${p.camMid.H} × ${p.camMid.D} mm interni) sul frontale interno, centrata sul foro del mid. Fai passare i cavi del mid in un foro piccolo sigillato col silicone e riempi la camera di ovatta senza pressarla.` : null,
    p.camera ? `Camera morta: incolla dei listelli 20 × 20 sulle pareti e fissa ${[p.camera.retro && `il divisorio verticale a ${n0(p.camera.retro)} mm dal retro`, p.camera.cielo && `il ripiano a ${n0(p.camera.cielo)} mm dal cielo`, p.camera.fianco && `la parete laterale a ${n0(p.camera.fianco)} mm dal fianco sinistro`].filter(Boolean).join(', ')}. Sigilla bene tutti i bordi: la camera deve restare chiusa e vuota, altrimenti il volume torna a contare e il suono cambia. Il cavo passa in un foro piccolo sigillato col silicone.` : null,
    p.bp ? `Monta l'altoparlante sul divisorio dalla faccia verso il retro, con la guarnizione e i cavi già saldati e fatti passare in un foro sigillato. Poi incolla il divisorio sulla mensola a ${n0(p.bp.dr)} mm dietro il frontale, tra i fianchi, e sigillalo tutto intorno: la camera chiusa deve restare stagna.` : null,
    p.tl ? `Prima di chiudere, incolla ${p.tl.n > 2 ? `i ${p.tl.n - 1} divisori` : 'il divisorio'} tra i fianchi con distanziali da ${n0(p.tl.s)} mm: la linea deve avere la stessa sezione dappertutto. Fai passare il cavo in fori piccoli sigillati e controlla che non ci siano fessure tra un tratto e l'altro.` : null,
    p.dr ? `Incolla il divisorio orizzontale con la faccia di sopra a ${n0(p.dr.yD + p.t)} mm dal fondo interno, su listelli 20 × 20, e sigillalo tutto intorno: le due camere non devono comunicare. Fai passare i cavi in un foro piccolo sigillato. Avvita l'altoparlante da sopra, con la guarnizione, prima di incollare il cielo.` : null,
    p.dr && p.port2.mens ? `Condotto alto: metti la seconda mensola tra i fianchi, a ${n0(p.port2.alto)} mm dal cielo, con il bordo davanti a filo del frontale.` : null,
    p.brace ? `Incolla il rinforzo a finestra a ${n0(p.brace.z)} mm dietro il frontale, tra i fianchi.` : null,
    p.dp ? null : 'Passa un cordone di sigillante su tutti gli spigoli interni: ' + (p.tl ? 'i tratti della linea non devono comunicare tra loro, tranne nelle pieghe.' : 'la cassa deve essere a tenuta d\'aria.'),
    xo2 ? 'Monta il crossover sulla basetta (bobine a 90° tra loro), incollala al retro con il silicone e collega: morsetto rosso → ingresso + del filtro, nero → ingresso −. Poi uscite verso woofer e tweeter su cavi separati.' : p.d.sg ? 'Collega il cavo interno ai morsetti e portalo agli altoparlanti con il collegamento scritto sopra. Lascia 30 cm di cavo in più per ognuno.' : 'Collega il cavo interno ai morsetti: rosso (+) al + dell\'altoparlante, nero (−) al −. Lascia 30 cm di cavo in più per arrivare al driver.',
    p.dp ? null : `Posa l'imbottitura: ${p.imb.sintesi.charAt(0).toLowerCase() + p.imb.sintesi.slice(1)}`,
    p.dr ? 'Incolla il frontale tra le due bocche, con i morsetti. Il cielo invece avvitalo soltanto, con una guarnizione adesiva sotto: è l\'unica strada per rimettere mano all\'altoparlante.' + (p.port2.mens ? ' Per lo stesso motivo fissa la mensola alta con le viti, senza colla, e sigilla i bordi con il silicone.' : '') + ' Pulisci subito la colla che esce. Lascia asciugare una notte.' : 'Incolla il frontale e poi il cielo, con i morsetti. Pulisci subito la colla che esce. Lascia asciugare una notte.',
    'Rifinisci: chiudi le giunte con un filo di stucco, carteggia con grana 120 e poi 240, arrotonda gli spigoli. Sull\'MDF dai prima un fondo isolante, soprattutto sui bordi tagliati.',
    `Finitura: ${FINITURE[S.finEff].nome.toLowerCase()}, ${S.finLuc}${S.frDiv ? `; frontale ${FINITURE[S.frEff].nome.toLowerCase()}, ${S.frLuc}` : ''}. ${$('finNota').textContent} Togli prima l'altoparlante e copri i fori.` + (S.finLuc === 'laccato' ? ' Per il laccato a specchio: almeno 4 mani, carteggio ad acqua 800-1500 tra le ultime e lucidatura con polish.' : ''),
    `Applica la guarnizione sotto la flangia del driver, collega i faston (+ sul rosso o sul terminale più largo) e avvita in croce senza stringere troppo${p.d.dout > 300 ? ' i bulloni M6' : ''}.`,
    p.al.rad ? `Monta ${p.al.rad.n > 1 ? 'i radiatori passivi' : 'il radiatore passivo'} con la guarnizione, come il woofer. Avvita le masse fino a circa ${n0(p.al.rad.mms)} g di massa mobile ciascuno (somma la massa del cono, dalla scheda, e i pesetti). Con un generatore di toni il woofer si ferma quasi del tutto a ${n0(p.al.fb)} Hz: se succede più in alto aggiungi massa, se più in basso toglila. Con due radiatori usa la stessa massa su entrambi.` : null,
    refl ? 'Prova la tenuta e l\'accordo: con un generatore di toni il cono si ferma quasi del tutto alla frequenza di accordo. ' + (p.dr ? 'Qui succede due volte: ' + n0(p.al.fb) + ' Hz per il condotto basso e circa ' + n0(p.al.fbr) + ' Hz per quello alto. ' : '') + 'Se l\'accordo è troppo basso accorcia il condotto di 1 cm alla volta.' : p.tl ? `Prova l'accordo: con un generatore di toni il cono si muove poco intorno a ${n0(p.al.fb)} Hz. Se il basso rimbomba aggiungi ovatta, se è magro toglila.` : p.dp ? 'Prova con un generatore di toni da 100 Hz in giù: niente deve vibrare. Se il cono si agita troppo alza il filtro subsonico.' : 'Prova la tenuta: premendo piano il cono deve tornare indietro lentamente, senza fischi d\'aria.',
    'Monta i piedini e regola l\'amplificatore come indicato nella sezione crossover.'
  ].filter(Boolean);
  $('passi').innerHTML = passi.map(x => `<li>${esc(x)}</li>`).join('');
  $('attrezzi').innerHTML = ['Trapano avvitatore, punte per legno Ø 3 e Ø 5', 'Fresatrice verticale con compasso, oppure seghetto alternativo e lima', 'Almeno 6 morsetti a barra, più lunghi della cassa di 10 cm', 'Squadra, metro, calibro, matita', 'Pistola per sigillante', 'Levigatrice orbitale o tampone con carta 120 e 240', xo2 ? 'Saldatore da 40 W e stagno' : 'Pinza crimpatrice per faston', 'Mascherina antipolvere: la polvere di MDF è fine e va evitata']
    .map(x => `<li>${x}</li>`).join('');
}

// ---------- Esportazioni ----------
let DL = null;
function dialogo(titolo, testo) { $('dlgT').textContent = titolo; $('dlgTxt').value = testo; $('dlg').showModal(); }
$('dlgChiudi').addEventListener('click', () => $('dlg').close());
$('dlgCopia').addEventListener('click', async () => { try { await navigator.clipboard.writeText($('dlgTxt').value); toast('Copiato'); } catch (e) { $('dlgTxt').select(); toast('Seleziona e copia con Ctrl+C'); } });
async function copia(testo, titolo) { try { await navigator.clipboard.writeText(testo); toast('Copiato negli appunti'); } catch (e) { dialogo(titolo, testo); } }
async function scarica(nome, dati, testoAlt) {
  if (DL) {
    try { await DL.save({ filename: nome, data: dati }); toast('File salvato'); return; }
    catch (e) { if (e && (e.code === 'declined' || e.code === 'rate_limited')) return; }
  }
  if (!(window.claude && window.claude.use)) {
    // fuori da Claude (es. GitHub Pages): download normale del browser
    try {
      const url = URL.createObjectURL(new Blob([dati], { type: 'application/octet-stream' }));
      const a = document.createElement('a'); a.href = url; a.download = nome; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000); toast('File scaricato'); return;
    } catch (e) {}
  }
  dialogo('Copia il testo e salvalo in un file .dxf', testoAlt || (typeof dati === 'string' ? dati : ''));
}
// ZIP senza compressione (metodo store), per consegnare il DXF insieme ai disegni
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files) {
  const enc = new TextEncoder(), parti = [], centrale = []; let off = 0;
  const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  for (const [nome, testo] of files) {
    const n = enc.encode(nome), d = enc.encode(testo), c = crc32(d);
    const comune = [...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(c), ...u32(d.length), ...u32(d.length), ...u16(n.length), ...u16(0)];
    const loc = new Uint8Array([...u32(0x04034b50), ...comune]);
    parti.push(loc, n, d);
    centrale.push(new Uint8Array([...u32(0x02014b50), ...u16(20), ...comune, ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), n);
    off += loc.length + n.length + d.length;
  }
  const dimC = centrale.reduce((s, x) => s + x.length, 0);
  const fine = new Uint8Array([...u32(0x06054b50), ...u16(0), ...u16(0), ...u16(files.length), ...u16(files.length), ...u32(dimC), ...u32(off), ...u16(0)]);
  return new Blob([...parti, ...centrale, fine], { type: 'application/zip' });
}
const nomeFile = () => (P.d.nome || 'cassa').replace(/[^a-z0-9]+/gi, '-').toLowerCase();
$('scaricaDxf').addEventListener('click', () => {
  if (!P) return;
  const dxf = Calc.dxf(P);
  const csv = 'Sigla;Pannello;Quantita;Larghezza mm;Altezza mm;Spessore mm;Lavorazioni\r\n' + P.pannelli.map(x => [siglaTxt(x), x.nome, x.qta, x.a, x.b, x.sp, foriTesto(x).join(' / ')].join(';')).join('\r\n');
  scarica(nomeFile() + '-taglio.zip', zip([[nomeFile() + '-pannelli.dxf', dxf], [nomeFile() + '-disegni.html', disegniHtml()], [nomeFile() + '-lista-taglio.csv', csv]]), dxf);
});
$('copiaDxf').addEventListener('click', () => P && copia(Calc.dxf(P), 'DXF dei pannelli'));
function disegniHtml() {
  const st = '<style>svg{--mdf:#c49a6c;--ink:#111;--mut:#555;--pan:#fff;--acc2:#c43d0c;--line:#ccc;--bg:#fff}</style>';
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Disegni ${esc(P.d.nome)}</title>${st}<style>body{font-family:sans-serif}figure{page-break-inside:avoid;margin:0 0 24px}svg{max-width:100%;height:auto}</style></head><body><h1>${esc(P.d.nome)}: pannelli in mm</h1>` +
    `<figure>${$('schizzo').outerHTML.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')}</figure>` +
    P.pannelli.map(x => `<figure><h3>${esc(siglaTxt(x))} ${esc(x.nome)} × ${x.qta} (${x.a} × ${x.b} × ${x.sp})</h3>${svgPannello(x)}<p>${foriTesto(x).map(esc).join('. ')}</p></figure>`).join('') + '</body></html>';
  return html;
}
$('scaricaSvg').addEventListener('click', () => P && scarica(nomeFile() + '-disegni.html', disegniHtml(), Calc.dxf(P)));
$('copiaLista').addEventListener('click', () => P && copia(P.pannelli.map(x => `${siglaTxt(x)}\t${x.nome}\t${x.qta}\t${x.a} x ${x.b}\tsp ${x.sp} mm${foriTesto(x).length ? '\t' + foriTesto(x).join('; ') : ''}`).join('\n'), 'Lista di taglio'));
$('copiaAcq').addEventListener('click', () => P && copia(acquisti.lista.map(x => `${x.art}\t${x.q}\t${x.dove}\t${x.prezzo ? eur(x.prezzo) : ''}`).join('\n'), 'Lista della spesa'));
addEventListener('claude:export', e => {
  if (!P) return;
  e.detail.setRows('#tabTaglio', P.pannelli.map(x => ({ Sigla: siglaTxt(x), Pannello: x.nome, 'Q.tà': x.qta, Larghezza: x.a, 'Altezza / prof.': x.b, Spessore: x.sp, Lavorazioni: foriTesto(x).join('; ') })));
});

// ---------- 3D ----------
const V3 = (() => { try {
  const box = $('v3d');
  if (!window.THREE) { $('v3dmsg').textContent = 'Il 3D non si è caricato: controlla la connessione.'; return { costruisci() {}, finitura() {}, crossover() {}, amp() {}, modo() {}, sel() {} }; }
  $('v3dmsg').remove();
  const T = THREE, scene = new T.Scene(); Reale.avvia(T);
  const cam = new T.PerspectiveCamera(35, 1, 0.01, 50);
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(2, devicePixelRatio || 1)); ren.shadowMap.enabled = true; Reale.renderer(ren);
  box.appendChild(ren.domElement);
  const ctl = new T.OrbitControls(cam, ren.domElement); ctl.enableDamping = true;
  scene.add(new T.HemisphereLight(0xffffff, 0x7fa3ac, 0.16));
  const sun = new T.DirectionalLight(0xfff3e2, 1.15); sun.position.set(-1.2, 3, 2.6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.004; sun.shadow.radius = 6; scene.add(sun, sun.target);
  const fill = new T.DirectionalLight(0xcfe6f0, 0.16); fill.position.set(3, 1.2, 1.5); scene.add(fill);
  const matMdf = new T.MeshStandardMaterial({ color: 0xd2ae7e, roughness: 0.85 });
  const matMdf2 = new T.MeshStandardMaterial({ color: 0xc49c6b, roughness: 0.85 });
  const matFin = Reale.scava(new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.6 })), matFr = Reale.scava(new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.6 }));
  const MAT_LEGNO = [matMdf, matMdf2, matFin, matFr];
  const matNero = new T.MeshStandardMaterial({ color: 0x232425, roughness: 0.42, metalness: 0.55 });
  const matCono = new T.MeshStandardMaterial({ color: 0x3a3a3c, roughness: 0.82, side: T.DoubleSide, bumpMap: Reale.tramaCarta(), bumpScale: 0.0006 }), matGomma = new T.MeshPhysicalMaterial({ color: 0x1b1c1e, roughness: 0.48, clearcoat: 0.12, clearcoatRoughness: 0.5, side: T.DoubleSide }), matFlTw = new T.MeshStandardMaterial({ color: 0x1f2022, roughness: 0.5, metalness: 0.35, side: T.DoubleSide }), matCupola = new T.MeshPhysicalMaterial({ color: 0x1b1c1e, roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.25 }), matSpider = new T.MeshStandardMaterial({ color: 0xd29a3a, roughness: 0.8, side: T.DoubleSide });
  const matVite = new T.MeshStandardMaterial({ color: 0x3b3c3e, roughness: 0.3, metalness: 0.9 }), matBuco = new T.MeshStandardMaterial({ color: 0x050505, roughness: 0.9 }), matAcc = new T.MeshStandardMaterial({ color: 0xb9bdc2, roughness: 0.32, metalness: 0.95 });
  const matMag = new T.MeshStandardMaterial({ color: 0x34322f, roughness: 0.6, metalness: 0.25 });
  const matTubo = new T.MeshStandardMaterial({ color: 0x222222, roughness: 0.6, side: T.DoubleSide });
  const matOro = new T.MeshStandardMaterial({ color: 0xd8b25a, roughness: 0.3, metalness: 0.9 });
  const matRosso = new T.MeshStandardMaterial({ color: 0xc81e1e, roughness: 0.4 });
  const matNeroM = new T.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 });
  const matRame = new T.MeshStandardMaterial({ color: 0xb8673a, roughness: 0.35, metalness: 0.8 });
  const matCond = new T.MeshStandardMaterial({ color: 0xe8c840, roughness: 0.5 });
  const matBase = new T.MeshStandardMaterial({ color: 0x2e6b3a, roughness: 0.7 });
  const matLinea = new T.LineBasicMaterial({ color: 0x5a4030 });
  const taglio = new T.Plane(new T.Vector3(-1, 0, 0), 0);
  let grp = null, parti = [], diag = 1, primo = true, sigleSp = [];

  // ---- Finiture: texture disegnate su canvas ----
  const hex2rgb = h => { const n = parseInt(String(h).replace('#', ''), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const tono = (h, f) => { const c = hex2rgb(h).map(v => Math.max(0, Math.min(255, Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))))); return `rgb(${c[0]},${c[1]},${c[2]})`; };
  const cacheTex = {};
  function rnd(seed) { let x = seed || 1; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; }
  function texFinitura(eff, col) {
    const key = eff + col; if (cacheTex[key]) return cacheTex[key];
    if (Reale.legnoVero(eff)) { const t = new T.CanvasTexture(Reale.telaLegno(eff, col)); t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return cacheTex[key] = t; }
    const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N;
    const g = cv.getContext('2d'), r = rnd(7);
    g.fillStyle = col; g.fillRect(0, 0, N, N);
    switch (eff) {
      case 'carbonio': { const c = 16; for (let y = 0; y < N; y += c) for (let x = 0; x < N; x += c) { const o = ((x + y) / c) % 2; const gr = o ? g.createLinearGradient(x, y, x + c, y) : g.createLinearGradient(x, y, x, y + c); gr.addColorStop(0, tono(col, -0.5)); gr.addColorStop(0.5, tono(col, 0.35)); gr.addColorStop(1, tono(col, -0.5)); g.fillStyle = gr; g.fillRect(x, y, c, c); } break; }
      case 'martellato': for (let i = 0; i < 700; i++) { const x = r() * N, y = r() * N, rr = 4 + r() * 10, gr = g.createRadialGradient(x - rr * 0.3, y - rr * 0.3, 0, x, y, rr); gr.addColorStop(0, tono(col, 0.45)); gr.addColorStop(1, tono(col, -0.35)); g.fillStyle = gr; g.globalAlpha = 0.5; g.beginPath(); g.arc(x, y, rr, 0, 6.283); g.fill(); } g.globalAlpha = 1; break;
      case 'pietra': for (let i = 0; i < 9000; i++) { g.fillStyle = tono(col, (r() - 0.5) * 1.4); g.globalAlpha = 0.6; const z = 1 + r() * 3; g.fillRect(r() * N, r() * N, z, z); } g.globalAlpha = 1; break;
      default: break;
    }
    const tx = new T.CanvasTexture(cv); tx.flipY = false; tx.wrapS = tx.wrapT = T.RepeatWrapping; tx.anisotropy = 8;
    cacheTex[key] = tx; return tx;
  }
  const LUCE = { opaco: [0.9, 0, 0.6], satinato: [0.55, 0.25, 0.4], lucido: [0.28, 0.7, 0.15], laccato: [0.12, 1, 0.03] };
  function applicaFinitura(mat, eff, col, luc) {
    const l = LUCE[luc] || LUCE.satinato;
    mat.map = eff === 'tinta' ? null : texFinitura(eff, col);
    mat.color.set(eff === 'tinta' ? col : 0xffffff);
    Reale.mettiRilievo(mat, eff, mat.map && mat.map.image);
    mat.roughness = l[0]; mat.clearcoat = l[1]; mat.clearcoatRoughness = l[2];
    mat.metalness = eff === 'martellato' ? 0.6 : eff === 'carbonio' ? 0.15 : 0;
    mat.needsUpdate = true;
  }
  function finitura() {
    applicaFinitura(matFin, S.finEff, S.finCol, S.finLuc);
    if (S.frDiv) applicaFinitura(matFr, S.frEff, S.frCol, S.frLuc); else applicaFinitura(matFr, S.finEff, S.finCol, S.finLuc);
    applicaVista(); render();
  }
  function applicaVista() {
    const tr = S.vista === 'trasp' || (ariaCassa() && S.vista === 'pieno'), se = S.vista === 'sezione';
    MAT_LEGNO.forEach(mt => { mt.transparent = tr; mt.opacity = tr ? (ariaCassa() ? 0.13 : 0.22) : 1; mt.depthWrite = !tr; mt.side = se ? T.DoubleSide : T.FrontSide; mt.needsUpdate = true; }); matLinea.visible = tr;
    ren.clippingPlanes = se ? [taglio] : [];
  }

  let nLastra = 0;
  function lastra(a, b, sp, foriFn, mat) {
    // pannello a×b (mm) spessore sp con fori, piano XY, estruso su Z, origine al centro
    const sh = new T.Shape(); sh.moveTo(0, 0); sh.lineTo(a, 0); sh.lineTo(a, b); sh.lineTo(0, b); sh.lineTo(0, 0);
    if (foriFn) foriFn((x, y, d) => { const h = new T.Path(); h.absarc(x, y, d / 2, 0, Math.PI * 2, true); sh.holes.push(h); },
      (x, y, w, h) => { const q = new T.Path(); q.moveTo(x, y); q.lineTo(x, y + h); q.lineTo(x + w, y + h); q.lineTo(x + w, y); q.lineTo(x, y); sh.holes.push(q); });
    // spigoli smussati di 0,8 mm: prendono la luce come il legno vero, le misure esterne restano quelle
    const s = Math.min(0.8, sp / 6), g = new T.ExtrudeGeometry(sh, { depth: sp - 2 * s, bevelEnabled: true, bevelThickness: s, bevelSize: s, bevelOffset: -s, bevelSegments: 2, curveSegments: 48 }); g.translate(-a / 2, -b / 2, s - sp / 2);
    // venatura lungo il lato più lungo; ogni pannello è tagliato da un punto diverso della tavola
    const uv = g.attributes.uv, no = g.attributes.normal, q = Math.sin(++nLastra * 12.9898) * 43758.5453, o1 = (q - Math.floor(q)) * 700, o2 = nLastra * 173.7 % 500, gira = b > a;
    for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = uv.getY(i), f = gira && Math.abs(no.getZ(i)) > 0.5; uv.setXY(i, (f ? v : u) + o1, (f ? u : v) + o2); }
    g.scale(0.001, 0.001, 0.001);
    const m = new T.Mesh(g, mat || matMdf), sg = new T.ExtrudeGeometry(sh, { depth: sp, bevelEnabled: false, curveSegments: 24 }); sg.translate(-a / 2, -b / 2, -sp / 2); sg.scale(0.001, 0.001, 0.001);
    m.add(new T.LineSegments(new T.EdgesGeometry(sg, 30), matLinea)); sg.dispose();
    return m;
  }
  function parte(obj, pos, dir, k, nome, cat) { obj.position.set(...pos); obj.userData = { base: new T.Vector3(...pos), dir: new T.Vector3(...dir), k: k || 1, nome, cat: cat || 'mdf' }; grp.add(obj); parti.push(obj); return obj; }
  // altoparlante a pezzi veri: flangia, sospensione, cono, parapolvere, cestello, centratore, bobina, magnete (ultimo).
  // ez = quanto si allontana ogni pezzo quando la cassa è smontata (in diametri)
  function altoparlante(d, cut, prof, nv, cv) {
    const g = new T.Group(), r = d / 2000, rc = cut / 2000, pr = prof / 1000, fondo = Math.min(pr * 0.42, rc * 0.62), V = (x, y) => new T.Vector2(x, y);
    const add = (geo, mat, z, ez, gira) => { const o = new T.Mesh(geo, mat); if (gira !== false) o.rotation.x = Math.PI / 2; o.position.z = z; o.userData.z0 = z; o.userData.ez = ez * d / 1000; g.add(o); return o; };
    // flangia pressofusa con gradino e spigolo tondo
    const b = Math.min(0.0022, (r - rc * 0.92) * 0.2); add(new T.LatheGeometry([V(rc * 0.9, -0.0035), V(r, -0.0035), V(r, 0.0042 - b), ...Reale.arco(5, k => V(r - b + b * Math.cos(k * 1.571), 0.0042 - b + b * Math.sin(k * 1.571))), V(rc * 0.985, 0.0042), V(rc * 0.97, 0.0028), V(rc * 0.935, 0.0028), V(rc * 0.925, 0.0052), V(rc * 0.905, 0.0052), V(rc * 0.9, 0.003), V(rc * 0.9, -0.0035)], 96), matNero, 0, 0);
    const n = +nv > 2 && +nv < 17 ? +nv : d > 200 ? 8 : d > 130 ? 6 : 4, rv = +cv > cut * 0.96 && +cv < d * 0.99 ? cv / 2000 : (r + rc) / 2, R = Math.max(0.0016, Math.min(0.0055, (r - rc) * 0.42)); const vt = Reale.viti(n, Math.min(rv, r - R * 1.1), 0.0042, R, matVite, matBuco); vt.userData.z0 = 0; vt.userData.ez = 0; g.add(vt);
    // sospensione a mezza onda, cono di carta con nervature, parapolvere bombato
    add(new T.LatheGeometry([V(rc * 0.915, 0.002), ...Reale.arco(18, k => V(rc * (0.835 + 0.065 * Math.cos(k * Math.PI)) * 1, 0.0022 + rc * 0.062 * Math.sin(k * Math.PI))).reverse(), V(rc * 0.745, 0.0005)], 96), matGomma, 0.001, 0.62);
    add(new T.LatheGeometry(Reale.arco(44, k => { const x = 0.775 - 0.535 * k, h = [0.24, 0.44, 0.64].reduce((t, c) => t + Math.exp(-Math.pow((k - c) / 0.016, 2)), 0); return V(rc * x, -fondo * (Math.pow(k, 0.86)) + h * rc * 0.011); }), 96), matCono, 0.001, 0.62);
    const Rp = rc * 0.29, hp = rc * 0.105; add(new T.LatheGeometry([V(Rp * 1.05, -rc * 0.012), V(Rp, 0), ...Reale.arco(14, k => V(Rp * Math.cos(k * 1.5707), hp * Math.sin(k * 1.5707))).slice(1, -1), V(0.00001, hp)], 64), matCupola, 0.001 - fondo * Math.pow((0.775 - 0.29) / 0.535, 0.86) + rc * 0.008, 0.95);
    // cestello a razze con anello, centratore, bobina, magnete con piastre in acciaio
    const zb = -pr * 0.58, lung = Math.hypot(rc * 0.42, -zb); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, o = add(new T.BoxGeometry(rc * 0.15, lung, 0.004), matNero, zb / 2 - 0.002, 0, false), rm = rc * 0.68; o.position.x = Math.cos(a) * rm; o.position.y = Math.sin(a) * rm; const da = new T.Vector3(Math.cos(a) * rc * 0.42, Math.sin(a) * rc * 0.42, -zb).normalize(); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), da); }
    add(new T.LatheGeometry([V(rc * 0.24, 0), V(rc * 0.52, 0), V(rc * 0.52, 0.006), V(rc * 0.47, 0.007), V(rc * 0.24, 0.004), V(rc * 0.24, 0)], 64), matNero, zb, 0);
    add(new T.LatheGeometry(Reale.arco(48, k => V(rc * (0.46 - 0.27 * k), 0.0022 * Math.sin(k * 6 * 6.283))), 64), matSpider, zb * 0.82, 0.3);
    add(new T.CylinderGeometry(rc * 0.17, rc * 0.17, pr * 0.2, 48, 1, true), matRame, zb * 0.95, 0.44);
    const mg = new T.Group(), Rm = rc * 0.42, h = pr * 0.38, pz = (geo, mt, z) => { const o = new T.Mesh(geo, mt); o.rotation.x = Math.PI / 2; o.position.z = z; mg.add(o); }, disco = (R, h, b) => new T.LatheGeometry([V(rc * 0.07, -h / 2), V(R - b, -h / 2), V(R, -h / 2 + b), V(R, h / 2 - b), V(R - b, h / 2), V(rc * 0.07, h / 2), V(rc * 0.07, -h / 2)], 64);
    pz(disco(Rm * 0.94, h * 0.16, h * 0.02), matAcc, h * 0.42); pz(disco(Rm, h * 0.62, h * 0.04), matMag, h * 0.03); pz(disco(Rm * 0.94, h * 0.2, h * 0.05), matAcc, -h * 0.4); mg.position.z = -pr * 0.8; mg.userData.z0 = -pr * 0.8; mg.userData.ez = -0.16 * d / 1000; g.add(mg);
    return g;
  }
  // tweeter: flangia a tromba bassa con viti, anello e cupola
  function tweeterG(dout, d) {
    const g = new T.Group(), r = dout / 2000, rd = Math.min(d / 2000, r * 0.8), V = (x, y) => new T.Vector2(x, y), add = (geo, mat, z, ez) => { const o = new T.Mesh(geo, mat); o.rotation.x = Math.PI / 2; o.position.z = z; o.userData.z0 = z; o.userData.ez = ez * dout / 1000; g.add(o); return o; };
    const rt = Math.min(rd * 0.42, 0.0165), b = 0.0012; add(new T.LatheGeometry([V(r, -0.0025), V(r, 0.0032 - b), ...Reale.arco(4, k => V(r - b + b * Math.cos(k * 1.571), 0.0032 - b + b * Math.sin(k * 1.571))), V(r * 0.7, 0.0032), ...Reale.arco(12, k => V(r * 0.66 + (rt * 1.22 - r * 0.66) * k, 0.003 - 0.0052 * Math.pow(k, 2.2))), V(rt * 1.2, -0.004)], 96), matFlTw, 0, 0);
    const R = Math.max(0.0014, Math.min(0.0028, r * 0.05)), vt = Reale.viti(4, r * 0.86, 0.0032, R, matVite, matBuco); vt.userData.z0 = 0; vt.userData.ez = 0; g.add(vt);
    add(new T.LatheGeometry(Reale.arco(10, k => V(rt * (1.22 - 0.24 * k), -0.0028 + 0.0012 * Math.sin(k * Math.PI))), 64), matGomma, 0, 0.7);
    add(new T.LatheGeometry([...Reale.arco(16, k => V(Math.max(0.00001, rt * Math.cos(k * 1.5708)), rt * 0.42 * Math.sin(k * 1.5708)))], 64), matOro, -0.0028, 0.7);
    add(new T.CylinderGeometry(rd * 0.98, rd * 0.98, 0.037, 48), matNero, -0.0215, -0.35);
    return g;
  }
  function morsetto(colore, h) {
    const g = new T.Group();
    const base = new T.Mesh(new T.CylinderGeometry(0.0065, 0.0065, 0.006, 24), colore); base.position.y = 0.003; g.add(base);
    const fus = new T.Mesh(new T.CylinderGeometry(0.0025, 0.0025, h, 16), matOro); fus.position.y = h / 2; g.add(fus);
    const cap = new T.Mesh(new T.CylinderGeometry(0.0055, 0.006, 0.012, 24), colore); cap.position.y = h - 0.004; g.add(cap);
    return g;
  }
  let hModV = 0;
  // sigle dei pannelli (le stesse della lista di taglio) appoggiate sulla faccia esterna di ogni pannello
  const NOME_PAN = { fondo: ['cf', 0], cielo: ['cf', 1], fiancoSx: ['fi', 0], fiancoDx: ['fi', 1], frontale: ['fr', 0], frontale2: ['fr2', 0], retro: ['re', 0],
    mensola: ['ms', 0], mensolaAlta: ['ma', 0], lab1: ['pl', 0], lab2: ['pl', 1], lab3: ['pl', 2], mensolaV: ['mv', 0], rinforzo: ['rf', 0], cm: ['cm', 0], cm2: ['cm2', 0], cm3: ['cm3', 0], divisorio: ['dv', 0] };
  function sigle3D(p) {
    const per = id => p.pannelli.find(x => x.id === id);
    const gruppo = ids => ids.map(per).filter(Boolean).map(x => x.qta > 1 ? x.pezzi.join(' ') : x.sigla).join(' ');
    parti.forEach(o => {
      const n = o.userData.nome || ''; let t = null;
      const mm = n.match(/^mod(\w+):(\w+)$/);
      if (mm) {
        const k = mm[1], q = mm[2], tab = { fondo: ['cf', 0], cielo: ['cf', 1], fiancoSx: ['fi', 0], fiancoDx: ['fi', 1], retro: ['re', 0], frontale: ['fr', 0] };
        if (tab[q]) { const x = per('m' + k + tab[q][0]); if (x) t = x.pezzi[tab[q][1]] || x.sigla; }
        else if (q === 'camera') t = gruppo(['m' + k + 'cr', 'm' + k + 'cfi', 'm' + k + 'ccf']);
      } else if (NOME_PAN[n]) { const x = per(NOME_PAN[n][0]); if (x) t = x.pezzi[NOME_PAN[n][1]] || x.sigla; }
      else if (/^tunnel/.test(n)) t = gruppo(['ur', 'uf', 'uc']);
      else if (n === 'cameraMid') t = gruppo(['mr', 'mf', 'mc']);
      else if (n === 'cameraTw') t = gruppo(['tr', 'tf', 'tc']);
      if (!t) return;
      o.updateMatrixWorld(true);
      const bb = new T.Box3().setFromObject(o), c = bb.getCenter(new T.Vector3()), sz = bb.getSize(new T.Vector3());
      const d = o.userData.dir.clone(); if (d.lengthSq() < 1e-6) d.set(0, 0, 1); d.normalize();
      // sulla faccia esterna, poco fuori dal legno
      const fuori = c.clone().add(new T.Vector3(d.x * (sz.x / 2 + 0.004), d.y * (sz.y / 2 + 0.004), d.z * (sz.z / 2 + 0.004)));
      // la sigla sta in un gruppo a parte (non tra le parti) e segue il pannello quando si apre l'esploso
      const sp = scritta(t, 0.045), off = grp.worldToLocal(fuori).sub(o.position); sp.userData = { sigla: true };
      sp.position.copy(o.position).add(off); sp.visible = S.vis.sigle !== false && o.visible; grp.add(sp); sigleSp.push({ sp, o, off });
    });
  }
  let geoA = null, ariaPronta = false;
  function costruisci(p) {
    ariaPronta = false;
    if (grp) { scene.remove(grp); grp.traverse(o => { o.geometry && o.geometry.dispose(); }); }
    grp = new T.Group(); parti = []; sigleSp = []; nLastra = 0; scene.add(grp);
    const m = v => v / 1000, { W: We, H: He, D: De } = p.ext, t = p.t, tb = p.tb, I = p.int, refl = !!p.port;
    const nic = p.nic || 0, WW = p.fori.woofers || [p.fori.woofer], zF = De / 2 - nic; // faccia del frontale (arretrata nel push-pull)
    const yInt0 = -He / 2 + t; // fondo interno
    const zB = -De / 2 + t; // faccia interna del retro
    // fondo e cielo: a × b = We × De, piano orizzontale
    const fondo = lastra(We, De, t, null, matFin); fondo.rotation.x = -Math.PI / 2; parte(fondo, [0, m(-He / 2 + t / 2), 0], [0, -1, 0], 1, 'fondo');
    const cielo = lastra(We, De, t, null, matFin); cielo.rotation.x = -Math.PI / 2; parte(cielo, [0, m(He / 2 - t / 2), 0], [0, 1, 0], 1, 'cielo');
    [-1, 1].forEach(s => { const f = lastra(De, I.H, t, WW[0].lato ? c => WW.filter(w => w.lato === s).forEach(w => c(w.z, w.y + p.yBaffle0, w.d)) : null, matFin); f.rotation.y = Math.PI / 2; parte(f, [m(s * (We / 2 - t / 2)), 0, 0], [s, 0, 0], 1, s > 0 ? 'fiancoDx' : 'fiancoSx'); });
    const panRe = p.pannelli.find(x => x.id === 're');
    const rY = p.retroY || 0, hRe = p.tl || p.dp ? panRe.b : I.H, retro = lastra(I.W, hRe, t, (c, r) => Calc.disegnaFori(p, panRe, c, r), matFin); retro.rotation.y = Math.PI; parte(retro, [0, m(yInt0 + rY + hRe / 2), m(-De / 2 + t / 2)], [0, 0, -1], 1, 'retro');
    // attacchi posteriori: rosso (+) a destra guardando il retro, cioè verso x negativo
    const yT = yInt0 + rY + (p.term ? p.term.y : Math.min(panRe.b * 0.25, 160)), at = p.term ? p.term.at : p.inp.attacchi || 'vaschetta';
    const att = new T.Group();
    if (at === 'speakon') {
      const fl = new T.Mesh(new T.BoxGeometry(0.031, 0.031, 0.004), matNeroM); fl.position.z = -0.002; att.add(fl);
      const corpo = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.012, 24), matNeroM); corpo.rotation.x = Math.PI / 2; corpo.position.z = -0.006; att.add(corpo);
      const ghiera = new T.Mesh(new T.TorusGeometry(0.0105, 0.0015, 8, 24), new T.MeshStandardMaterial({ color: 0x2a6fdb })); ghiera.position.z = -0.012; att.add(ghiera);
    } else {
      if (at === 'vaschetta') { const s = m(p.inp.terminale + 24); const v = new T.Mesh(new T.BoxGeometry(s, s, 0.004), matNeroM); v.position.z = -0.002; att.add(v);
        const inc = new T.Mesh(new T.BoxGeometry(s * 0.7, s * 0.7, m(t) - 0.001), matNeroM); inc.position.z = m(t) / 2; att.add(inc); }
      [[-0.0095, matRosso], [0.0095, matNeroM]].forEach(([x, mc]) => { const mo = morsetto(mc, 0.026); mo.rotation.x = -Math.PI / 2; mo.position.set(x, 0, at === 'vaschetta' ? -0.004 : 0); att.add(mo); });
    }
    parte(att, [0, m(yT), m(-De / 2)], [0, 0, -1], 1.25, 'attacchi', 'xo');
    const yB = yInt0 + p.yBaffle0 + p.hBaffle / 2;
    const panFr = p.pannelli.find(x => x.id === 'fr');
    const fr = lastra(I.W, p.hBaffle, t, (c, r) => Calc.disegnaFori(p, panFr, c, r), matFr); parte(fr, [0, m(yB), m(zF - t / 2)], [0, 0, 1], 1.6, 'frontale');
    if (p.inp.doppio) { const fr2 = lastra(I.W, p.hBaffle, t, (c, r) => Calc.disegnaFori(p, Object.assign({}, panFr, { id: 'fr2' }), c, r), matMdf2); parte(fr2, [0, m(yB), m(zF - 1.5 * t)], [0, 0, 1], 1.15, 'frontale2'); }
    // ostacoli dentro la cassa (mm): l'imbottitura e il crossover li evitano
    const ostacoli = [];
    const ost = (x0, x1, y0, y1, z0, z1) => ostacoli.push({ x0, x1, y0, y1, z0, z1 });
    const lO = refl ? p.port.lOriz || p.port.l : 0, pg = refl && p.port.piega;
    if (refl && p.port.tipo === 'slot') {
      const ms = lastra(I.W, lO, t); ms.rotation.x = -Math.PI / 2;
      parte(ms, [0, m(yInt0 + p.slotH + t / 2), m(zF - lO / 2)], [0, -0.25, 0.5], 1, 'mensola');
      if (pg) {
        const mv = lastra(I.W, pg.lv, t);
        parte(mv, [0, m(yInt0 + p.slotH + t + pg.lv / 2), m(zB + p.slotH + t / 2)], [0, 0.3, -0.5], 1, 'mensolaV');
        ost(-I.W / 2, I.W / 2, yInt0, yInt0 + p.slotH + t + pg.lv + p.slotH, zB, zB + p.slotH + t);
      }
    }
    if (refl && p.port.tipo === 'tubo') p.fori.tubi.forEach(tu => {
      const x = tu.x - I.W / 2, y = yInt0 + p.yBaffle0 + tu.y, g = new T.Group();
      const c = new T.Mesh(new T.CylinderGeometry(m(tu.d / 2), m(tu.d / 2), m(lO), 40, 1, true), matTubo); c.rotation.x = Math.PI / 2; c.position.z = -m(lO / 2); g.add(c);
      ost(x - tu.d / 2, x + tu.d / 2, y - tu.d / 2, y + tu.d / 2, zF - lO - (pg ? tu.d / 2 : 0), zF);
      if (pg) {
        const gom = new T.Mesh(new T.SphereGeometry(m(tu.d / 2), 32, 16), matTubo); gom.position.z = -m(lO); g.add(gom);
        const v = new T.Mesh(new T.CylinderGeometry(m(tu.d / 2), m(tu.d / 2), m(pg.lv), 40, 1, true), matTubo); v.position.set(0, m(pg.lv / 2), -m(lO)); g.add(v);
        ost(x - tu.d / 2, x + tu.d / 2, y - tu.d / 2, y + pg.lv + tu.d, zF - lO - tu.d / 2, zF - lO + tu.d / 2);
      }
      parte(g, [m(x), m(y), m(zF)], [0, 0, 1], 2.2, 'tubo', 'spk');
    });
    if (p.tl) for (let i = 1; i < p.tl.n; i++) { // divisori del labirinto
      const s = p.tl.s, h = I.H - s, z = zF - tb - i * s - (i - 1) * t - t / 2, yc = i % 2 ? yInt0 + s + h / 2 : yInt0 + h / 2;
      parte(lastra(I.W, h, t, null, matMdf2), [0, m(yc), m(z)], [0, i % 2 ? 0.5 : -0.5, -0.35 * i], 0.9, 'lab' + i); ost(-I.W / 2, I.W / 2, yc - h / 2, yc + h / 2, z - t / 2, z + t / 2);
    }
    if (p.dr) { // divisorio orizzontale, mensola alta, ingombri degli altoparlanti
      const panDv = p.pannelli.find(x => x.id === 'dv'), yd = yInt0 + p.dr.yD, zc = (zB + zF - tb) / 2, dv = lastra(I.W, I.D, t, (c, r) => Calc.disegnaFori(p, panDv, c, r), matMdf2);
      dv.rotation.x = Math.PI / 2; parte(dv, [0, m(yd + t / 2), m(zc)], [0, 0.35, 0], 1, 'divisorio'); ost(-I.W / 2, I.W / 2, yd, yd + t, zB, zF - tb);
      const q = p.port2; if (q.mens) { const ma = lastra(I.W, q.l, t); ma.rotation.x = -Math.PI / 2; parte(ma, [0, m(yInt0 + I.H - q.alto - t / 2), m(zF - q.l / 2)], [0, 0.6, 0.5], 1, 'mensolaAlta'); ost(-I.W / 2, I.W / 2, yInt0 + I.H - q.alto - t, yInt0 + I.H, zF - q.l, zF); }
      else ost(-I.W / 2, I.W / 2, yInt0 + I.H - q.alto, yInt0 + I.H, zF - tb, zF);
      WW.forEach(w => { const x = w.x - I.W / 2, z = zF - w.z, k = p.d.cut / 2, g = p.tun ? p.tun.Do : 0, h = p.tun ? p.tun.Wo / 2 : 0; if (g) ost(x - h, x + h, yd - g, yd, z - h, z + h); if (w.inv) ost(x - k, x + k, yd + t, yd + t + p.d.prof + 4, z - k, z + k); else ost(x - k, x + k, yd - g - (p.d.prof - (g ? 0 : t)), yd - g, z - k, z + k); });
    }
    if (p.brace) {
      const panRf = p.pannelli.find(x => x.id === 'rf');
      const rf = lastra(I.W, p.brace.h, t, (c, r) => Calc.disegnaFori(p, panRf, c, r), matMdf2);
      parte(rf, [0, m(yB), m(zF - tb - p.brace.z - t / 2)], [0, 0, 1], 0.75, 'rinforzo');
      ost(-I.W / 2, I.W / 2, yInt0, yInt0 + I.H, zF - tb - p.brace.z - t, zF - tb - p.brace.z);
    }
    // camera morta: divisori sigillati
    const cm = p.camera || {}, xr = cm.retro || 0, yc = cm.cielo || 0, xs = cm.fianco || 0;
    const zA = zB + (xr ? xr + t : 0); // prima faccia utile dietro
    if (xr) { const d1 = lastra(I.W, I.H - yc, t, null, matMdf2); parte(d1, [0, m(yInt0 + (I.H - yc) / 2), m(zB + xr + t / 2)], [0, 0, -1], 0.6, 'cm'); }
    const Dutil = zF - tb - zA;
    if (yc) { const d2 = lastra(I.W, Dutil, t, null, matMdf2); d2.rotation.x = -Math.PI / 2; parte(d2, [0, m(yInt0 + I.H - yc - t / 2), m(zA + Dutil / 2)], [0, 1, 0], 0.6, 'cm2'); }
    if (xs) { const ys0 = refl && p.port.tipo === 'slot' ? p.slotH + t : 0, h3 = I.H - yc - (yc ? t : 0) - ys0; const d3 = lastra(Dutil, h3, t, null, matMdf2); d3.rotation.y = Math.PI / 2; parte(d3, [m(-I.W / 2 + xs + t / 2), m(yInt0 + ys0 + h3 / 2), m(zA + Dutil / 2)], [-1, 0, 0], 0.6, 'cm3'); }
    (p.fori.pr || []).forEach(q => { const x = q.x - I.W / 2, y = yInt0 + p.yBaffle0 + q.y; ost(x - q.d / 2, x + q.d / 2, y - q.d / 2, y + q.d / 2, zF - tb - q.prof, zF - tb); });
    if (p.bp) {
      const panDv = p.pannelli.find(x => x.id === 'dv'), zd = zF - tb - p.bp.dr - t;
      const dv = lastra(I.W, p.hBaffle, t, (c, r) => Calc.disegnaFori(p, panDv, c, r), matMdf2);
      parte(dv, [0, m(yB), m(zd + t / 2)], [0, 0.6, 0], 1, 'divisorio');
      ost(-I.W / 2, I.W / 2, yInt0 + p.yBaffle0, yInt0 + I.H, zd, zd + t);
      WW.forEach(w => { const x = w.x - I.W / 2, y = yInt0 + p.yBaffle0 + w.y, q = p.d.cut / 2; if (w.inv) ost(x - q, x + q, y - q, y + q, zd - p.d.prof, zd); else ost(x - q, x + q, y - q, y + q, zd, p.tun ? zd + t + p.tun.Do + p.d.prof : zF - tb); });
    }
    [[p.fori.mid, p.camMid], [p.fori.tweeter, p.camTw]].forEach(([mi, c]) => { if (!mi || !c) return; const x = mi.x - I.W / 2, y = yInt0 + p.yBaffle0 + mi.y;
      ost(x - c.Wo / 2, x + c.Wo / 2, y - c.Ho / 2, y + c.Ho / 2, zF - tb - c.Do, zF - tb); });
    if (!p.bp && !p.dr) WW.forEach(w => { const x = w.x - I.W / 2, y = yInt0 + p.yBaffle0 + w.y, q = p.d.cut / 2;
      if (w.lato) ost(...(w.lato > 0 ? [We / 2 - p.d.prof, I.W / 2] : [-I.W / 2, -We / 2 + p.d.prof]), y - q, y + q, zF - w.z - q, zF - w.z + q);
      if (p.tun) { const h = p.tun.Wo / 2; ost(x - h, x + h, y - h, y + h, zF - tb - p.tun.Do, zF - tb); ost(x - q, x + q, y - q, y + q, zF - tb - p.tun.Do - p.d.prof, zF - tb - p.tun.Do); } });
    // il retro utile: davanti al pannello verticale del condotto piegato
    const zR = zA + (pg && p.port.tipo === 'slot' ? p.slotH + t : 0);
    // imbottitura con il colore del materiale, sulle pareti utili
    if (p.imb && !p.dp) {
      const sp = p.imb.sp;
      const yTop = yInt0 + I.H - (yc ? yc + t : 0), xL = -I.W / 2 + (xs ? xs + t : 0), xR = I.W / 2, Wu = xR - xL, Hu = yTop - yInt0;
      const zIn0 = zR, zIn1 = zF - tb, Du = zIn1 - zIn0, zC = (zIn0 + zIn1) / 2, chiusa = p.inp.tipo === 'chiusa';
      const strato0 = (w, h, dd, pos, dir, k) => dd > 5 && w > 5 && h > 5 ? parte(Reale.isolante(p.imb.mat, p.imb.colore, w, h, dd, dir), pos.map(m), dir, k || 0.75, 'imb', 'imb') : null;
      // uno strato lungo z si interrompe dove passa un ostacolo (rinforzo, camera del mid, tubi, condotto)
      const ostI = ostacoli.concat(p.bp || p.dr ? [] : [...WW.filter(w => !w.lato).map(w => [w, p.d.cut / 2, p.d.prof]), ...(p.fori.mid && !p.camMid ? [[p.fori.mid, p.fori.mid.d / 2, p.fori.mid.prof || 65]] : [])].map(([w, q, pr]) => { const x = w.x - I.W / 2, y = yInt0 + p.yBaffle0 + w.y; return { x0: x - q, x1: x + q, y0: y - q, y1: y + q, z0: zF - pr, z1: zF - tb }; })); // anche i cestelli
      // toglie da uno strato i punti occupati: prima lungo il lato più grande, così restano pezzi grandi come quelli che si tagliano davvero
      const strato = (w, h, dd, pos, dir, k) => {
        let L = [{ x0: pos[0] - w / 2, x1: pos[0] + w / 2, y0: pos[1] - h / 2, y1: pos[1] + h / 2, z0: pos[2] - dd / 2, z1: pos[2] + dd / 2 }];
        const lati = [['x', w], ['y', h], ['z', dd]].sort((a, b) => b[1] - a[1]).map(a => a[0]);
        ostI.forEach(o => { L = L.flatMap(b => { if (o.x1 <= b.x0 + 0.5 || o.x0 >= b.x1 - 0.5 || o.y1 <= b.y0 + 0.5 || o.y0 >= b.y1 - 0.5 || o.z1 <= b.z0 + 0.5 || o.z0 >= b.z1 - 0.5) return [b]; const out = [], q = Object.assign({}, b);
          lati.forEach(l => { const i = l + '0', j = l + '1'; if (o[i] - 1 > q[i]) out.push(Object.assign({}, q, { [j]: o[i] - 1 })); if (o[j] + 1 < q[j]) out.push(Object.assign({}, q, { [i]: o[j] + 1 })); q[i] = Math.max(q[i], o[i] - 1); q[j] = Math.min(q[j], o[j] + 1); }); return out; }); });
        L.forEach(b => { const a = b.x1 - b.x0, c = b.y1 - b.y0, d = b.z1 - b.z0; if (Math.min(a, c, d) >= 8 && [a, c, d].filter(v => v >= 25).length >= 2) strato0(a, c, d, [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2], dir, k); });
      };
      if (p.tl) { // solo i fianchi, tratto per tratto; l'ultimo resta libero verso la bocca
        const s = Math.min(sp, I.W / 8), z0 = zF - tb - (p.tl.n - 1) * (p.tl.s + t) + t; [-1, 1].forEach(k => strato(s, I.H - 4, zF - tb - z0, [k * (I.W / 2 - s / 2), 0, (z0 + zF - tb) / 2], [k, 0, 0]));
      } else if (p.dr) { // due camere: retro e fianchi di ognuna, cielo solo sotto il divisorio dove non c'è il cono
        const C2 = [[yInt0 + p.slotH + t, yInt0 + p.dr.yD, zIn0], [yInt0 + p.dr.yD + t, yInt0 + p.hBaffle + p.yBaffle0, zB]];
        C2.forEach(([ya, yb, za]) => { const h = yb - ya, s = Math.min(sp, h / 4, (zIn1 - za) / 6); if (h < 40) return; let sr = s; ostacoli.forEach(o => { if (o.y1 > ya + 1 && o.y0 < yb - 1 && o.z1 > za + 1) sr = Math.min(sr, o.z0 - za - 1); });
          strato0(I.W, h, sr, [0, (ya + yb) / 2, za + sr / 2], [0, 0, -1]); [-1, 1].forEach(k => strato(s, h, zIn1 - za - s - 2, [k * (I.W / 2 - s / 2), (ya + yb) / 2, (za + s + zIn1) / 2], [k, 0, 0])); });
      } else {
      const zR1 = p.brace ? zF - tb - p.brace.z : null, zR0 = p.brace ? zR1 - t : null;
      const lungoZ = (fn) => { const a = zIn0 + sp, b = zIn1; if (b - a > 10) fn(b - a, (a + b) / 2); };
      const xC = (xL + xR) / 2;
      const ySl = !chiusa && p.port && p.port.tipo === 'slot' ? p.slotH + t : 0;
      strato(Wu, Hu - ySl, sp, [xC, yInt0 + ySl + (Hu - ySl) / 2, zIn0 + sp / 2], [0, 0, -1], xr ? 0.35 : 0.75);
      lungoZ((L, z) => strato(Wu, sp, L, [xC, yTop - sp / 2, z], [0, 1, 0], yc ? 0.35 : 0.75));
      const y0 = chiusa ? sp : (p.port && p.port.tipo === 'slot' ? p.slotH + t : 0), hS = Hu - sp - y0;
      lungoZ((L, z) => {
        strato(sp, hS, L, [xL + sp / 2, yInt0 + y0 + hS / 2, z], [-1, 0, 0], xs ? 0.35 : 0.75);
        strato(sp, hS, L, [xR - sp / 2, yInt0 + y0 + hS / 2, z], [1, 0, 0]);
        if (chiusa) strato(Wu, sp, L, [xC, yInt0 + sp / 2, z], [0, -1, 0]);
      });
      if (chiusa && p.imb.grammi) {
        const lat = WW[0].lato ? 2 * (p.d.prof - t) + 20 - 2 * sp : 0; let zFine = zIn1 - (lat ? 10 : p.sg ? p.dietro + 5 : Math.min(Du * 0.5, p.d.prof));
        if (p.camMid) zFine = Math.min(zFine, zIn1 - p.camMid.Do - 5);
        if (p.camTw) zFine = Math.min(zFine, zIn1 - p.camTw.Do - 5);
        if (p.brace) zFine = Math.min(zFine, zR0 - 2);
        const dd = zFine - zIn0 - sp;
        if (dd > 10 && Wu - 2 * sp - 20 - lat > 20) { const nuv = Reale.ovatta(p.imb.mat, p.imb.colore, Wu - 2 * sp - 20 - Math.max(0, lat), Hu - 2 * sp - 20, dd);
          parte(nuv, [m(xC), m(yInt0 + Hu / 2), m(zIn0 + sp + dd / 2)], [0, 0, 0], 0, 'ovatta', 'imb'); }
      }
      }
    }
    geoA = { yd: p.dr ? yInt0 + p.dr.yD : null, ostacoli, zR, zF, zB, tb, yInt0, x0: -I.W / 2 + (xs ? xs + t : 0), x1: I.W / 2, y0: yInt0 + (refl && p.port.tipo === 'slot' ? p.slotH + t : 0), y1: yInt0 + I.H - (yc ? yc + t : 0), lO, pg, zd: p.bp ? zF - tb - p.bp.dr - t : null };
    const w = p.fori.woofer;
    const zDv = p.bp ? zF - tb - p.bp.dr - t : 0; // faccia posteriore del divisorio del passa banda
    // un altoparlante per foro; segno = verso del cono quando l'aria della cassa si comprime
    WW.forEach((w, i) => {
      const nome = 'driver' + (i || ''), y = m(yInt0 + p.yBaffle0 + w.y), x = m(w.x - I.W / 2), g = altoparlante(p.d.dout, p.d.cut, p.d.prof, p.d.nViti, p.d.cViti); let o;
      if (p.dr) {
        const yd = yInt0 + p.dr.yD, z = m(zF - w.z); g.rotation.x = (w.inv ? 1 : -1) * Math.PI / 2; o = parte(g, [x, m(yd + t + 4), z], [0, 0.8, 0], 1, nome, 'spk'); o.userData.segno = w.inv ? 1 : -1;
        if (p.tun) { const u = p.tun, q = new T.Group(), add = (o, x, y, z) => { o.position.set(m(x), m(y), m(z)); q.add(o); };
          add(lastra(u.W, u.H, t, c => c(u.W / 2, u.H / 2, p.d.cut), matMdf2), 0, 0, -(u.D + t / 2));
          [-1, 1].forEach(sg => { const f = lastra(u.D, u.H, t, null, matMdf2); f.rotation.y = Math.PI / 2; add(f, sg * (u.W / 2 + t / 2), 0, -u.D / 2); });
          [-1, 1].forEach(sg => { const f = lastra(u.W + 2 * t, u.D + t, t, null, matMdf2); f.rotation.x = -Math.PI / 2; add(f, 0, sg * (u.H / 2 + t / 2), -(u.D + t) / 2); });
          q.rotation.x = -Math.PI / 2; parte(q, [x, m(yd), z], [0, -0.3, 0], 1, 'tunnel' + i);
          const g2 = altoparlante(p.d.dout, p.d.cut, p.d.prof, p.d.nViti, p.d.cViti); g2.rotation.x = -Math.PI / 2; parte(g2, [x, m(yd - u.Do - 4), z], [0, -0.6, 0], 1, 'driverT' + i, 'spk').userData.segno = -1; }
        return;
      }
      if (w.lato) { g.rotation.y = w.lato * Math.PI / 2; o = parte(g, [w.lato * m(We / 2 + 4), y, m(zF - w.z)], [w.lato, 0, 0], 2.2, nome, 'spk'); o.userData.segno = -1; }
      else if (p.bp) { if (!w.inv) g.rotation.y = Math.PI; o = parte(g, [x, y, m(zDv - 4)], [0, 0.4, -1], 1.2, nome, 'spk'); o.userData.segno = w.inv ? -1 : 1; if (w.inv) { g.position.z = m(zDv - 4); } }
      else { if (w.inv) g.rotation.y = Math.PI; o = parte(g, [x, y, m(zF + 4)], [0, 0, 1], 2.6, nome, 'spk'); o.userData.segno = w.inv ? 1 : -1; }
      if (p.tun) { // coppia isobarica: tunnel chiuso e secondo altoparlante, rivolto come il primo
        const u = p.tun, k = p.bp ? 1 : -1, zi = p.bp ? zDv + t : zF - tb, q = new T.Group(), add = (o, x, y, z) => { o.position.set(m(x), m(y), m(z)); q.add(o); };
        add(lastra(u.W, u.H, t, c => c(u.W / 2, u.H / 2, p.d.cut), matMdf2), 0, 0, zi + k * (u.D + t / 2));
        [-1, 1].forEach(sg => { const f = lastra(u.D, u.H, t, null, matMdf2); f.rotation.y = Math.PI / 2; add(f, sg * (u.W / 2 + t / 2), 0, zi + k * u.D / 2); });
        [-1, 1].forEach(sg => { const f = lastra(u.W + 2 * t, u.D + t, t, null, matMdf2); f.rotation.x = -Math.PI / 2; add(f, 0, sg * (u.H / 2 + t / 2), zi + k * (u.D + t) / 2); });
        parte(q, [x, y, 0], [0, 0, k * 0.4], 1, 'tunnel' + i);
        const g2 = altoparlante(p.d.dout, p.d.cut, p.d.prof, p.d.nViti, p.d.cViti); if (p.bp) g2.rotation.y = Math.PI;
        parte(g2, [x, y, m(zi + k * (u.Do + 4))], [0, 0, k * 0.9], 1, 'driverT' + i, 'spk').userData.segno = p.bp ? 1 : -1;
      }
    });
    (p.fori.pr || []).forEach((q, i) => {
      const g = altoparlante(q.dout, q.d, q.prof);
      g.remove(g.children[g.children.length - 1]); // il radiatore passivo non ha magnete
      parte(g, [m(q.x - I.W / 2), m(yInt0 + p.yBaffle0 + q.y), m(zF + 4)], [0, 0, 1], 2.6, 'radiatore' + i, 'spk');
    });
    // camera chiusa dietro un altoparlante (mid o tweeter), con la sua imbottitura dentro
    function cameraChiusa(c, x0, y0, nome) {
      const g = new T.Group(), zi = zF - tb;
      const add = (o, x, y, z) => { o.position.set(m(x), m(y), m(z)); g.add(o); };
      add(lastra(c.W, c.H, t, null, matMdf2), 0, 0, zi - c.D - t / 2);
      [-1, 1].forEach(sg => { const f = lastra(c.D, c.H, t, null, matMdf2); f.rotation.y = Math.PI / 2; add(f, sg * (c.W / 2 + t / 2), 0, zi - c.D / 2); });
      [-1, 1].forEach(sg => { const f = lastra(c.W + 2 * t, c.D + t, t, null, matMdf2); f.rotation.x = -Math.PI / 2; add(f, 0, sg * (c.H / 2 + t / 2), zi - (c.D + t) / 2); });
      parte(g, [x0, y0, 0], [0, 0, -0.4], 1, nome);
      if (p.imb) { // riempimento soffice, dietro al magnete
        const dd = Math.min(c.D * 0.5, c.D - 25);
        if (dd > 8) { const nuv = Reale.ovatta(p.imb.mat, p.imb.colore, c.W - 6, c.H - 6, dd);
          parte(nuv, [x0, y0, m(zi - c.D + dd / 2 + 2)], [0, 0, -0.4], 1, 'ovatta', 'imb'); }
      }
    }
    if (p.fori.tweeter) {
      const tw = p.fori.tweeter, g = new T.Group();
      g.add(...tweeterG(tw.dout, tw.d).children);
      parte(g, [m(tw.x - I.W / 2), m(yInt0 + p.yBaffle0 + tw.y), m(zF + 3)], [0, 0, 1], 2.6, 'tweeter', 'spk');
      if (tw.cam) cameraChiusa(tw.cam, m(tw.x - I.W / 2), m(yInt0 + p.yBaffle0 + tw.y), 'cameraTw');
    }
    if (p.fori.mid) {
      const mi = p.fori.mid, c = mi.cam, x0 = m(mi.x - I.W / 2), y0 = m(yInt0 + p.yBaffle0 + mi.y);
      parte(altoparlante(mi.dout, mi.d, mi.prof), [x0, y0, m(zF + 4)], [0, 0, 1], 2.6, 'mid', 'spk');
      if (c) cameraChiusa(c, x0, y0, 'cameraMid');
    }
    // crossover passivo su basetta, dentro sul retro (o sul divisorio della camera morta)
    // gli stessi pezzi della vista "Solo crossover" (con le resistenze di Zobel, L-pad e baffle step)
    const compXo = DIST ? DIST.righe : p.xo ? [...(Array.isArray(p.xo.lp) ? p.xo.lp : []), ...(p.xo.mid || []), ...(p.xo.hp || []), ...(p.xo.lpPass || [])] : [];
    if (compXo.length) {
      const spB = p.imb ? p.imb.sp : 0, bw = Math.max(40, Math.min(180, I.W - 2 * spB - 30)), bh = Math.max(40, Math.min(110, I.H * 0.35)), g = new T.Group();
      g.add(new T.Mesh(new T.BoxGeometry(m(bw), m(bh), 0.005), matBase));
      const comp = compXo;
      comp.forEach((c, i) => {
        const x = -bw / 2 + (i + 0.5) * bw / comp.length;
        if (c.tipo === 'L') { const rr = m(Math.min(22, bw / comp.length / 2.4)), tor = new T.Mesh(new T.TorusGeometry(rr, 0.006, 10, 28), matRame); tor.position.set(m(x), 0, 0.009); if (i % 2) { tor.rotation.y = Math.PI / 2; tor.position.z = rr + 0.009; } g.add(tor); }
        else if (c.tipo === 'R') { const rb = new T.Mesh(new T.BoxGeometry(0.012, m(Math.min(48, bh * 0.6)), 0.012), new T.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.8 })); rb.position.set(m(x), 0, 0.009); g.add(rb); }
        else { const cy = new T.Mesh(new T.CylinderGeometry(0.008, 0.008, m(Math.min(45, bh * 0.6)), 16), matCond); cy.position.set(m(x), 0, 0.011); g.add(cy); }
      });
      const spI = p.imb ? p.imb.sp : 0;
      // si cerca un posto libero: prima sul retro (sopra gli attacchi), poi sdraiato sul fondo
      const occ = parti.filter(o => o.userData.nome !== 'ovatta').map(o => { o.updateMatrixWorld(true); return new T.Box3().setFromObject(o).expandByScalar(-0.001); });
      const libero = (pos, rx, ry) => { g.position.set(...pos.map(m)); g.rotation.set(rx || 0, ry || 0, 0); g.updateMatrixWorld(true); const bb = new T.Box3().setFromObject(g); return !occ.some(o => o.intersectsBox(bb)); };
      const ySl0 = !(p.inp.tipo === 'chiusa') && p.port && p.port.tipo === 'slot' ? p.slotH + t : 0;
      const yTopX = yInt0 + I.H - (yc ? yc + t : 0), xLx = -I.W / 2 + (xs ? xs + t : 0);
      const pref = Math.min(yT + 50 + bh / 2, yTopX - bh / 2 - 10), cand = [];
      const xsC = [0, (xLx + spI + bw / 2 + 5), (I.W / 2 - spI - bw / 2 - 5)].filter((x, i) => i === 0 || Math.abs(x) > 5);
      for (let y = yInt0 + ySl0 + spI + bh / 2 + 5; y <= yTopX - spI - bh / 2 - 5; y += 10) xsC.forEach(x => cand.push([[x, y, zR + spI + 4], 0, Math.abs(y - pref) + Math.abs(x)]));
      cand.sort((u, v) => u[2] - v[2]);
      const yFondo = yInt0 + (p.inp.tipo === 'chiusa' ? spI : ySl0) + 4;
      for (let z = zR + spI + bh / 2 + 5; z <= zF - tb - bh / 2 - 5; z += 10) xsC.forEach(x => cand.push([[x, yFondo, z], -Math.PI / 2, 0]));
      // poi in piedi su un fianco, davanti o dietro al rinforzo
      [[I.W / 2 - spI - 4, -Math.PI / 2], [xLx + spI + 4, Math.PI / 2]].forEach(([x, ry]) => {
        for (let z = zR + spI + bw / 2 + 5; z <= zF - tb - bw / 2 - 5; z += 10)
          for (let y = yInt0 + ySl0 + spI + bh / 2 + 5; y <= yTopX - spI - bh / 2 - 5; y += 20) cand.push([[x, y, z], 0, 0, ry]);
      });
      // se non c'è posto si prova con una basetta più compatta; altrimenti va fuori, sul retro
      let ok = null;
      for (const sc of [1, 0.75, 0.55]) { g.scale.setScalar(sc); ok = cand.find(c => libero(c[0], c[1], c[3])); if (ok) break; }
      if (ok) {
        const [posX, rotX, , rotY] = ok;
        g.rotation.set(rotX, rotY || 0, 0);
        parte(g, posX.map(m), rotX ? [0, 1, 0] : rotY ? [-Math.sign(rotY), 0, 0] : [0, 0, -1], xr ? 0.25 : 0.6, 'crossover', 'xo');
      } else {
        g.scale.setScalar(0.75); g.rotation.set(0, Math.PI, 0);
        const yE = yT + 40 + bh * 0.4 < He / 2 - 10 ? yT + 40 + bh * 0.4 : Math.max(-He / 2 + bh * 0.4 + 10, yT - 40 - bh * 0.4);
        parte(g, [0, m(yE), m(-De / 2 - 3)], [0, 0, -1], 0.6, 'crossoverEsterno', 'xo');
        p.xoFuori = true;
      }
    }
    // ---- moduli impilabili sopra la cassa madre: mid, poi tweeter in cima ----
    let hMod = 0;
    if (p.moduli) {
      let y0 = He / 2;
      p.moduli.forEach((md, j) => {
        const Hm = md.H, yc = y0 + Hm / 2, Wi = md.Wi, Hi = md.Hi, nm = x => `mod${md.k}:${x}`;
        // con l'esploso il modulo si alza tutto insieme e i suoi pannelli si aprono un poco
        const su = (ox, oy, oz) => [ox * 0.5, 1.1 + j * 0.7 + oy * 0.5, oz * 0.5];
        const fo = lastra(We, De, t, null, matFin); fo.rotation.x = -Math.PI / 2; parte(fo, [0, m(y0 + t / 2), 0], su(0, -1, 0), 1, nm('fondo'));
        const ci = lastra(We, De, t, null, matFin); ci.rotation.x = -Math.PI / 2; parte(ci, [0, m(y0 + Hm - t / 2), 0], su(0, 1, 0), 1, nm('cielo'));
        [-1, 1].forEach(sg => { const f = lastra(De, Hi, t, null, matFin); f.rotation.y = Math.PI / 2; parte(f, [m(sg * (We / 2 - t / 2)), m(yc), 0], su(sg, 0, 0), 1, nm(sg > 0 ? 'fiancoDx' : 'fiancoSx')); });
        const re = lastra(Wi, Hi, t, null, matFin); re.rotation.y = Math.PI; parte(re, [0, m(yc), m(-De / 2 + t / 2)], su(0, 0, -1), 1, nm('retro'));
        const fr = lastra(Wi, Hi, t, c => c(md.foro.x, md.foro.y, md.foro.d), matFin); parte(fr, [0, m(yc), m(De / 2 - t / 2)], su(0, 0, 1), 1, nm('frontale'));
        const zi = De / 2 - t, c = md.cam;
        if (c) {
          const g = new T.Group(), add = (o, x, y, z) => { o.position.set(m(x), m(y), m(z)); g.add(o); };
          add(lastra(c.W, c.H, t, null, matMdf2), 0, 0, zi - c.D - t / 2);
          [-1, 1].forEach(sg => { const f = lastra(c.D, c.H, t, null, matMdf2); f.rotation.y = Math.PI / 2; add(f, sg * (c.W / 2 + t / 2), 0, zi - c.D / 2); });
          [-1, 1].forEach(sg => { const f = lastra(c.W + 2 * t, c.D + t, t, null, matMdf2); f.rotation.x = -Math.PI / 2; add(f, 0, sg * (c.H / 2 + t / 2), zi - (c.D + t) / 2); });
          parte(g, [0, m(yc), 0], su(0, 0, -0.4), 1, nm('camera'));
        }
        if (p.imb) { // ovatta soffice dietro al magnete
          const Wc = c ? c.W : Wi, Hc = c ? c.H : Hi, Dc = c ? c.D : md.Di, dd = Math.min(Dc * 0.5, Dc - md.foro.prof - 8);
          if (dd > 8) { const nuv = Reale.ovatta(p.imb.mat, p.imb.colore, Wc - 6, Hc - 6, dd);
            parte(nuv, [0, m(yc), m(zi - Dc + dd / 2 + 2)], su(0, 0, -0.4), 1, 'ovatta', 'imb'); }
        }
        if (md.k === 'mid') parte(altoparlante(md.foro.dout, md.foro.d, md.foro.prof), [0, m(yc), m(De / 2 + 4)], su(0, 0, 2), 1, nm('mid'), 'spk');
        else {
          const g = new T.Group();
      g.add(...tweeterG(md.foro.dout, md.foro.d).children);
          parte(g, [0, m(yc), m(De / 2 + 3)], su(0, 0, 2), 1, nm('tweeter'), 'spk');
        }
        // morsetti sul retro del modulo
        const at = new T.Group();
        [[-0.0095, matRosso], [0.0095, matNeroM]].forEach(([x, mc]) => { const mo = morsetto(mc, 0.022); mo.rotation.x = -Math.PI / 2; mo.position.set(x, 0, 0); at.add(mo); });
        parte(at, [0, m(yc), m(-De / 2)], su(0, 0, -1), 1, nm('attacchi'), 'spk');
        y0 += Hm;
      });
      hMod = y0 - He / 2;
    }
    hModV = m(hMod) / 2; baseY = -He / 2000;
    grp.traverse(o => { if (o.isMesh && !(o.material && o.material.transparent)) { o.castShadow = true; o.receiveShadow = true; } });
    sigle3D(p);
    const nd = Math.hypot(We, He + hMod, De) / 1000, cambia = Math.abs(nd / diag - 1) > 0.15;
    diag = nd;
    finitura();
    aggiorna();
    if (primo || cambia) { vistaIniziale(); primo = false; }
    render();
  }
  function aggiorna() {
    const e = +S.esploso, k = diag * 0.28 * e;
    parti.forEach(o => {
      const u = o.userData; o.position.copy(u.base).addScaledVector(u.dir, k * u.k);
      o.visible = S.vis[u.cat] !== false && !(ariaCassa() && u.cat === 'imb');
      if (u.cat === 'spk') o.children.forEach(c => { if (c.userData.z0 != null) c.position.z = c.userData.z0 + e * c.userData.ez; });
    });
    sigleSp.forEach(({ sp, o, off }) => { sp.position.copy(o.position).add(off); sp.visible = S.vis.sigle !== false && o.visible && e > 0.02; });
  }
  // suolo che raccoglie solo l'ombra
  const suolo = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ opacity: 0.5, color: 0x01080b })); suolo.rotation.x = -Math.PI / 2; suolo.receiveShadow = true; scene.add(suolo);
  const contatto = Reale.contatto(0x04161c, 0.7); scene.add(contatto);
  let baseY = 0;
  function sistemaSuolo() {
    const c = !!grp && grp.visible && !!P, e = +S.esploso; suolo.visible = c; if (!c) { contatto.visible = false; return; }
    const giu = Math.max(0, ...parti.map(o => -o.userData.dir.y * o.userData.k)) * diag * 0.28 * e;
    suolo.scale.set(diag * 9, diag * 9, 1); suolo.position.y = baseY - giu - 0.002; contatto.visible = c && e < 0.02 && S.vis.mdf !== false; contatto.position.set(0, baseY - 0.0012, 0); contatto.userData.misura(P.ext.W / 1000, P.ext.D / 1000, diag * 0.09); 
    const q = diag * 1.5, s = sun.shadow.camera; sun.position.set(-diag * 1.1, diag * 2.6 + hModV, diag * 2.1); sun.target.position.set(0, hModV, 0); Object.assign(s, { left: -q, right: q, top: q, bottom: -q, near: diag * 0.3, far: diag * 7 }); s.updateProjectionMatrix();
  }
  // tasto Smonta: apre e richiude con un movimento
  let animE = 0;
  function smonta() {
    const el = $('esploso'), da = +el.value, a = da > 0.02 ? 0 : 0.6, t0 = performance.now(), dura = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 900; cancelAnimationFrame(animE);
    const passo = t => { const x = dura ? Math.min(1, (t - t0) / dura) : 1, k = x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; el.value = da + (a - da) * k; el.dispatchEvent(new Event('input', { bubbles: true })); if (x < 1) animE = requestAnimationFrame(passo); }; animE = requestAnimationFrame(passo);
  }
  $('smonta').addEventListener('click', () => { if (ariaAttiva()) ariaTocca(false); smonta(); });
  function vistaIniziale() {
    if (S.vista3 === 'ar') { vistaAR(); return; }
    if (S.vista3 === 'amp') { const dA = diagAmp || 0.4; cam.position.set(dA * 0.9, dA * 0.6, dA * 1.5); ctl.target.set(0, 0, 0); ctl.update(); return; }
    if (S.vista3 === 'xo') { const dX = diagXo || 0.3; cam.position.set(dX * 0.1, dX * 1.25, dX * 1.0); ctl.target.set(0, dX * 0.06 * (+S.esplXo || 0), 0); ctl.update(); return; }
    { const str = Math.max(1, 1.02 / Math.min(1.1, cam.aspect || 1)); cam.position.set(diag * 1.18 * str, diag * 0.62 * str + hModV, diag * 1.72 * str); ctl.target.set(0, hModV - diag * 0.03, 0); } ctl.update(); }
  function dimensiona() { const w = box.clientWidth, h = box.clientHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); render(); }
  let raf = 0, tFot = 0, nFot = 0, sFot = 0; const PR = Math.min(2, devicePixelRatio || 1); let pr = PR;
  // se il telefono fatica mentre l'immagine si muove si abbassa un po' la risoluzione; da ferma torna piena
  function ritmo(t, mosso) { const d = t - tFot; tFot = t; if (!mosso) { nFot = sFot = 0; if (pr < PR) { pr = PR; ren.setPixelRatio(pr); return true; } return false; } if (d > 4 && d < 400) { sFot += d; if (++nFot >= 16) { if (sFot / nFot > 42 && pr > 1) { pr = Math.max(1, pr - 0.35); ren.setPixelRatio(pr); } nFot = sFot = 0; } } return false; }
  function render() { ombreDaRifare = true; disegna(); }
  let ombreDaRifare = true;
  let avvio = 0; // prima compare la pagina, poi si prepara la grafica
  function disegna() { if (avvio < 2) { if (!avvio) { avvio = 1; requestAnimationFrame(() => setTimeout(() => { scene.environment = Reale.ambiente(ren, 'studio'); avvio = 2; render(); }, 30)); } return; } cancelAnimationFrame(raf); raf = requestAnimationFrame(t => { const anim = ariaAttiva() && !xr; if (anim) { try { ariaPasso(t); } catch (e) { console.error(e); ariaOn = ondeOn = false; } } ren.shadowMap.autoUpdate = !anim; if (anim && ombreDaRifare) ren.shadowMap.needsUpdate = true; ombreDaRifare = false; sistemaSuolo(); $('smonta').setAttribute('aria-pressed', +$('esploso').value > 0.02); if (S.vista3 === 'ar') { try { arFotogramma(); } catch (e) { console.error(e); } } else if (!pan.hidden || !quote[0].hidden) { pan.hidden = true; $('sottoV').hidden = true; arMsg(''); azioni(null); az.hidden = true; azK = ''; panK = ''; quote.forEach(b => { b.hidden = true; }); } { const ar = S.vista3 === 'ar', l = ar ? sole : sun; cam.updateMatrixWorld(); Reale.sole.value.copy(l.position).sub(l.target.position).transformDirection(cam.matrixWorldInverse); ren.render(ar ? scAR : scene, cam); } const m = ctl.update(); if (ritmo(t, m || anim)) disegna(); if (m || anim) disegna(); }); }
  ctl.addEventListener('change', disegna);
  const ro3 = new ResizeObserver(dimensiona); ro3.observe(box);
  $('esploso').addEventListener('input', e => { if (S.vista3 === 'ar') { arSetK(e.target.value); return; } if (S.vista3 === 'amp') { S.esplAmp = e.target.value; salva(); aggiornaAmp(); render(); return; } if (S.vista3 === 'xo') { S.esplXo = e.target.value; salva(); aggiornaXo(); render(); return; } S.esploso = e.target.value; salva(); aggiorna(); render(); });
  $('mosB').addEventListener('click', () => { const p = $('mosP'), a = p.hidden; p.hidden = !a; $('mosB').setAttribute('aria-expanded', String(a)); });
  $('flags').addEventListener('change', e => { const k = e.target.dataset.vis; if (!k) return; S.vis = Object.assign({}, S.vis, { [k]: e.target.checked }); salva(); aggiorna(); arMostra(); });
  $('vistaModo').addEventListener('click', e => { const v = e.target.dataset.v; if (!v) return; S.vista = v; salva(); if (grp) aggiorna();
    document.querySelectorAll('#vistaModo button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
    if (v === 'sezione' && +S.esploso > 0.15) { S.esploso = 0; $('esploso').value = 0; aggiorna(); }
    applicaVista(); modo(); render(); });
  $('vista').addEventListener('click', () => { vistaIniziale(); render(); });
  // ---- Vista "Solo crossover": la scheda con i pezzi reali, le sigle e il suo esploso ----
  const mm = v => v / 1000;
  const grpXo = new T.Group(); scene.add(grpXo); grpXo.visible = false;
  const matLegnoXo = new T.MeshStandardMaterial({ color: 0xa47c4c, roughness: 0.9 });
  const matFilm = new T.MeshStandardMaterial({ color: 0xe9c43a, roughness: 0.45 });
  const matElet = new T.MeshStandardMaterial({ color: 0x1f2a44, roughness: 0.4 });
  const matCer = new T.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.8 });
  const matFlangia = new T.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.6 });
  const matFiloR = new T.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.5 });
  const matFiloN = new T.MeshStandardMaterial({ color: 0x202020, roughness: 0.5 });
  const matStagno = new T.MeshStandardMaterial({ color: 0xc9ccd1, roughness: 0.3, metalness: 0.8 });
  const matMors = new T.MeshStandardMaterial({ color: 0x2f7d4f, roughness: 0.6 });
  let partiXo = [], diagXo = 0.3, xoPrimo = true, xoVuoto = true;
  const testoTex = (t, col, bg) => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = 256; cv.height = 96;
    g.fillStyle = bg || 'rgba(20,18,15,0.88)'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 248, 88, 22) : g.rect(4, 4, 248, 88); g.fill();
    g.fillStyle = col || '#ffd27a'; g.font = 'bold 56px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 128, 52);
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 4; return tx;
  };
  const etichetta = (t, larg) => {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: testoTex(t), depthTest: false, transparent: true }));
    const w = larg || 0.03; sp.scale.set(w, w * 96 / 256, 1); sp.renderOrder = 10; return sp;
  };
  // misure indicative dei pezzi reali (mm)
  function misura(c, x) {
    if (c.tipo === 'L') { const od = Math.min(115, (26 + 15 * Math.sqrt(x.v)) * (x.awg && x.awg <= 15 ? 1.3 : 1)); return { od, h: od * 0.42 }; }
    if (c.tipo === 'C') { const el = /elettrolitico/.test(x.desc || ''); return el ? { d: Math.min(35, 12 + 1.4 * Math.sqrt(x.v)), l: Math.min(60, 26 + 1.6 * Math.sqrt(x.v)), el } : { d: Math.min(55, 9 + 4 * Math.sqrt(x.v)), l: Math.min(78, 30 + 2.6 * Math.sqrt(x.v)) }; }
    return { l: 48, d: 12 };
  }
  // un pezzo: gruppo con origine sul piano della basetta, ingombro (fx lungo x, fz lungo z)
  function pezzoXo(c, x, piedi) {
    const g = new T.Group(), M = misura(c, x); let fx, fz, alto;
    const reoforo = (x1, x2, y) => { const l = Math.abs(x2 - x1); const r = new T.Mesh(new T.CylinderGeometry(0.0006, 0.0006, mm(l), 6), matStagno); r.rotation.z = Math.PI / 2; r.position.set(mm((x1 + x2) / 2), mm(y), 0); g.add(r); };
    if (c.tipo === 'L') {
      const R = M.od / 2, h = M.h, ri = R * 0.42;
      const avv = new T.Mesh(new T.CylinderGeometry(mm(R), mm(R), mm(h * 0.86), 40, 1, true), matRame);
      const tappo = new T.Mesh(new T.RingGeometry(mm(ri), mm(R), 40), matRame); tappo.rotation.x = -Math.PI / 2; tappo.position.y = mm(h * 0.43);
      const nucleo = new T.Mesh(new T.CylinderGeometry(mm(ri), mm(ri), mm(h), 24), matFlangia);
      const fl1 = new T.Mesh(new T.CylinderGeometry(mm(R * 1.06), mm(R * 1.06), mm(h * 0.07), 40), matFlangia); fl1.position.y = mm(h * 0.465);
      const fl2 = fl1.clone(); fl2.position.y = -mm(h * 0.465);
      const c1 = new T.Group(); [avv, tappo, nucleo, fl1, fl2].forEach(o => c1.add(o));
      if (piedi) { c1.rotation.z = Math.PI / 2; c1.position.y = mm(R * 1.06); fx = h; fz = 2 * R * 1.06; alto = 2 * R * 1.06; }
      else { c1.position.y = mm(h / 2); fx = fz = 2 * R * 1.06; alto = h; }
      g.add(c1);
      reoforo(-fx / 2 - 6, fx / 2 + 6, 1);
    } else if (c.tipo === 'C') {
      const cil = new T.Mesh(new T.CylinderGeometry(mm(M.d / 2), mm(M.d / 2), mm(M.l), 28), M.el ? matElet : matFilm);
      cil.rotation.z = Math.PI / 2; cil.position.y = mm(M.d / 2); g.add(cil);
      if (M.el) { const fascia = new T.Mesh(new T.CylinderGeometry(mm(M.d / 2 + 0.2), mm(M.d / 2 + 0.2), mm(M.l * 0.12), 28), matCer); fascia.rotation.z = Math.PI / 2; fascia.position.set(mm(M.l * 0.3), mm(M.d / 2), 0); g.add(fascia); }
      fx = M.l; fz = M.d; alto = M.d; reoforo(-M.l / 2 - 8, M.l / 2 + 8, 1);
    } else {
      const b = new T.Mesh(new T.BoxGeometry(mm(M.l), mm(M.d), mm(M.d)), matCer); b.position.y = mm(M.d / 2 + 2); g.add(b);
      fx = M.l; fz = M.d; alto = M.d + 2; reoforo(-M.l / 2 - 8, M.l / 2 + 8, 1);
    }
    g.traverse(o => { if (o.isMesh) o.userData.ref = c.ref; });
    return { g, fx: fx + 16, fz, alto };
  }
  function filo(pts, mat) { // tratti dritti a filo della basetta
    for (let i = 1; i < pts.length; i++) {
      const [x1, z1] = pts[i - 1], [x2, z2] = pts[i], l = Math.hypot(x2 - x1, z2 - z1); if (l < 0.5) continue;
      const f = new T.Mesh(new T.CylinderGeometry(0.0013, 0.0013, mm(l), 8), mat);
      f.position.set(mm((x1 + x2) / 2), mm(4.3), mm((z1 + z2) / 2)); f.rotation.z = Math.PI / 2; f.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      grpXo.add(f);
    }
  }
  function morsXo(x, z, testo) {
    const g = new T.Group(), b = new T.Mesh(new T.BoxGeometry(mm(16), mm(14), mm(26)), matMors); b.position.y = mm(7); g.add(b);
    [-6, 6].forEach(dz => { const v = new T.Mesh(new T.CylinderGeometry(mm(3), mm(3), mm(2), 12), matStagno); v.position.set(0, mm(14.5), mm(dz)); g.add(v); });
    const e = etichetta(testo, Math.max(0.034, diagXo * 0.1)); e.position.set(0, mm(30), 0); g.add(e);
    g.position.set(mm(x), 0, mm(z)); grpXo.add(g);
    g.userData = { base: g.position.clone(), su: 0.25, etich: e };
    partiXo.push(g);
  }
  function crossoverXo(D) {
    while (grpXo.children.length) grpXo.remove(grpXo.children[0]);
    partiXo = []; selXo(null);
    xoVuoto = !D;
    if (!D) { modo(); return; }
    // ogni via è una riga: in alto la linea del + con i pezzi in serie, sotto i pezzi verso il −, in fondo la linea del −
    let zRiga = 0, larg = 0; const righe = [];
    D.rami.forEach(r => {
      const col = []; let piedi = false;
      r.el.forEach(c => {
        const sub = c.sub || [c], pz = [];
        sub.forEach(s => (s.sc ? s.sc.parti : [{ v: s.v, desc: '' }]).forEach((x, k, arr) => {
          const p = pezzoXo(s, x, s.tipo === 'L' && !c.serie ? !piedi : s.tipo === 'L' ? piedi : false);
          if (s.tipo === 'L') piedi = !piedi;
          p.ref = arr.length > 1 ? s.ref + String.fromCharCode(97 + k) : s.ref; p.c = s; pz.push(p);
        }));
        col.push({ c, pz, serie: c.tipo === 'P' ? true : c.tipo === 'Z' ? false : c.serie });
      });
      // larghezze delle colonne: i pezzi della stessa colonna si mettono uno dietro l'altro (asse z)
      let x = 40; const cols = col.map(k => {
        const w = Math.max(...k.pz.map(p => k.serie ? p.fx : p.fz)) + 14;
        const o = { k, x0: x, w }; x += w; return o; });
      const hS = Math.max(20, ...col.filter(k => k.serie).map(k => k.pz.reduce((a, p) => a + p.fz + 8, 0)));
      const hP = Math.max(0, ...col.filter(k => !k.serie).map(k => k.pz.reduce((a, p) => a + p.fx + 8, 0)));
      const hR = 14 + hS + (hP ? hP + 8 : 0) + 14;
      righe.push({ r, cols, z0: zRiga, hS, hP, hR, xEnd: x });
      larg = Math.max(larg, x + 46); zRiga += hR + 8;
    });
    const bw = Math.max(160, larg), bd = Math.max(110, zRiga + 4);
    D.bw = bw; D.bd = bd;
    // basetta con le scritte
    const cv = document.createElement('canvas'), sc = Math.min(4, 2048 / Math.max(bw, bd)); cv.width = Math.round(bw * sc); cv.height = Math.round(bd * sc);
    const gg = cv.getContext('2d'); gg.fillStyle = '#a98250'; gg.fillRect(0, 0, cv.width, cv.height);
    for (let i = 0; i < 60; i++) { gg.strokeStyle = 'rgba(80,52,25,0.18)'; gg.lineWidth = 1 + (i % 3); gg.beginPath(); const y = (i * 37 % 100) / 100 * cv.height; gg.moveTo(0, y); gg.bezierCurveTo(cv.width / 3, y + 6, cv.width * 2 / 3, y - 6, cv.width, y + 3); gg.stroke(); }
    gg.fillStyle = '#2a1708'; gg.font = `bold ${Math.round(9 * sc)}px system-ui, sans-serif`; gg.textBaseline = 'top';
    const base = new T.Mesh(new T.BoxGeometry(mm(bw), mm(6), mm(bd)), [matLegnoXo, matLegnoXo, null, matLegnoXo, matLegnoXo, matLegnoXo]);
    const x0 = -bw / 2, z0 = -bd / 2;
    righe.forEach(R => {
      const zBus = z0 + R.z0 + 14 + R.hS / 2, zMeno = z0 + R.z0 + R.hR - 7;
      gg.fillText(R.r.nome.toUpperCase(), 6 * sc, (R.z0 + 3) * sc);
      // linea del +: dai morsetti d'ingresso ai pezzi in serie fino all'uscita
      let xc = x0 + 30; const segP = [];
      R.cols.forEach(({ k, x0: cx, w }) => {
        const xm = x0 + cx + w / 2;
        if (k.serie) {
          let zz = zBus - (k.pz.reduce((a, p) => a + p.fz + 8, 0) - 8) / 2;
          k.pz.forEach((p, i) => {
            const zc = zz + p.fz / 2; zz += p.fz + 8;
            p.g.position.set(mm(xm), mm(3), mm(zc)); grpXo.add(p.g);
            p.g.userData = { base: p.g.position.clone(), su: 1 + (i % 2) * 0.35, ref: p.ref, c: p.c };
            partiXo.push(p.g);
            if (k.pz.length > 1) filo([[xm - p.fx / 2, zBus], [xm - p.fx / 2, zc]], matFiloR), filo([[xm + p.fx / 2, zBus], [xm + p.fx / 2, zc]], matFiloR);
            gg.fillText(p.ref, (xm - x0 - p.fx / 2 + 2) * sc, (zc - z0 + p.fz / 2 + 2) * sc);
          });
          segP.push([xc, xm - k.pz[0].fx / 2]); xc = xm + k.pz[0].fx / 2;
        } else {
          // verso il −: pezzi ruotati lungo z, uno sotto l'altro, tra la linea del + e quella del −
          let zz = zBus + R.hS / 2 + 6;
          k.pz.forEach((p, i) => {
            const zc = zz + p.fx / 2; zz += p.fx + 8;
            p.g.rotation.y = Math.PI / 2; p.g.position.set(mm(xm), mm(3), mm(zc)); grpXo.add(p.g);
            p.g.userData = { base: p.g.position.clone(), su: 1.2 + (i % 2) * 0.35, ref: p.ref, c: p.c };
            partiXo.push(p.g);
            gg.fillText(p.ref, (xm - x0 + p.fz / 2 + 3) * sc, (zc - z0 - 4) * sc);
          });
          filo([[xm, zBus], [xm, zBus + R.hS / 2 + 6]], matFiloR); filo([[xm, zz - 8], [xm, zMeno]], matFiloN);
        }
      });
      const xOut = x0 + R.xEnd + 14;
      segP.push([xc, xOut]); segP.forEach(([a, b]) => filo([[a, zBus], [b, zBus]], matFiloR));
      filo([[x0 + 30, zMeno], [xOut, zMeno]], matFiloN);
      filo([[x0 + 22, zBus], [x0 + 30, zBus]], matFiloR); filo([[x0 + 22, zMeno], [x0 + 30, zMeno]], matFiloN);
      morsXo(x0 + 14, (zBus + zMeno) / 2, 'IN');
      morsXo(xOut + 10, (zBus + zMeno) / 2, R.r.carico.toUpperCase().slice(0, 7));
    });
    if (righe.length > 1) { const zA = z0 + righe[0].z0 + 14 + righe[0].hS / 2, zB = z0 + righe[righe.length - 1].z0 + 14 + righe[righe.length - 1].hS / 2; filo([[x0 + 24, zA], [x0 + 24, zB]], matFiloR); }
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 4;
    base.material[2] = new T.MeshStandardMaterial({ map: tx, roughness: 0.85 });
    base.position.y = mm(0); grpXo.add(base);
    // tutto alzato di metà spessore: i pezzi poggiano sulla faccia superiore
    diagXo = Math.hypot(bw, bd) / 1000;
    partiXo.forEach(o => { if (o.userData.ref) { const e = etichetta(o.userData.ref, Math.max(0.03, diagXo * 0.085)); const bb = new T.Box3().setFromObject(o); e.position.set(0, bb.max.y - o.position.y + Math.max(0.012, diagXo * 0.04), 0); o.add(e); o.userData.etich = e; } });
    diagXo = Math.hypot(bw, bd) / 1000;
    aggiornaXo();
    if (xoPrimo && S.vista3 === 'xo') { vistaIniziale(); xoPrimo = false; }
    modo(); render();
  }
  function aggiornaXo() {
    const e = +S.esplXo || 0, k = diagXo * 0.3 * e;
    partiXo.forEach(o => { const u = o.userData; o.position.copy(u.base); o.position.y += k * (u.su || 1); });
  }
  let selRef = null;
  function selXo(ref) {
    selRef = ref;
    partiXo.forEach(o => { const e = o.userData.etich; if (e && o.userData.ref) { e.material.map = testoTex(o.userData.ref, ref && o.userData.ref.startsWith(ref) ? '#1a0d06' : '#ffd27a', ref && o.userData.ref.startsWith(ref) ? '#f0a35e' : null); e.material.needsUpdate = true; } });
    const box = $('xoSel'); if (!box) return;
    if (!ref || !DIST) { box.hidden = true; return; }
    const c = DIST.righe.find(r => r.ref === ref); if (!c) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<b class="sigla">${c.ref}</b> ${NOME_XO[c.tipo]} ${c.sc ? valXo(c.tipo, c.sc.v) : valXo(c.tipo, c.v)} · ${esc(c.ramo)} · ${codiciXo(c)}${c.sc ? ' · ' + eur2(c.sc.eur * DIST.iva) : ''}<br><span>${ruoloXo(c)}</span>`;
    document.querySelectorAll('[data-ref]').forEach(el => el.classList.toggle('xoAcc', el.dataset.ref === ref));
  }
  const ray = new T.Raycaster(), pt = new T.Vector2(); let giu = null;
  ren.domElement.addEventListener('pointerdown', e => { giu = [e.clientX, e.clientY]; });
  ren.domElement.addEventListener('pointerup', e => {
    if (S.vista3 !== 'xo' || !giu || Math.hypot(e.clientX - giu[0], e.clientY - giu[1]) > 6) return;
    const r = ren.domElement.getBoundingClientRect(); pt.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(pt, cam);
    const hit = ray.intersectObjects(grpXo.children, true).find(h => h.object.userData.ref || (h.object.parent && h.object.parent.userData && h.object.parent.userData.ref));
    let ref = null; if (hit) { let o = hit.object; while (o && !(o.userData && o.userData.ref)) o = o.parent; ref = o && o.userData.ref.replace(/[a-z]$/, ''); }
    selXo(ref && ref !== selRef ? ref : null); render();
  });
  function modo() {
    ariaVista();
    if (S.vista3 === 'ar') { $('xoVuoto').hidden = true; ren.clippingPlanes = []; try { if (arSporco) arCostruisci(); arInfo(); } catch (e) { console.error(e); arMsg('Errore nella stanza virtuale: ' + (e && e.message || e)); } render(); return; }
    const xo = S.vista3 === 'xo', am = S.vista3 === 'amp';
    if (grp) grp.visible = !xo && !am; grpXo.visible = xo; grpAmp.visible = am;
    $('xoVuoto').hidden = !xo || !xoVuoto;
    if (am && !grpAmp.children.length) { $('xoVuoto').hidden = false; $('xoVuoto').textContent = 'Nessun amplificatore scelto: guarda la lista qui sotto.'; } else $('xoVuoto').textContent = 'Questo progetto non ha un crossover passivo da costruire. Il riquadro qui sotto spiega perché e come aggiungerne uno.';
    ren.clippingPlanes = !xo && !am && S.vista === 'sezione' ? [taglio] : [];
    $('esploso').value = xo ? (S.esplXo || 0) : am ? (S.esplAmp || 0) : S.esploso;
    render();
  }
  // ---- Vista "Amplificatore": gli apparecchi scelti, con il coperchio che si alza con l'esploso ----
  const grpAmp = new T.Group(); scene.add(grpAmp); grpAmp.visible = false;
  const matAll = new T.MeshStandardMaterial({ color: 0x2b2d31, roughness: 0.45, metalness: 0.6 });
  const matAllC = new T.MeshStandardMaterial({ color: 0xb9bcc2, roughness: 0.35, metalness: 0.8 });
  const matPcb = new T.MeshStandardMaterial({ color: 0x1f6e3a, roughness: 0.6 });
  const matVetro = new T.MeshStandardMaterial({ color: 0xffd9a0, roughness: 0.1, transparent: true, opacity: 0.45, emissive: 0x803000, emissiveIntensity: 0.6 });
  const matLed = new T.MeshStandardMaterial({ color: 0x3fa9f5, emissive: 0x3fa9f5, emissiveIntensity: 1.2 });
  let coperchi = [], diagAmp = 0.4, ampPrimo = true;
  function scritta(t, h) {
    // targhetta larga quanto il testo (h = altezza in metri)
    const cv = document.createElement('canvas'), g = cv.getContext('2d'); g.font = 'bold 48px system-ui, sans-serif';
    const w = Math.ceil(g.measureText(t).width) + 48; cv.width = w; cv.height = 80;
    g.fillStyle = 'rgba(20,18,15,0.88)'; g.beginPath(); g.roundRect ? g.roundRect(2, 2, w - 4, 76, 18) : g.rect(2, 2, w - 4, 76); g.fill();
    g.fillStyle = '#ffd27a'; g.font = 'bold 48px system-ui, sans-serif'; g.textBaseline = 'middle'; g.fillText(t, 24, 42);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), depthTest: false, transparent: true }));
    sp.scale.set(h * w / 80, h, 1); sp.renderOrder = 10; return sp;
  }
  // un apparecchio: misure indicative per tipo
  function apparecchio(a, ruolo) {
    const g = new T.Group(), big = a.eur > 500 || /Hypex|SoundImpress|VMV|SHD|AMP-8/.test(a.m + a.n), valv = /valvol/.test(a.n);
    let W, H, D;
    if (a.tipo === 'auto') { W = a.ch === 1 ? 240 : 300; H = 55; D = 190; }
    else if (a.piastra) { W = 250; H = 250; D = 120; }
    else if (a.tipo === 'pre') { W = big ? 300 : 125; H = 45; D = 130; }
    else if (a.tipo === 'dsp') { W = 165; H = 40; D = 120; }
    else if (valv) { W = 320; H = 90; D = 260; }
    else if (big) { W = 330; H = 85; D = 300; }
    else { W = a.eur > 180 ? 200 : 150; H = 50; D = 160; }
    if (a.dim) [W, H, D] = a.dim; // misure reali dalla scheda del negozio o del produttore
    const mat = big || a.tipo === 'auto' ? matAll : matAllC;
    if (a.piastra) {
      // piastra da incassare nel retro della cassa: pannello con manopole e alette di raffreddamento dietro
      const pl = new T.Mesh(new T.BoxGeometry(mm(W), mm(H), mm(4)), matAll); pl.position.z = mm(2); g.add(pl);
      for (let i = 0; i < 9; i++) { const al = new T.Mesh(new T.BoxGeometry(mm(3), mm(H * 0.55), mm(D * 0.7)), matAllC); al.position.set(mm(-W * 0.35 + i * W * 0.088), mm(H * 0.15), -mm(D * 0.35)); g.add(al); }
      const box = new T.Mesh(new T.BoxGeometry(mm(W * 0.8), mm(H * 0.3), mm(D * 0.6)), matAll); box.position.set(0, -mm(H * 0.28), -mm(D * 0.3)); g.add(box);
      { const e = scritta(`${a.m} ${a.n}`.replace(/ \(.*\)/, ''), 0.02); e.position.set(0, mm(H / 2 + 25), mm(10)); g.add(e); }
      ['VOLUME', 'Hz', 'FASE'].forEach((t, i) => { const k = new T.Mesh(new T.CylinderGeometry(mm(11), mm(11), mm(12), 24), matAllC); k.rotation.x = Math.PI / 2; k.position.set(mm(-70 + i * 70), mm(70), mm(10)); g.add(k); const e = scritta(t, 0.014); e.position.set(mm(-70 + i * 70), mm(45), mm(16)); g.add(e); });
      const led = new T.Mesh(new T.SphereGeometry(mm(3), 12, 8), matLed); led.position.set(mm(90), mm(105), mm(6)); g.add(led);
      [-30, 30].forEach(x => { const r = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(10), 16), x < 0 ? matRosso : matNeroM); r.rotation.x = Math.PI / 2; r.position.set(mm(x), -mm(60), mm(8)); g.add(r); });
      const iec = new T.Mesh(new T.BoxGeometry(mm(30), mm(22), mm(8)), matNeroM); iec.position.set(mm(70), -mm(80), mm(6)); g.add(iec);
      return { g, W, H, D, cop: null };
    }
    // telaio, frontale e coperchio
    const base = new T.Mesh(new T.BoxGeometry(mm(W), mm(4), mm(D)), mat); base.position.y = mm(2); g.add(base);
    [-1, 1].forEach(s => { const f = new T.Mesh(new T.BoxGeometry(mm(3), mm(H), mm(D)), mat); f.position.set(s * mm(W / 2 - 1.5), mm(H / 2), 0); g.add(f); });
    const fr = new T.Mesh(new T.BoxGeometry(mm(W + 4), mm(H), mm(6)), mat); fr.position.set(0, mm(H / 2), mm(D / 2 + 3)); g.add(fr);
    const re = new T.Mesh(new T.BoxGeometry(mm(W), mm(H), mm(3)), mat); re.position.set(0, mm(H / 2), -mm(D / 2 - 1.5)); g.add(re);
    // interno: scheda, alimentazione, condensatori, dissipatore
    const pcb = new T.Mesh(new T.BoxGeometry(mm(W * 0.85), mm(1.6), mm(D * 0.75)), matPcb); pcb.position.set(0, mm(10), 0); g.add(pcb);
    if (big || valv) { const tor = new T.Mesh(new T.TorusGeometry(mm(Math.min(45, H * 0.4)), mm(Math.min(16, H * 0.15)), 14, 28), matRame); tor.rotation.x = Math.PI / 2; tor.position.set(-mm(W * 0.25), mm(14 + Math.min(16, H * 0.15)), -mm(D * 0.1)); g.add(tor); }
    for (let i = 0; i < 4; i++) { const c = new T.Mesh(new T.CylinderGeometry(mm(8), mm(8), mm(Math.min(30, H - 18)), 16), matElet); c.position.set(mm(W * (big ? 0.05 : -0.2) + i * 18), mm(11 + Math.min(30, H - 18) / 2), mm(D * 0.15)); g.add(c); }
    if (a.tipo !== 'pre' && a.tipo !== 'dsp') { const hs = new T.Mesh(new T.BoxGeometry(mm(W * 0.5), mm(Math.min(28, H - 16)), mm(8)), matAllC); hs.position.set(mm(W * 0.15), mm(11 + Math.min(28, H - 16) / 2), -mm(D * 0.25)); g.add(hs); }
    const cop = new T.Group();
    const top = new T.Mesh(new T.BoxGeometry(mm(W), mm(3), mm(D)), mat); cop.add(top);
    if (a.tipo === 'auto') for (let i = 0; i < 12; i++) { const al = new T.Mesh(new T.BoxGeometry(mm(W * 0.9), mm(10), mm(3)), mat); al.position.set(0, mm(6), mm(-D / 2 + 12 + i * (D - 24) / 11)); cop.add(al); }
    if (valv) [-1, 1].forEach(s => [0, 1].forEach(k => { const v = new T.Mesh(new T.CylinderGeometry(mm(11), mm(11), mm(48), 20), matVetro); v.position.set(s * mm(W * 0.2) + mm(k * 30), mm(26), mm(-20)); cop.add(v); }));
    cop.position.y = mm(H + 1.5); g.add(cop);
    // comandi e attacchi
    if (a.tipo !== 'auto') {
      const k = new T.Mesh(new T.CylinderGeometry(mm(Math.min(20, H * 0.33)), mm(Math.min(20, H * 0.33)), mm(14), 32), matAllC); k.rotation.x = Math.PI / 2; k.position.set(mm(W * 0.28), mm(H / 2), mm(D / 2 + 12)); g.add(k);
      const led = new T.Mesh(new T.SphereGeometry(mm(2.5), 12, 8), matLed); led.position.set(-mm(W * 0.38), mm(H / 2), mm(D / 2 + 6.5)); g.add(led);
      if (a.tipo !== 'pre' && a.tipo !== 'dsp') [-1, 1].forEach(s => [0, 1].forEach(k2 => { const b = new T.Mesh(new T.CylinderGeometry(mm(5), mm(5), mm(14), 14), k2 ? matNeroM : matRosso); b.rotation.x = Math.PI / 2; b.position.set(s * mm(W * 0.32) + mm(k2 * 16 * s), mm(H * 0.55), -mm(D / 2 + 6)); g.add(b); }));
      [-1, 1].forEach(s => { const r = new T.Mesh(new T.CylinderGeometry(mm(4), mm(4), mm(10), 14), matOro); r.rotation.x = Math.PI / 2; r.position.set(s * mm(14), mm(H * 0.5), -mm(D / 2 + 5)); g.add(r); });
    } else {
      [-1, 1].forEach(s => { for (let i = 0; i < (s < 0 ? 3 : a.ch * 2); i++) { const b = new T.Mesh(new T.BoxGeometry(mm(8), mm(10), mm(8)), i % 2 ? matNeroM : matRosso); b.position.set(s * mm(W / 2 + 4), mm(H * 0.5), mm(-D / 2 + 25 + i * 18)); g.add(b); } });
    }
    const e = scritta((ruolo ? ruolo + ' · ' : '') + `${a.m} ${a.n}`.replace(/ \(.*\)/, ''), 0.02); e.position.set(0, mm(H + 32), mm(D / 2 + 20)); g.add(e);
    return { g, W, H, D, cop };
  }
  function costruisciAmp(V) {
    while (grpAmp.children.length) grpAmp.remove(grpAmp.children[0]);
    coperchi = [];
    if (!V || !V.sel) { modo(); return; }
    const pila = [];
    if (V.dsp) pila.push([V.dsp.a, 'DSP']);
    if (V.pre) pila.push([V.pre.a, 'PRE']);
    pila.push([V.sel.a, V.vieAlte.length ? 'WOOFER' : V.pre ? 'FINALE' : '']);
    V.vieAlte.forEach(v => v.amp && pila.push([v.amp.a, v.via.toUpperCase()]));
    // uno sopra l'altro come su un mobile, la piastra del sub in piedi; in auto uno accanto all'altro
    let y = 0, maxW = 0, maxD = 0;
    pila.forEach(([a, r]) => {
      const o = apparecchio(a, r);
      if (a.piastra) { o.g.position.set(0, mm(o.H / 2), 0); y = o.H; }
      else { o.g.position.y = mm(y); y += o.H + 70; }
      grpAmp.add(o.g); maxW = Math.max(maxW, o.W); maxD = Math.max(maxD, o.D);
      if (o.cop) coperchi.push({ cop: o.cop, base: o.cop.position.y });
    });
    grpAmp.position.y = -mm(y) / 2;
    diagAmp = Math.hypot(maxW, y, maxD) / 1000;
    aggiornaAmp();
    if (ampPrimo && S.vista3 === 'amp') { vistaIniziale(); ampPrimo = false; }
    modo();
  }
  function aggiornaAmp() { const k = (+S.esplAmp || 0) * 0.09; coperchi.forEach(c => { c.cop.position.y = c.base + k; }); }
  // ---- Vista "AR": l'impianto a grandezza vera, nella stanza virtuale o (con la fotocamera) nella stanza vera ----
  const scAR = new T.Scene(); // lo sfondo è quello del palco
  const camAR = new T.PerspectiveCamera(40, 1, 0.02, 40);
  let arSporco = true, arOgg = [], arPos = {}, arDrag = null;
  // ---- Stanza virtuale: stile, misure, muri e arredi (disegnati in stanze.js) ----
  const MOB = { L: 1.8, P: 0.45, H: 0.62, x: 0, z: -0.055 }, STANZA = { x0: -2.6, x1: 2.6, z0: -0.29, z1: 2.6, H: 2.8 };
  let MOB_X0 = 0, MOB_X1 = 0, MOB_Z0 = 0, MOB_Z1 = 0, ARR = [], grpSt = null, grpFisso = null, mobG = null, stFatta = '', stM = null, arSel = '';
  Stanze.avvia(T, texFinitura);
  const cielo = new T.HemisphereLight(0xffffff, 0x7a746c, 0.62), sole = new T.DirectionalLight(0xffffff, 0.62), luce2 = new T.DirectionalLight(0xffe0c0, 0.1);
  sole.castShadow = true; sole.shadow.mapSize.set(2048, 2048); sole.shadow.bias = -0.0008; sole.shadow.normalBias = 0.01; sole.shadow.radius = 5; luce2.position.set(2, 1.5, 3); scAR.add(cielo, sole, sole.target, luce2);
  const ZF = -0.3, chiaveSt = () => S.arSt + JSON.stringify(S.arMis || {});
  // Arredi: S.arIt tiene solo quello che l'utente ha cambiato. { t, L, P, H, col, x, z, r } a terra, { w, u, y } sui muri (u = centro lungo la parete), via = tolto.
  const DI_SERIE = ['porta', 'finestra', 'divano', 'poltrona', 'pianta', 'quadro', 'tappeto'];
  const arIt = () => S.arIt || {};
  const idArredi = () => { const mie = Object.keys(arIt()).filter(id => !DI_SERIE.includes(id) && Stanze.TIPI[arIt()[id].t]); return ['porta', 'finestra', 'divano', 'poltrona', ...mie, 'pianta', 'quadro', 'tappeto']; };
  const tipoDi = id => (arIt()[id] && arIt()[id].t) || id;
  const inVista = id => { const o = arIt()[id] || {}; return o.via == null ? !(id === 'finestra' && !Stanze.dati(S.arSt).finestra) : !o.via; };
  function mmDi(id) { const t = tipoDi(id), T0 = Stanze.TIPI[t], o = arIt()[id] || {}, p = Stanze.predef(t, Stanze.dati(S.arSt), stM); return ['L', 'P', 'H'].map((k, i) => Math.max(T0.min[i], Math.min(T0.max[i], +o[k] || p[i]))); }
  function cambiaIt(id, c) { S.arIt = Object.assign({}, arIt(), { [id]: Object.assign({}, arIt()[id], c) }); }
  const nomeArr = id => { const t = tipoDi(id), n = t === 'quadro' && Stanze.dati(S.arSt).quadro === 'schermo' ? 'Schermo' : Stanze.TIPI[t].n, uguali = idArredi().filter(q => tipoDi(q) === t && inVista(q)); return uguali.length > 1 ? `${n} ${uguali.indexOf(id) + 1}` : n; };
  function stanza() {
    stFatta = chiaveSt();
    if (!scAR.environment) scAR.environment = Reale.ambiente(ren, 'stanza');
    const d = Stanze.dati(S.arSt), M = stM = Stanze.misure(S.arSt, S.arMis), lib = M.sL / 2 - M.mL / 2 - 0.02;
    Object.assign(MOB, { L: M.mL, P: M.mP, H: M.mH, x: Math.max(-lib, Math.min(lib, +(S.arMis || {}).mX || 0)), z: -0.28 + M.mP / 2 }); Object.assign(STANZA, { x0: -M.sL / 2 + 0.01, x1: M.sL / 2 - 0.01, z1: ZF - 0.01 + M.sP, H: M.sH });
    MOB.via = !!(S.arMis || {}).mVia; bordiMob();
    if (!grpSt) { grpSt = new T.Group(); scAR.add(grpSt); }
    if (grpFisso) { grpSt.remove(grpFisso); Stanze.butta(grpFisso); }
    grpFisso = new T.Group(); mobG = Stanze.mobile(d, M); mobG.position.set(MOB.x, 0, MOB.z); mobG.userData = { id: 'mobile', tipo: 'mobile', su: 'pavimento', base: [MOB.L, MOB.H, MOB.P], dim: V3n(MOB.L, MOB.H, MOB.P), r: 0 }; mobG.visible = !MOB.via;
    grpFisso.add(Stanze.guscio(d, M), mobG); grpSt.add(grpFisso);
    sole.color.set(d.luce[0]); luciStanza();
    const R = Math.max(2.6, M.sL / 2, M.sP / 2) + 0.4, zc = ZF + M.sP / 2; sole.target.position.set(0, 0, zc); sole.position.set(-0.45 * R, 1.3 * R, zc + 0.75 * R);
    Object.assign(sole.shadow.camera, { left: -R, right: R, top: R * 1.2, bottom: -R * 1.2, near: 0.1, far: R * 4 }); sole.shadow.camera.updateProjectionMatrix();
  }
  // "Luci della sera": luce principale bassa, una calda dietro il mobile e il lampadario acceso
  const lSera = new T.PointLight(0xffc56b, 0, 4.2, 1.6), lLamp = new T.PointLight(0xffd9a0, 0, 4.5, 1.8); scAR.add(lSera, lLamp);
  function luciStanza() {
    const d = Stanze.dati(S.arSt), s = !!S.arSera; sole.intensity = d.luce[1] * (s ? 0.06 : 1); cielo.intensity = d.luce[2] * (s ? 0.3 : 1); luce2.intensity = s ? 0.03 : 0.22;
    lSera.intensity = s ? 1.5 : 0; lSera.position.set(MOB.x, MOB.H + 0.12, -0.12); lLamp.intensity = s ? 0.8 : 0; lLamp.position.set(0, stM.sH - 0.8, Math.min(ZF + stM.sP / 2, 1.7));
  }
  function bordiMob() { MOB_X0 = MOB.x - MOB.L / 2; MOB_X1 = MOB.x + MOB.L / 2; MOB_Z0 = MOB.z - MOB.P / 2; MOB_Z1 = MOB.z + MOB.P / 2; }
  // ridisegna solo gli arredi cambiati
  function creaArredi() {
    const d = Stanze.dati(S.arSt), vecchi = ARR; ARR = [];
    idArredi().forEach(id => { if (!inVista(id)) return; const t = tipoDi(id), mm = mmDi(id), col = (arIt()[id] || {}).col, k = [S.arSt, t, mm, col].join();
      let o = vecchi.find(q => q.userData.id === id && q.userData.k === k); if (!o) { o = Stanze.arredo(id, t, d, mm, col); o.userData.k = k; grpSt.add(o); } ARR.push(o); });
    vecchi.forEach(o => { if (!ARR.includes(o)) { grpSt.remove(o); Stanze.butta(o); } });
  }
  // pareti: lunghezza, e dove sta un arredo appeso (u lungo la parete dal centro, da sinistra a destra guardando dalla poltrona o dal fondo verso di te)
  const GIRO = { fondo: 0, sx: 90, dx: 270, davanti: 180 }, lungP = w => w === 'fondo' || w === 'davanti' ? stM.sL : stM.sP;
  function puntoMuro(w, u, y, P) { const zc = ZF + stM.sP / 2, a = stM.sL / 2 - P / 2, b = stM.sP / 2 - P / 2; return w === 'fondo' ? V3n(u, y, zc - b) : w === 'davanti' ? V3n(u, y, zc + b) : V3n(w === 'sx' ? -a : a, y, zc + u); }
  function nelMuro(o, w, u, y) { const [L, H] = o.userData.base, m = lungP(w) / 2 - L / 2 - 0.02; o.userData.w = w; o.userData.u = m < 0 ? 0 : Math.max(-m, Math.min(m, u)); o.userData.y = Stanze.TIPI[o.userData.t].aterra ? 0 : Math.max(0, Math.min(stM.sH - H - 0.01, y)); return puntoMuro(w, o.userData.u, o.userData.y, o.userData.base[2]); }
  // Punto d'ascolto: davanti alla metà delle casse, vicino al triangolo con lati uguali, lontano dal muro dietro e dal centro della stanza (lì i bassi si annullano)
  function puntoAscolto() {
    const [L, P] = inVista('divano') ? mmDi('divano').map(v => v / 1000) : [2, 0.9], cs = arOgg.filter(o => o.userData.tipo === 'casse' && !o.userData.nonEntra).slice(0, 2);
    const s = cs.length > 1 ? Math.abs(cs[0].position.x - cs[1].position.x) : 0, x0 = cs.length > 1 ? (cs[0].position.x + cs[1].position.x) / 2 : MOB.x, zc = cs.length ? Math.max(...cs.map(o => o.position.z + o.userData.dim.z / 2)) : MOB_Z1;
    const fine = STANZA.z1 + 0.01, x = Math.max(STANZA.x0 + L / 2, Math.min(STANZA.x1 - L / 2, x0)), a = Math.min(fine - P / 2 - 0.05, Math.max(MOB.via ? zc : MOB_Z1, zc) + 0.8 + P / 2), b = fine - P / 2 - 0.05; let best = null;
    for (let z = a; z <= b + 0.001; z += 0.05) { const d = z - zc, ang = s ? 2 * Math.atan(s / 2 / d) * 57.3 : 0, muro = fine - z, q = Math.abs((z - ZF) / stM.sP - 0.5);
      const c = (s ? ((ang - 60) / (ang < 60 ? 30 : 20)) ** 2 : ((d - 2.4) / 1) ** 2) + Math.max(0, (1 - muro) / 0.5) ** 2 + Math.max(0, 0.07 - q) / 0.07 * 0.5 + Math.max(0, (2 - d) / 0.6) ** 2; if (!best || c < best.c) best = { c, z, d, ang, muro }; }
    return Object.assign({ x: L > STANZA.x1 - STANZA.x0 ? 0 : x, s, L, P }, best || { z: a, d: a - zc, ang: s ? 2 * Math.atan(s / 2 / (a - zc)) * 57.3 : 0, muro: fine - a });
  }
  // tasto "Disposizione ideale": rimette al posto migliore casse, amplificatore e arredi, con le misure che hai dato a mobile, arredi e stanza
  function disposizioneIdeale() {
    arPos = {}; S.arSu = {}; const q = {}; Object.entries(arIt()).forEach(([k, v]) => { q[k] = Object.assign({}, v); const t = tipoDi(k); if (['divano', 'poltrona', 'tappeto', 'pianta', 'quadro'].includes(k) || ['tavolino', 'lampada', 'credenza', 'libreria'].includes(t)) ['x', 'z', 'r', 'w', 'u', 'y'].forEach(c => delete q[k][c]); if (t === 'tv') Object.assign(q[k], { w: 'fondo', u: 0, y: Math.round(((stM.mH || MOB.H) + 0.25) * 1000) }); }); S.arIt = q;
    if (S.arMis) { S.arMis = Object.assign({}, S.arMis); delete S.arMis.mX; } S.arCasse = true; $('arCasse').checked = true; salva(); arMsg(''); arCostruisci(); sistemaArredi(); arInfo(); vistaAR(true); render();
    const I = puntoAscolto(), dv = ARR.find(o => o.userData.id === 'divano' && o.visible), cs = arOgg.filter(o => o.userData.tipo === 'casse' && o.visible), su = cs.filter(o => o.userData.su === 'mobile').length, n1 = v => v.toFixed(1).replace('.', ','), T = [];
    if (cs.length) T.push(su === cs.length ? (su > 1 ? 'Casse sul mobile' : 'Cassa sul mobile') : su ? `${su} casse sul mobile, le altre a terra` : cs.length > 1 ? 'Casse a terra ai lati del mobile, perché sopra non ci stanno' : 'Cassa a terra accanto al mobile, perché sopra non ci sta');
    if (cs.length > 1) T.push(`distanti ${n1(I.s)} m tra loro`); if (dv) { const d = I.d + dv.position.z - I.z; T.push(`divano a ${n1(d)} m`); }
    let t = T.join(', ') + '.'; if (dv && cs.length > 1 && I.ang < 38) t += ' Le casse sono un po\' vicine tra loro per questa distanza: con un mobile più largo l\'effetto stereo migliora.'; if (dv && I.muro < 0.8) t += ' Il divano è vicino al muro dietro: lì i bassi si gonfiano. Una stanza più profonda, o un divano più piccolo, aiuta.';
    const fuori = ARR.concat(arOgg).filter(o => o.userData.nonEntra).length; if (fuori) t += ` ${fuori === 1 ? 'Un oggetto non ci sta' : fuori + ' oggetti non ci stanno'} con queste misure.`;
    arMsg(t); toast('Disposizione ideale applicata');
  }
  $('ideale').addEventListener('click', disposizioneIdeale);
  // posto di partenza degli arredi dello stile
  function postoArredo(id, [L, H, P]) {
    const q = arIt()[id] || {}, t = tipoDi(id), T0 = Stanze.TIPI[t];
    if (T0.muro) { const w = q.w || (id === 'porta' ? 'dx' : id === 'finestra' ? 'sx' : 'fondo'); return { w, u: q.u != null ? q.u : id === 'porta' ? lungP(w) / 2 - L / 2 - 0.25 : id === 'finestra' ? Math.min(0.2, 0) : id === 'quadro' ? MOB.x : 0, y: q.y != null ? q.y / 1000 : id === 'quadro' ? Math.max(MOB.H + 0.14, 1.6 - H / 2) : id === 'finestra' ? Math.min(0.9, Math.max(0, stM.sH - H - 0.3)) : T0.y / 1000 }; }
    if (q.x != null) return { x: q.x, z: q.z, r: q.r || 0 };
    const I = t === 'divano' || t === 'poltrona' || t === 'tappeto' || t === 'tavolino' || t === 'lampada' ? puntoAscolto() : null;
    if (id === 'divano') return { x: I.x, z: I.z, r: 180 };
    if (t === 'tavolino') return { x: I.x, z: Math.max(MOB_Z1 + 0.4 + P / 2, I.z - I.P / 2 - 0.4 - P / 2), r: 0 };
    if (t === 'lampada') return { x: Math.max(STANZA.x0 + L / 2 + 0.05, I.x - I.L / 2 - L / 2 - 0.15), z: I.z, r: 0 };
    if (t === 'credenza' || t === 'libreria') return { x: STANZA.x0 + P / 2 + 0.02, z: ZF + stM.sP * 0.55, r: 90 }; // sul lato, vicino al punto d'ascolto: rompe i riflessi
    // accanto al divano, girata verso le casse; se non ci sta resta di lato
    if (id === 'poltrona' && I.x + I.L / 2 + 0.25 + L * 1.35 <= STANZA.x1) return { x: I.x + I.L / 2 + 0.2 + L * 0.7, z: Math.max(MOB_Z1 + 0.9, I.z - 0.35), r: 225 };
    if (id === 'poltrona') return { x: Math.min(STANZA.x1 - 0.62, Math.max(1.75, MOB_X1 + 0.3)), z: Math.min(STANZA.z1 - 0.6, MOB_Z1 + 1.1), r: 225 };
    if (id === 'tappeto') return { x: I.x, z: Math.max(MOB_Z1 + 0.15 + P / 2, Math.min(STANZA.z1 - P / 2, (MOB_Z1 + I.z - I.P / 2) / 2)), r: 0 };
    return { x: Math.max(STANZA.x0 + L / 2 + 0.03, MOB_X0 - 0.19 - L / 2), z: STANZA.z0 + 0.04 + P / 2, r: 0 };
  }
  const entraInStanza = o => { const u = o.userData, d = u.dim, y = u.w ? 0 : u.su === 'mobile' ? MOB.H : 0; return d.x <= STANZA.x1 - STANZA.x0 + 0.02 && d.z <= STANZA.z1 - STANZA.z0 + 0.015 && y + d.y <= STANZA.H; };
  // mette gli arredi al loro posto; se una cassa occupa quel posto si spostano nel più vicino libero
  function sistemaArredi() {
    creaArredi(); ARR.forEach(o => { o.visible = false; });
    ARR.forEach(o => { const u = o.userData, p = postoArredo(u.id, u.base); u.r = p.w ? GIRO[p.w] : p.r; u.dim = Stanze.ingombro(u.base, u.r); o.rotation.y = u.r * Math.PI / 180; u.nonEntra = false; u.w = p.w || '';
      if (p.w) o.position.copy(nelMuro(o, p.w, p.u, p.y)); else o.position.copy(dentro(o, V3n(p.x, 0, p.z)));
      if (!entraInStanza(o)) u.nonEntra = true; else if (!libero(o, o.position)) { const q = p.w ? muroLibero(o) : postoLibero(o); if (q) o.position.copy(q); else u.nonEntra = true; }
      o.visible = !u.nonEntra; });
    mettiSel();
  }
  function muroLibero(o) { const u = o.userData, u0 = u.u, y0 = u.y, m = lungP(u.w) / 2, terra = Stanze.TIPI[u.t].aterra; let best = null;
    for (let a = -m; a <= m; a += 0.05) for (let y = terra ? 0 : 0.02; y <= (terra ? 0 : stM.sH); y += 0.08) { const p = nelMuro(o, u.w, a, y), d = Math.hypot(u.u - u0, u.y - y0); if ((!best || d < best.d) && libero(o, p)) best = { p, d, u: u.u, y: u.y }; }
    if (best) { u.u = best.u; u.y = best.y; } return best && best.p; }
  function giraArredo(id) {
    const o = ARR.find(o => o.userData.id === id); if (!o || !o.visible || o.userData.w) return; const u = o.userData, r = (u.r + 45) % 360, prima = [u.dim, u.r]; u.dim = Stanze.ingombro(u.base, r); u.r = r;
    let p = dentro(o, o.position); if (!entraInStanza(o)) p = null; else if (!libero(o, p)) p = postoLibero(o);
    if (!p) { [u.dim, u.r] = prima; arMsg('Qui non c\'è spazio per girarlo: spostalo prima in un punto più libero.'); return; }
    cambiaIt(id, { x: p.x, z: p.z, r }); salva(); arMsg(''); sistemaArredi(); render();
  }
  // nuovo arredo o copia: nel posto libero più vicino al centro (le sedie vicino al tavolo)
  function aggiungiArredo(t, da, mis) {
    if (Object.keys(arIt()).length > 60) { arMsg('La stanza è piena: togli prima qualche arredo.'); return; }
    if (!da && DI_SERIE.includes(t) && !inVista(t)) { cambiaIt(t, { via: false }); sistemaArredi(); return finito(t); }
    let n = 1; while (arIt()['a' + n]) n++; const id = 'a' + n, src = da && ARR.find(o => o.userData.id === da), T0 = Stanze.TIPI[t], prima = S.arIt;
    const c = Object.assign({ t }, da ? Object.assign({}, arIt()[da], { t, via: false }) : {}); if (da) mmDi(da).forEach((v, i) => { c['LPH'[i]] = v; }); if (mis) Object.assign(c, mis);
    if (T0.muro) { if (src) Object.assign(c, { w: src.userData.w, u: src.userData.u, y: Math.round(src.userData.y * 1000) }); else Object.assign(c, { w: t === 'porta' || t === 'finestra' ? 'dx' : 'fondo', u: t === 'pensile' || t === 'mensola' ? MOB.x : 0 }); }
    else { const vic = src || (t === 'sedia' && ARR.find(o => o.userData.t === 'tavolo' && o.visible)); Object.assign(c, vic ? { x: vic.position.x + (src ? 0.1 : 0), z: vic.position.z + (src ? 0.1 : vic.userData.dim.z / 2 + 0.35), r: src ? src.userData.r : 180 } : { x: MOB.x, z: ZF + stM.sP * 0.6, r: 0 }); }
    S.arIt = Object.assign({}, arIt(), { [id]: c }); sistemaArredi();
    const o = ARR.find(o => o.userData.id === id); if (o.userData.nonEntra) { S.arIt = prima; sistemaArredi(); salva(); arMsg(`Non c'è posto per aggiungere: ${T0.n.toLowerCase()}. Sposta o togli qualcosa, oppure ingrandisci la stanza.`); return; }
    if (T0.muro) cambiaIt(id, { u: o.userData.u, y: Math.round(o.userData.y * 1000) }); else cambiaIt(id, { x: o.position.x, z: o.position.z }); finito(id);
    function finito(k) { salva(); arMsg(''); arSeleziona(k); }
  }
  function togliArredo(id) { if (DI_SERIE.includes(id)) cambiaIt(id, { via: true }); else { const q = Object.assign({}, arIt()); delete q[id]; S.arIt = q; } salva(); sistemaArredi(); arSeleziona(''); }
  // cosa c'è davanti alla porta (serve lo spazio per aprirla)
  function davantiPorta(o) { const [L] = o.userData.base, w = o.userData.w, p = o.position, s = L > 1.25 ? L / 2 : L, a = w === 'fondo' || w === 'davanti' ? [p.x - L / 2, p.x + L / 2, w === 'fondo' ? p.z : p.z - s, w === 'fondo' ? p.z + s : p.z] : [w === 'sx' ? p.x : p.x - s, w === 'sx' ? p.x + s : p.x, p.z - L / 2, p.z + L / 2];
    const q = [...arOgg, ...ARR, mobG].filter(b => b.visible && !(b.userData.t && Stanze.TIPI[b.userData.t].piatto) && !b.userData.w && b.userData.su !== 'mobile' && tocca(a, scatola(b.position, b.userData.dim))); return q.map(b => b.userData.tipo === 'arredo' ? nomeArr(b.userData.id) : b.userData.tipo === 'mobile' ? 'Mobile dell\'impianto' : nomeOgg(b.userData.id)); }

  // ---- Oggetto scelto: contorno, quote toccabili e pannello delle misure dentro il 3D ----
  const selG = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: 0xff6a2b, depthTest: false, transparent: true })); selG.renderOrder = 9; selG.visible = false; scAR.add(selG);
  const pan = document.createElement('div'); pan.id = 'arPan'; pan.className = 'arPan spazio'; pan.hidden = true; $('sottoV').append($('arMsg'), pan); // subito sotto il 3D, così non copre la stanza
  const quote = ['L', 'P', 'H'].map(k => { const b = document.createElement('button'); b.type = 'button'; b.className = 'quota'; b.dataset.q = k; b.hidden = true; box.append(b); return b; });
  const eSup = id => id === 'stanza' || id === 'pavimento' || id === 'soffitto' || /^parete-/.test(id);
  function faccia(id) {
    const zc = ZF + stM.sP / 2, L = stM.sL, P = stM.sP, A = stM.sH, w = id.slice(7);
    const [base, pos, r] = id === 'stanza' ? [[L, A, P], [0, 0, zc], 0] : id === 'pavimento' ? [[L, 0, P], [0, 0.004, zc], 0] : id === 'soffitto' ? [[L, 0, P], [0, A - 0.004, zc], 0] : w === 'fondo' ? [[L, A, 0], [0, 0, ZF + 0.004], 0] : w === 'davanti' ? [[L, A, 0], [0, 0, ZF + P - 0.004], Math.PI] : [[P, A, 0], [(w === 'sx' ? -1 : 1) * (L / 2 - 0.004), 0, zc], (w === 'sx' ? 1 : -1) * Math.PI / 2];
    return { visible: true, position: V3n(...pos), rotation: { y: r }, userData: { id, tipo: 'sup', base } };
  }
  const cercaOgg = id => eSup(id) ? faccia(id) : id === 'mobile' ? (MOB.via ? null : mobG) : arOgg.concat(ARR).find(o => o.userData.id === id);
  const baseDi = o => o.userData.base || [o.userData.dim.x, o.userData.dim.y, o.userData.dim.z];
  function mettiSel() { const o = arSel && cercaOgg(arSel); selG.visible = !!(o && o.visible); if (!selG.visible) return; const [L, H, P] = baseDi(o); const m = o.userData.tipo === 'sup' ? -0.02 : 0.01; selG.scale.set(L + m, Math.max(0.004, H + m), Math.max(0.004, P + m)); selG.position.copy(o.position); selG.position.y += H / 2; selG.rotation.y = o.rotation.y; }
  function arSeleziona(id, soloAgg) { arSel = id && cercaOgg(id) ? id : ''; mettiSel(); if (!soloAgg) arInfo(); render(); }
  // se l'oggetto scelto dalla lista è fuori dall'inquadratura, la vista gli va davanti
  function inquadra(id) {
    const o = id && !eSup(id) && cercaOgg(id); if (!o || !o.visible) return; const [L, H] = baseDi(o), c = o.position.clone(); c.y += H / 2; cam.updateMatrixWorld();
    const v = c.clone().project(cam), dietro = o.userData.corpo && !o.userData.corpo.visible; if (!dietro && v.z < 1 && Math.abs(v.x) < 0.85 && Math.abs(v.y) < 0.85) return;
    const a = o.userData.w ? o.rotation.y : 0, d = Math.max(3.2, 1.5 + 1.9 * Math.max(L, H)); cam.position.set(c.x + Math.sin(a) * d + Math.cos(a) * 0.4, c.y + (o.userData.w ? 0.5 : d * 0.85), c.z + Math.cos(a) * d - Math.sin(a) * 0.4); ctl.target.copy(c); ctl.update();
  }
  // ---- Aria e onde: l'aria che si muove nella cassa, il suono che parte dal frontale e le onde nella stanza ----
  let ultimaV = '', ariaOn = false, ondeOn = false, ariaFaseT = 0, ariaFi = 0, MO = null, ariaK = '';
  const inCassa = () => S.vista3 !== 'xo' && S.vista3 !== 'amp' && S.vista3 !== 'ar';
  function ariaCassa() { return ariaOn && inCassa() && !!grp && !!P && !!P.al && !document.body.classList.contains('soloTw'); }
  function ariaAttiva() { return ariaCassa() || (ondeOn && S.vista3 === 'ar'); }
  // nella stanza la frequenza ha una scala sua: fino a 2000 Hz con le vie, 300 con il solo sub, 200 nella mappa dei bassi
  const fMax = () => S.vista3 !== 'ar' || S.ondaModo === 'mappa' ? 200 : S.sezione === 'sub' ? 300 : 2000;
  const fAria = () => Math.max(20, Math.min(fMax(), S.vista3 === 'ar' && S.ondaModo !== 'mappa' ? +S.fOnda || (S.sezione === 'sub' ? 80 : 400) : +S.fAria || 40)), fas = (z, fi) => z.re * Math.cos(fi) - z.im * Math.sin(fi);
  const info = document.createElement('div'); info.className = 'ariaInfo'; info.hidden = true; info.innerHTML = '<div class="seg" id="ondaModo"><button type="button" data-v="onda"><i>Onda </i>2D</button><button type="button" data-v="vol"><i>Onda </i>3D</button><button type="button" data-v="mappa">Mappa<i> bassi</i></button></div><div class="seg" id="ondaTipo"><button type="button" data-c="0"><i>Un </i>colpo</button><button type="button" data-c="1">Nota<i> continua</i></button></div><p aria-live="off"></p>'; box.append(info);
  const discoTex = (() => { const q = document.createElement('canvas'); q.width = q.height = 64; const x = q.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(q); })();
  const grpAria = new T.Group(); grpAria.visible = false; scene.add(grpAria);
  let punti3 = null, gusci = [], gA = null, pezziMossi = [];
  const COL_VIA = { bassi: 0x8fd0ff, medi: 0x9cf0b0, alti: 0xffb09a, condotto: 0xffe2a6 };
  function ariaCrea() {
    ariaPronta = true; while (grpAria.children.length) { const o = grpAria.children[0]; grpAria.remove(o); o.geometry.dispose(); o.material.dispose(); } gusci = [];
    const p = P, G = geoA, m = v => v / 1000, R = rnd(77), rc = p.d.cut / 2, WW = p.fori.woofers || [p.fori.woofer], srcs = WW.map(w => [w.lato ? w.lato * p.int.W / 2 : w.x - p.int.W / 2, p.dr ? G.yd - (p.tun ? p.tun.Do : 0) : G.yInt0 + p.yBaffle0 + w.y, w.lato || p.dr ? G.zF - w.z : p.bp ? G.zd : G.zF - G.tb - (p.tun ? p.tun.Do : 0)]);
    // condotto: percorso dall'imbocco interno alla bocca sul frontale
    const vie = [], imb = [];
    if (p.port && p.port.tipo === 'slot') { const y = G.yInt0 + p.slotH / 2, z = G.zB + p.slotH / 2; vie.push({ pt: G.pg ? [[0, G.yInt0 + p.slotH + p.t + G.pg.lv, z], [0, y, z], [0, y, G.zF]] : [[0, y, G.zF - G.lO], [0, y, G.zF]], L: p.int.W * 0.94, h: p.slotH * 0.8 }); }
    if (p.tl) { const q = p.tl, X = i => G.zF - G.tb - (i + 0.5) * q.s - i * p.t, a = G.yInt0 + p.int.H - 6, h = G.yInt0 + p.int.H - q.s / 2, l = G.yInt0 + q.s / 2, pt = [[0, a, X(0)]]; for (let i = 0; i < q.n; i++) { const y = i % 2 ? h : l; pt.push([0, y, X(i)], [0, y, i < q.n - 1 ? X(i + 1) : G.zB - p.t]); } vie.push({ tl: 1, pt, L: p.int.W * 0.92, h: q.s * 0.86 }); }
    if (p.port2) { const q = p.port2, y = G.yInt0 + p.int.H - q.alto / 2; vie.push({ due: 1, pt: [[0, y, G.zF - q.l], [0, y, G.zF]], L: p.int.W * 0.94, h: q.alto * 0.8 }); }
    if (p.port && p.port.tipo === 'tubo') p.fori.tubi.forEach(tu => { const x = tu.x - p.int.W / 2, y = G.yInt0 + p.yBaffle0 + tu.y; vie.push({ pt: G.pg ? [[x, y + G.pg.lv, G.zF - G.lO], [x, y, G.zF - G.lO], [x, y, G.zF]] : [[x, y, G.zF - G.lO], [x, y, G.zF]], r: p.port.dia / 2 * 0.86 }); });
    vie.forEach(v => { v.l = []; v.tot = 0; for (let i = 1; i < v.pt.length; i++) { const q = Math.hypot(...v.pt[i].map((c, k) => c - v.pt[i - 1][k])); v.l.push(q); v.tot += q; } imb.push(v.due ? Object.assign(v.pt[0].slice(), { due: 1 }) : v.pt[0]); });
    (p.fori.pr || []).forEach(q => imb.push([q.x - p.int.W / 2, G.yInt0 + p.yBaffle0 + q.y, G.zF - G.tb]));
    const N = p.tl || p.dp ? 0 : 1100, nv = p.tl ? 1400 : vie.length ? 420 : 0, tot = N + nv, pos = new Float32Array(tot * 3), col = new Float32Array(tot * 3), base = [];
    const dentroO = (x, y, z) => G.ostacoli.some(o => x > o.x0 - 4 && x < o.x1 + 4 && y > o.y0 - 4 && y < o.y1 + 4 && z > o.z0 - 4 && z < o.z1 + 4) || (!p.bp && !p.dr && !p.tun && srcs.some((s, i) => !WW[i].lato && !WW[i].inv && Math.hypot(x - s[0], y - s[1]) < rc * 0.62 && z > G.zF - p.d.prof - 6));
    const vicino = (x, y, z) => srcs.reduce((b, s) => { const q = Math.hypot(x - s[0], y - s[1], z - s[2]); return q < b[1] ? [s, q] : b; }, [srcs[0], 1e9])[0];
    for (let g = 0; base.length < N && g < N * 30; g++) { const x = G.x0 + 8 + R() * (G.x1 - G.x0 - 16), y = G.y0 + 8 + R() * (G.y1 - G.y0 - 16), z = G.zR + 8 + R() * (G.zF - G.tb - G.zR - 16); if (!dentroO(x, y, z)) base.push({ x, y, z, d: p.dr ? (y > G.yd ? 1 : 0) : p.bp && z > G.zd ? 1 : 0, src: vicino(x, y, z) }); }
    for (let i = 0; i < nv && (base.length || p.tl); i++) { const v = vie[i % vie.length], fuori = diag * 260, s = v.tl ? 4 + R() * (v.tot + fuori * 0.4) : -20 + R() * (v.tot + fuori), a = R() * 6.283, q = Math.sqrt(R()); base.push({ v, s, a: v.r ? Math.cos(a) * q * v.r : (R() - 0.5) * v.L, b: v.r ? Math.sin(a) * q * v.r : (R() - 0.5) * v.h, k: R() }); }
    const ge = new T.BufferGeometry(), n = base.length; ge.setAttribute('position', new T.BufferAttribute(pos.subarray(0, n * 3), 3)); ge.setAttribute('color', new T.BufferAttribute(col.subarray(0, n * 3), 3));
    punti3 = new T.Points(ge, new T.PointsMaterial({ size: diag * 0.021 * Math.max(1, Math.min(1.7, 640 / (box.clientHeight || 640))), map: discoTex, vertexColors: true, transparent: true, depthWrite: false, opacity: 0.95 })); punti3.frustumCulled = false; punti3.renderOrder = 5; grpAria.add(punti3);
    gA = { base, imb, vie, rc };
    // gusci sonori davanti al frontale: uno ogni ciclo, dal cono e dalla bocca del condotto
    const guscio = (x, y, z, r0, via, sorg, dietro) => { for (let i = 0; i < 4; i++) { const mt = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { c: { value: new T.Color(COL_VIA[via]) }, a: { value: 0 } }, vertexShader: 'varying float f; varying float t; void main(){ vec4 q = modelViewMatrix * vec4(position,1.0); vec3 n = normalize(normalMatrix * normal); f = 1.0 - abs(dot(n, normalize(-q.xyz))); t = normalize(position).z; gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform vec3 c; uniform float a; varying float f; varying float t; void main(){ gl_FragColor = vec4(c, a * (pow(f, 3.0) + 0.04) * smoothstep(0.0, 0.35, t)); }' }); const o = new T.Mesh(new T.SphereGeometry(1, 48, 24, 0, Math.PI), mt); o.position.set(x, y, z); if (dietro) o.rotation.y = Math.PI; o.renderOrder = 6; grpAria.add(o); gusci.push({ o, i, r0, via, sorg }); } };
    parti.forEach(o => { const u = o.userData; if (u.cat !== 'spk') return; const b = u.base, z = m(G.zF); if (/^driver/.test(u.nome)) { if (!p.bp && !p.dr && !/T/.test(u.nome)) { guscio(b.x, b.y, Math.abs(u.dir.x) > 0.5 ? b.z : z, m(rc) * 0.7, 'bassi', 'd'); if (p.dp) guscio(b.x, b.y, m(G.zB), m(rc) * 0.7, 'condotto', 'r', true); } } else if (/^radiatore/.test(u.nome)) guscio(b.x, b.y, z, m(rc) * 0.7, 'condotto', 'p'); else if (/mid/.test(u.nome)) guscio(b.x, b.y, z, 0.05, 'medi', 'm'); else if (/tweeter|Tw/.test(u.nome)) guscio(b.x, b.y, z, 0.03, 'alti', 't'); });
    vie.forEach(v => { const f = v.pt[v.pt.length - 1]; guscio(m(f[0]), m(f[1]), m(f[2]), 0.05, 'condotto', v.due ? 'q' : 'p', !!v.tl); });
  }
  // sposta cono, spider, bobina e parapolvere (o il radiatore); dx in metri, verso l'esterno del pezzo
  function muovi(o, dx) { o.children.forEach(c => { const u = c.userData; if (u.z0 != null && u.ez > 0) c.position.z = u.z0 + dx * (c.material === matGomma ? 0.5 : 1); }); }
  const coniDi = (lista, fi) => lista.forEach(o => { const u = o.userData; if (u.cat !== 'spk' || !MO) return; const g = 1.6; if (/^driver/.test(u.nome)) muovi(o, (u.segno || -1) * fas(MO.vd, fi) * g); else if (/^radiatore/.test(u.nome)) muovi(o, fas(MO.vp, fi) * g); });
  function ariaMoto() {
    const f = fAria(), k = f + '|' + (P ? [P.al.vb, P.al.vf, P.al.fb, P.al.fbr, P.d.fs, P.d.xmax, P.d.sd, P.ext.W, P.ext.H, P.ext.D].join() : ''); if (k === ariaK) return; ariaK = k; if (!P) { MO = null; return; }
    MO = Calc.moto(P, f); const m = P.d.cut / 2000, lim = (z, q) => { const a = Math.hypot(z.re, z.im) / 1000, s = a > q ? q / a / 1000 : 0.001; return { re: z.re * s, im: z.im * s }; };
    MO.vd = lim(MO.xd, m * 0.16); MO.vp = lim(MO.xp, MO.tipo === 'radiatore' ? m * 0.16 : diag * 0.2);
    if (MO.xp2) { MO.vp2 = lim(MO.xp2, diag * 0.2); const c2 = Math.hypot(MO.comp2.re, MO.comp2.im) || 1; MO.pr2 = { re: MO.comp2.re / c2, im: MO.comp2.im / c2 }; MO.prB = Math.min(1, 0.5 + c2 / P.d.xmax); }
    const cm = Math.hypot(MO.comp.re, MO.comp.im) || 1; MO.pr = { re: MO.comp.re / cm, im: MO.comp.im / cm }; MO.prA = Math.min(1, 0.5 + cm / P.d.xmax);
  }
  function ariaTesto() {
    const f = fAria(), t = info.lastChild; let s;
    if (S.vista3 === 'ar') { const l = ondaDati; const q = l ? Math.abs(l.db) : 0; s = `${n0(f)} Hz, onda di ${343 / f < 1 ? n0(34300 / f) + ' cm' : n1(343 / f) + ' m'}` + (S.ondaModo === 'mappa' ? '' : `, rallentata ${n0(343 / vSchermo(f))} volte`) + (l && l.dove ? `. ${l.dove[0].toUpperCase() + l.dove.slice(1)} ${q > 1.5 ? `${n0(q)} dB ${l.db > 0 ? 'in più' : 'in meno'}` : 'nella media'}` : ''); }
    else { const oltre = MO.xdMax > P.d.xmax * 1.08; s = `${n0(f)} Hz: il cono si muove di ±${n1(MO.xdMax)} mm` + (MO.tipo === 'labirinto' ? `, l'aria alla bocca di ±${n0(MO.xpMax)} mm` : MO.tipo === 'doppio' ? `, l'aria nei condotti di ±${n0(MO.xpMax)} mm sotto e ±${n0(Math.hypot(MO.xp2.re, MO.xp2.im))} mm sopra` : MO.tipo === 'reflex' || MO.tipo === 'passabanda' ? `, l'aria nel condotto di ±${n0(MO.xpMax)} mm (${n1(MO.v)} m/s)` : MO.tipo === 'radiatore' ? `, il radiatore di ±${n1(MO.xpMax)} mm` : '') + (oltre ? `. Troppo: il limite è ±${n1(P.d.xmax)} mm` : ''); }
    if (t.textContent !== s) t.textContent = s;
  }
  const cN = new T.Color(0xffffff), cP = new T.Color(0xff7a2e), cM = new T.Color(0x2f8dff), cT = new T.Color();
  function ariaPasso(t) {
    const dt = Math.min(0.05, Math.max(0, (t - ariaFaseT) / 1000)); ariaFaseT = t; const f = fAria(); ariaFi += dt * 6.283 * 0.55 * Math.sqrt(f / 40); const fi = ariaFi;
    ariaMoto();
    if (S.vista3 === 'ar') { if (!P || !MO) return; ondaPasso(dt); ariaTesto(); return; }
    if (!ariaPronta) ariaCrea();
    coniDi(parti, fi); const G = geoA, xd = fas(MO.vd, fi) * 1000 * 1.6, xp = fas(MO.vp, fi) * 1000, pr = fas(MO.pr, fi) * MO.prA, xq = MO.xp2 ? fas(MO.vp2, fi) * 1000 : 0, prQ = MO.xp2 ? fas(MO.pr2, fi) * MO.prB : 0, DR = !!MO.xp2, pX = xp, pos = punti3.geometry.attributes.position.array, col = punti3.geometry.attributes.color.array, { imb, rc } = gA;
    const cl = (v, a, b) => v < a ? a : v > b ? b : v;
    gA.base.forEach((q, i) => {
      let x, y, z, c = pr; const j = i * 3;
      if (q.v) { const v = q.v, n = v.pt.length; const fr = v.tl ? Math.min(1, q.s / v.tot) : 0; let s = q.s + (v.tl ? Math.max(0.2, Math.sin(fr * 1.571)) * xp : v.due ? xq : xp), k = 0; while (k < v.l.length - 1 && s > v.l[k]) { s -= v.l[k]; k++; }
        const A = v.pt[k], B = v.pt[k + 1], l = v.l[k], u = [0, 1, 2].map(h => (B[h] - A[h]) / l), fuori = k === v.l.length - 1 && s > l ? s - l : 0, ap = 1 + fuori * (v.r ? 0.004 : 0.012), vert = Math.abs(u[1]) > 0.5;
        x = A[0] + q.a * (v.r ? ap : 1); y = A[1] + u[1] * s + (vert ? 0 : q.b * ap); z = A[2] + u[2] * s + (vert ? q.b : 0); c = fuori ? 0 : v.tl ? pr * Math.cos(fr * 1.571) : (v.due ? prQ : pr) * 0.5; }
      else { const src = q.src, dx = q.x - src[0], dy = q.y - src[1], dz = q.z - src[2], r = Math.hypot(dx, dy, dz) + 1, sg = q.d ? -1 : 1, k = sg * xd * 1.5 / (1 + Math.pow(r / rc, 1.5)) / r; x = q.x + dx * k; y = q.y + dy * k; z = q.z + dz * k; if (q.d && !DR) c = -xd / 12 > 1 ? 1 : cl(-xd / 12, -1, 1);
        else imb.forEach(b => { if (DR && !!b.due !== !!q.d) return; const xp = b.due ? xq : pX; const ex = b[0] ? b[0] - q.x : 0, ey = b[1] - q.y, ez = b[2] - q.z, e = Math.hypot(ex, ey, ez) + 1, h = Math.min(0.8, Math.abs(xp) * 0.7 / (1 + Math.pow(e / 90, 1.6)) / e) * Math.sign(xp); x += ex * h; y += ey * h; z += ez * h; });
        x = cl(x, G.x0 + 3, G.x1 - 3); if (DR && q.d) c = prQ; y = DR ? (q.d ? cl(y, G.yd + P.t + 3, G.y1 - 3) : cl(y, G.y0 + 3, G.yd - 3)) : cl(y, G.y0 + 3, G.y1 - 3); z = cl(z, p3z0(q, G), p3z1(q, G)); }
      pos[j] = x / 1000; pos[j + 1] = y / 1000; pos[j + 2] = z / 1000; cT.copy(cN).lerp(c > 0 ? cP : cM, Math.min(1, Math.abs(c))); col[j] = cT.r; col[j + 1] = cT.g; col[j + 2] = cT.b;
    });
    punti3.geometry.attributes.position.needsUpdate = punti3.geometry.attributes.color.needsUpdate = true;
    // forza dei gusci: volume spostato da cono e condotto; la fase è quella vera
    const Vd = Math.hypot(MO.xd.re, MO.xd.im) * P.d.sd, Vp = MO.xpMax * MO.sp, Vq = MO.xp2 ? Math.hypot(MO.xp2.re, MO.xp2.im) * MO.sp2 : 0, V = Math.max(P.dr ? 0 : Vd, Vp, Vq) || 1, Fq = MO.xp2 ? Math.atan2(MO.xp2.im, MO.xp2.re) : 0, Fd = Math.atan2(-MO.xd.im, -MO.xd.re), Fp = Math.atan2(MO.xp.im, MO.xp.re);
    gusci.forEach(g => { const vel = g.sorg === 'm' ? 1.7 : g.sorg === 't' ? 2.6 : 1, ph = (fi * vel + (g.sorg === 'd' ? Fd : g.sorg === 'p' ? Fp : g.sorg === 'q' ? Fq : g.sorg === 'r' ? Fd + Math.PI : 0)) / 6.283, a = ((ph + g.i) % 4 + 4) % 4 / 4, forza = g.sorg === 'd' || g.sorg === 'r' ? Vd / V : g.sorg === 'p' ? Vp / V : g.sorg === 'q' ? Vq / V : 0.55;
      g.o.scale.setScalar(g.r0 + a * diag * (g.sorg === 'm' || g.sorg === 't' ? 0.6 : 1)); g.o.material.uniforms.a.value = forza * Math.pow(1 - a, 1.2) * Math.min(1, a * 8); });
    ariaTesto();
  }
  const p3z0 = (q, G) => P.dr && q.d ? G.zB + 3 : q.d ? G.zd + P.t + 3 : G.zR + 3, p3z1 = (q, G) => P.bp && !q.d ? G.zd - 3 : G.zF - G.tb - 3;
  // ---- Onde nella stanza: somma delle casse e delle immagini riflesse da pareti, pavimento e soffitto (rigide, senza mobili) ----
  let onde = null, ondaDati = null, ondaT = 0, sorgPrima = ''; const ORE = 1.0;
  // le sorgenti vere di una cassa: ogni cono, tweeter e bocca, dove sono adesso e verso dove guardano; ognuna suona solo le sue frequenze
  const vA = new T.Vector3(), vB = new T.Vector3(), qA = new T.Quaternion(), qW = new T.Quaternion();
  function sorgentiDi(o, f) {
    const B = (P.xo && P.xo.bande) || {}, banda = v => { const b = B[v]; if (!b) return 1; let g = 1; if (b[0]) g /= 1 + Math.pow(b[0] / f, 4); if (b[1]) g /= 1 + Math.pow(f / b[1], 4); return g; };
    const out = [], w = P.ext.W / 1000, agg = (c, loc, dir, a, g, fase) => { c.updateWorldMatrix(true, false); vA.set(...loc).applyMatrix4(c.matrixWorld); c.getWorldQuaternion(qW); vB.set(...dir).applyQuaternion(qW).normalize(); out.push({ p: vA.toArray(), n: vB.toArray(), a, g, fase: fase || 0, w }); }, W = o.children[0];
    const bassi = B.bassi || !B.alti || S.sezione === 'sub' ? banda('bassi') : 0, xb = P.bp || P.dr, cono = P.d.cut / 2000 * 0.84, mod = z => z ? Math.hypot(z.re, z.im) : 0, Vd = mod(MO.xd) * P.d.sd || 1, cD = P.fori.woofers ? P.fori.woofers.length : 1;
    const Fd = Math.atan2(-MO.xd.im, -MO.xd.re), vicino = Math.min(1.4, 0.6 * Math.pow(Math.max(1, f / (P.d.fs || 40)), -1) + 0.4);
    W.children.forEach(c => { const u = c.userData; if (u.cat !== 'spk' || !u.nome) return;
      if (/^driver/.test(u.nome)) { if (xb || /T/.test(u.nome)) return; const s = u.nome === 'driver' || /^driver\d+$/.test(u.nome); if (s) { agg(c, [0, 0, 0.004], (u.segno || -1) > 0 && Math.abs(u.dir.x) < 0.5 ? [0, 0, -1] : [0, 0, 1], cono, bassi / Math.sqrt(cD), 0); if (P.dp) agg(c, [0, 0, -P.ext.D / 1000], [0, 0, -1], cono, bassi * 0.8, Math.PI); } }
      else if (/^radiatore/.test(u.nome)) agg(c, [0, 0, 0.004], [0, 0, 1], cono, bassi * Math.min(1.2, mod(MO.xp) * MO.sp / Vd) * (f > 250 ? 0 : 1), Math.atan2(MO.xp.im, MO.xp.re) - Fd);
      else if (/mid/.test(u.nome)) agg(c, [0, 0, 0.004], [0, 0, 1], 0.045, banda('medi')); else if (/tweeter/i.test(u.nome)) agg(c, [0, 0, 0.004], [0, 0, 1], 0.0125, banda('alti')); });
    // bocche dei condotti (anche quella del labirinto, sul retro): contano solo ai bassi
    const G = geoA, bocca = (x, y, z, dz, a, xp, sp) => { const g = bassi * Math.min(1.4, mod(xp) * sp / Vd) * (f > 250 ? 0 : 1); if (g > 0.05) agg(W, [x / 1000, y / 1000, z / 1000], [0, 0, dz], a, g, Math.atan2(xp.im, xp.re) - (xb ? 0 : Fd)); };
    if (G && P.port && P.port.tipo === 'slot') bocca(0, G.yInt0 + P.slotH / 2, G.zF, 1, P.slotH / 2000, MO.xp, MO.sp); if (G && P.port && P.port.tipo === 'tubo') { const n = P.fori.tubi.length; P.fori.tubi.forEach(t => bocca(t.x - P.int.W / 2, G.yInt0 + P.yBaffle0 + t.y, G.zF, 1, P.port.dia / 2000, MO.xp, MO.sp / n)); }
    if (G && P.port2 && MO.xp2) bocca(0, G.yInt0 + P.int.H - P.port2.alto / 2, G.zF, 1, P.port2.alto / 2000, MO.xp2, MO.sp2); if (G && P.tl) bocca(0, G.yInt0 + P.tl.s / 2, -P.ext.D / 2, -1, P.tl.s / 2000, MO.xp, MO.sp);
    if (!out.length || out.every(q => q.g < 0.03)) { const d = W.children.find(c => c.userData.cat === 'spk') || W; agg(d, [0, 0, 0], [0, 0, 1], cono, 1); }
    return out;
  }
  function statoOnda() {
    const f = fAria(), cs = arOgg.filter(o => o.visible && o.userData.tipo !== 'amp'), sorg = P && MO ? cs.flatMap(o => sorgentiDi(o, f)) : [], d = Stanze.dati(S.arSt), M = stM, tp = q => (q && q[0]) || 'intonaco', R = (q) => Reale.riflette(tp(q), f), mu = M.muri || {};
    sorg.forEach(q => { q.p = q.p.map(v => Math.round(v * 500) / 500); });
    return { cs, st: { f, sorg, x0: -M.sL / 2, z0: ZF, A: M.sL, B: M.sP, C: M.sH, R: [R(mu.sx || M.lati || d.lati), R(mu.dx || M.lati || d.lati), R(M.pav || d.pav), 0.95, R(mu.fondo || M.par || d.par), R(mu.davanti || M.lati || d.lati)] } };
  }
  // velocità del suono sullo schermo (m/s): lenta quanto basta per seguirla con gli occhi
  const vSchermo = f => Math.min(2.4, 1.6 * 343 / f);
  function ondaPasso(dt) {
    if (!onde) onde = Reale.creaOnde(scAR); const { cs, st } = statoOnda(), f = st.f, modo = S.ondaModo || 'onda', cont = modo === 'mappa' || S.ondaCont ? 1 : 0; ondaT += dt * vSchermo(f) / 343; if (ondaT > 60) ondaT = 0;
    // quando sposti una cassa il colpo riparte da lì
    const k = [f, cont, st.A, st.B].join() + st.sorg.map(q => q.p.map(v => v.toFixed(2))).join(); if (k !== sorgPrima) { if (!cont && sorgPrima && !arDrag) ondaT = 0; sorgPrima = k; }
    const alt = st.sorg.length ? st.sorg.reduce((t, q) => t + q.p[1] * q.g, 0) / st.sorg.reduce((t, q) => t + q.g, 0) : ORE, hC = Math.min(1, ...cs.map(o => o.userData.dim.y)), t = ondaT, per = Reale.periodo(st);
    onde.gr.visible = !!st.sorg.length; if (!st.sorg.length) return;
    onde.aggiorna(st, { modo, tipo: cont, t, alt, amp: Math.min(0.11, hC * 0.2), px: ren.domElement.height / (2 * Math.tan(cam.fov * Math.PI / 360)), ora: performance.now() });
    // i coni si muovono nell'istante in cui parte l'onda
    const s = Reale.segnale(cont ? t : t % per, f, cont), am = P.d.cut / 2000 * 0.13; cs.forEach(o => o.children[0].children.forEach(c => { const u = c.userData; if (u.cat === 'spk' && /^driver|^mid/.test(u.nome)) muovi(c, (u.segno > 0 ? -1 : 1) * s * am * (/^mid/.test(u.nome) ? 0.35 : 1)); }));
    const div = ARR.find(o => o.userData.t === 'divano' && o.visible) || ARR.find(o => o.userData.t === 'poltrona' && o.visible); ondaDati = null;
    if (div) { const l = onde.livello(st); ondaDati = { dove: div.userData.t === 'divano' ? 'sul divano' : 'sulla poltrona', db: 10 * Math.log10([[0, 0], [0.3, 0], [-0.3, 0], [0, 0.2], [0, -0.2]].reduce((t, [a, b]) => t + Math.pow(l.c(div.position.x + a, ORE, div.position.z + b), 2), 0) / 5 / l.rms / l.rms) }; }
  }
  // accende, spegne e tiene in ordine i comandi quando cambia scheda
  function ariaVista() {
    const v = S.vista3, si = ariaAttiva(), ar = v === 'ar'; $('aria').hidden = v === 'xo' || v === 'amp' || (v !== 'ar' && !P); $('aria').querySelector('span').textContent = ar ? 'Onde' : 'Aria'; $('aria').setAttribute('aria-pressed', si);
    $('ariaG').hidden = !si; $('esplosoG').hidden = si; info.hidden = !si; info.firstChild.hidden = !ar; $('ariaF').max = Math.log10(fMax() / 20); $('ariaF').value = Math.log10(fAria() / 20); $('ariaF').setAttribute('aria-valuetext', n0(fAria()) + ' Hz');
    info.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === (S.ondaModo || 'onda'))); $('ondaTipo').hidden = !ar || S.ondaModo === 'mappa'; info.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', !!+b.dataset.c === !!S.ondaCont));
    grpAria.visible = ariaCassa(); if (!(si && ar) && onde) onde.gr.visible = false; applicaVista(); if (v !== 'cassa' && v !== 'prog' && !inCassa()) ren.clippingPlanes = [];
  }
  function ariaTocca(si) {
    if (S.vista3 === 'ar') { ondeOn = si; ondaT = 0; if (si) { S.arEspl = false; } arMostra(); } else { ariaOn = si; if (si) { cancelAnimationFrame(animE); S.esploso = 0; $('esploso').value = 0; } }
    ariaFaseT = performance.now(); ariaVista(); if (grp) aggiorna(); if (S.vista3 !== 'ar' && si) vistaIniziale(); render(); salva();
  }
  $('aria').addEventListener('click', () => ariaTocca(!ariaAttiva()));
  $('ariaF').addEventListener('input', e => { { const v = 20 * Math.pow(10, +e.target.value), q = v > 1000 ? 50 : v > 100 ? 10 : 1; S[S.vista3 === 'ar' && S.ondaModo !== 'mappa' ? 'fOnda' : 'fAria'] = Math.round(v / q) * q; } $('ariaF').setAttribute('aria-valuetext', n0(fAria()) + ' Hz'); salva(); render(); });
  info.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) S.ondaCont = !!+b.dataset.c; else S.ondaModo = b.dataset.v; ondaT = 0; salva(); ariaVista(); render(); });
  // chiamata a ogni fotogramma: quote accanto agli spigoli e arredi appesi nascosti se il muro è di spalle
  function arFotogramma() {
    cam.updateMatrixWorld();
    const p = cam.position; ARR.forEach(o => { const w = o.userData.w; if (w) o.userData.corpo.visible = w === 'fondo' ? p.z > ZF : w === 'davanti' ? p.z < ZF + stM.sP : w === 'sx' ? p.x > -stM.sL / 2 : p.x < stM.sL / 2; });
    const o = arSel && S.vista3 === 'ar' && cercaOgg(arSel); azioni(o); if (!o || !o.visible) { quote.forEach(b => { b.hidden = true; }); return; }
    const [L, H, P] = baseDi(o), r = o.rotation.y, W = box.clientWidth, A = box.clientHeight, giu = A, mond = (x, y, z) => V3n(o.position.x + x * Math.cos(r) + z * Math.sin(r), o.position.y + y, o.position.z - x * Math.sin(r) + z * Math.cos(r));
    const dentroV = q => { const v = q.clone().project(cam); return v.z < 1 && Math.abs(v.x) < 0.92 && Math.abs(v.y) < 0.92; }, vic = (a, b) => dentroV(a) !== dentroV(b) ? (dentroV(a) ? a : b) : a.distanceTo(p) < b.distanceTo(p) ? a : b, sot = p.y > o.position.y + H && H > 0.02 ? H : 0;
    const pt = [vic(mond(0, sot, P / 2), mond(0, sot, -P / 2)), vic(mond(L / 2, sot, 0), mond(-L / 2, sot, 0)), [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => mond(a * L / 2, H / 2, b * P / 2)).sort((a, b) => dentroV(b) - dentroV(a) || a.clone().project(cam).x - b.clone().project(cam).x)[0]];
    const messe = az.hidden ? [] : [[W - 40, 28], [W - 90, 28]]; quote.forEach((b, i) => { const m = [L, P, H][i], v = pt[i].project(cam), piatto = (i === 1 && P < 0.06 && (o.userData.w || o.userData.tipo === 'sup')) || (i === 2 && H < 0.015); b.hidden = piatto || v.z > 1; if (b.hidden) return; b.textContent = Math.round(m * 1000);
      let x = Math.max(28, Math.min(W - 28, (v.x + 1) / 2 * W)), y = Math.max(16, Math.min(giu - 16, (1 - v.y) / 2 * A)); for (let g = 0; g < 4; g++) messe.forEach(q => { if (Math.abs(q[0] - x) < 54 && Math.abs(q[1] - y) < 30) y = q[1] - 31 > 14 ? q[1] - 31 : q[1] + 31; }); messe.push([x, y]); b.style.left = x + 'px'; b.style.top = y + 'px'; b.setAttribute('aria-label', ['Larghezza', 'Profondità', 'Altezza'][i] + ' ' + b.textContent + ' mm'); });
  }
  // campi modificabili di un oggetto: [chiave, nome, valore, min, max]
  function campiDi(id) {
    if (eSup(id) && id !== 'stanza') { const C = (k, n) => [k, n, stM[k] * 1000, ...Stanze.MISURE[k]]; if (id === 'pavimento') return [C('sL', 'Larghezza'), C('sP', 'Profondità')]; if (id === 'soffitto') return [C('sL', 'Larghezza'), C('sP', 'Profondità'), C('sH', 'Altezza')]; return [C(id === 'parete-fondo' || id === 'parete-davanti' ? 'sL' : 'sP', 'Larghezza'), C('sH', 'Altezza')]; }
    if (id === 'stanza' || id === 'mobile') { const k = id[0], N = ['Larghezza', 'Profondità', 'Altezza'].map((n, i) => [k + 'LPH'[i], n, stM[k + 'LPH'[i]] * 1000, ...Stanze.MISURE[k + 'LPH'[i]]]); if (k === 'm') N.push(['mX', 'Da sinistra', (MOB_X0 + stM.sL / 2) * 1000, 0, Math.max(0, (stM.sL - MOB.L) * 1000)]); return N; }
    const o = cercaOgg(id); if (!o || o.userData.tipo !== 'arredo') return []; const u = o.userData, T0 = Stanze.TIPI[u.t], mm = mmDi(id), piatta = ['porta', 'finestra', 'quadro'].includes(u.t), f = [];
    ['Larghezza', 'Profondità', 'Altezza'].forEach((n, i) => { if (i === 1 && piatta || i === 2 && T0.piatto) return; f.push(['LPH'[i], u.t === 'mensola' && i === 2 ? 'Spessore' : n, mm[i], T0.min[i], T0.max[i]]); });
    if (T0.muro) { if (!T0.aterra) f.push(['y', 'Da terra', u.y * 1000, 0, Math.max(0, (stM.sH - u.base[1]) * 1000 - 10)]); f.push(['u', u.w === 'fondo' || u.w === 'davanti' ? 'Da sinistra' : 'Dal fondo', (u.u + lungP(u.w) / 2 - u.base[0] / 2) * 1000, 0, Math.max(0, (lungP(u.w) - u.base[0]) * 1000)]); }
    return f;
  }
  const CESTINO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>', DOPPIO = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M8 8h12v12H8zM16 8V4H4v12h4"/></svg>';
  const tastiAz = id => `<button type="button" data-arcopia="${id}">${DOPPIO} Duplica</button><button type="button" class="cestino" data-artogli="${id}">${CESTINO} Cancella</button>`;
  // Duplica e cestino in alto a destra nel 3D quando un oggetto è scelto; dopo aver cancellato, Annulla
  let annulla = null, annT = 0;
  const az = document.createElement('div'); az.className = 'arAz'; az.hidden = true; box.append(az); let azK = '';
  function azioni(o) {
    const id = o && o.visible && o.userData.tipo !== 'sup' ? arSel : '', k = id ? 'o' + id : annulla ? 'annulla' : ''; if (k === azK) return; azK = k; az.hidden = !k;
    az.innerHTML = id ? `<button type="button" data-arcopia="${id}" aria-label="Duplica" title="Duplica">${DOPPIO}</button><button type="button" class="cestino" data-artogli="${id}" aria-label="Cancella" title="Cancella">${CESTINO}</button>` : k ? `<button type="button" data-arannulla="1">↩ Annulla: ${esc(annulla.n)}</button>` : '';
  }
  const copiaDi = o => o ? JSON.parse(JSON.stringify(o)) : o;
  function cancella(id) {
    const o = cercaOgg(id); if (!o) return; const u = o.userData, n = nomeSel(id);
    annulla = { n: n.toLowerCase(), arIt: copiaDi(S.arIt), arMis: copiaDi(S.arMis), arSu: copiaDi(S.arSu), arCasse: S.arCasse, arAmp: S.arAmp, nCasse: u.tipo === 'casse' ? quanteCasse() : 0 };
    clearTimeout(annT); annT = setTimeout(() => { annulla = null; render(); }, 12000); arMsg('');
    if (u.tipo === 'arredo') { togliArredo(id); return; }
    if (u.tipo === 'casse') { if (quanteCasse() > 1) { arSel = ''; arPos = {}; scegliCasse(quanteCasse() - 1); } else S.arCasse = false; }
    if (u.tipo === 'amp') S.arAmp = false;
    if (u.tipo === 'mobile') S.arMis = Object.assign({}, S.arMis, { mVia: true });
    salva(); arSel = ''; arCostruisci(); arSeleziona('');
  }
  function annullaOra() { const q = annulla; if (!q) return; annulla = null; clearTimeout(annT); ['arIt', 'arMis', 'arSu', 'arCasse', 'arAmp'].forEach(k => { S[k] = q[k]; }); if (q.nCasse && q.nCasse !== quanteCasse()) scegliCasse(q.nCasse); salva(); arMsg(''); arCostruisci(); arSeleziona(arSel); }
  function duplica(id) {
    const o = cercaOgg(id); if (!o) return; const u = o.userData;
    if (u.tipo === 'arredo') { aggiungiArredo(u.t, id); return; }
    if (u.tipo === 'mobile') { aggiungiArredo('credenza', null, { L: Math.round(MOB.L * 1000), P: Math.round(MOB.P * 1000), H: Math.round(MOB.H * 1000) }); return; }
    if (u.tipo === 'amp') { arMsg('L\'impianto usa un solo amplificatore. Per averne di più scegli "Un finale per via" nella vista Amplificatore.'); return; }
    const n = quanteCasse(); scegliCasse(n + 1); if (quanteCasse() === n) { arMsg(`Questo amplificatore regge al massimo ${n} ${n === 1 ? 'cassa' : 'casse'}: per averne di più scegline uno più capace nella vista Amplificatore.`); return; } arMsg(''); arCostruisci(); arSeleziona(ID_CASSE[n]);
  }
  function editor(id) { // stesso contenuto nel 3D e nella lista
    const o = cercaOgg(id), u = o && o.userData, d = Stanze.dati(S.arSt), op = (m, v) => Object.entries(m).map(([k, n]) => `<option value="${k}"${k === v ? ' selected' : ''}>${n}</option>`).join('');
    const num = campiDi(id).map(([k, n, , a, b]) => `<label><span>${n}</span><input type="number" inputmode="numeric" step="10" min="${Math.round(a)}" max="${Math.round(b)}" data-cam="${k}"></label>`), col = (k, n, v) => `<label><span>${n}</span><input type="color" data-cam="${k}" value="${v}"></label>`;
    const pavi = () => { const v = stM.pav || d.pav; return [`<label><span>Materiale</span><select data-cam="pavT">${op(Stanze.PAVIMENTI, v[0])}</select></label>`, col('pavC', 'Colore', v[1])]; };
    if (id === 'pavimento') return `<div class="g3">${num.concat(pavi()).join('')}</div>`;
    if (id === 'soffitto') return `<div class="g3">${num.concat(col('sofC', 'Colore', stM.sofC || d.sof)).join('')}</div>`;
    if (eSup(id) && id !== 'stanza') { const w = id.slice(7), v = stM.muri[w] || (w === 'fondo' ? stM.par || d.par : stM.lati || d.lati); return `<div class="g3">${num.join('')}<label><span>Materiale</span><select data-cam="wT">${op(Stanze.MURI, v[0])}</select></label>${col('wC', 'Colore', v[1])}</div><p class="mut">Materiale e colore valgono solo per questa parete. Per cambiarle tutte tocca "Stanza" nella lista.</p>`; }
    if (id === 'stanza') { const p = stM.par || d.par, v = stM.pav || d.pav, mis = [[3000, 3000], [4000, 3500], [5000, 4000], [6000, 5000], [8000, 6000]];
      return `<div class="g3">${num.join('')}</div><div class="seg arDim">${mis.map(([l, q]) => `<button type="button" data-ardim="${l}x${q}" aria-pressed="${Math.round(stM.sL * 1000) === l && Math.round(stM.sP * 1000) === q}">${l / 1000}×${n1(q / 1000).replace(/,0$/, '')} m</button>`).join('')}</div><div class="g2">` + [`<label><span>Pareti</span><select data-cam="parT">${op(Stanze.MURI, p[0])}</select></label>`, col('parC', 'Colore', p[1]), `<label><span>Pavimento</span><select data-cam="pavT">${op(Stanze.PAVIMENTI, v[0])}</select></label>`, col('pavC', 'Colore', v[1])].join('') + '</div>'; }
    else if (id === 'mobile') num.push(col('mC', 'Colore', stM.mC || d.mob.col));
    else if (u.tipo === 'arredo') { if (u.w) num.splice(campiDi(id).filter(q => 'LPH'.includes(q[0])).length, 0, `<label><span>Parete</span><select data-cam="w">${op(Stanze.PARETI, u.w)}</select></label>`); num.push(col('col', 'Colore', (arIt()[id] || {}).col || Stanze.colPredef(u.t, d))); }
    else { const b = (su, t) => `<button type="button" data-di="${u.id}" data-arsu="${su}" aria-pressed="${u.su === su}">${t}</button>`; return `<p class="mut">Misure esterne: ${misTxt(id)}. ${u.tipo === 'amp' ? 'Vengono dall\'apparecchio scelto in "Amplificatore".' : 'Si cambiano in "Costruisci", passo 3.'}</p><div class="seg">${b('mobile', 'Sul mobile')}${b('pavimento', 'A terra')}</div><div class="seg">${tastiAz(id)}</div>`; }
    const tasti = u && u.tipo === 'arredo' ? `<div class="seg">${u.w ? '' : `<button type="button" data-argira="${id}">Gira 45°</button>`}${tastiAz(id)}</div>` : id === 'mobile' ? `<div class="seg">${tastiAz(id)}</div>` : '';
    return `<div class="g3">${num.join('')}</div>${tasti}`;
  }
  const nomeSel = id => id === 'stanza' ? 'Stanza' : id === 'pavimento' ? 'Pavimento' : id === 'soffitto' ? 'Soffitto' : eSup(id) ? { fondo: 'Parete di fondo', sx: 'Parete sinistra', dx: 'Parete destra', davanti: 'Parete davanti' }[id.slice(7)] : id === 'mobile' ? 'Mobile dell\'impianto' : ARR.some(o => o.userData.id === id) ? nomeArr(id) : (n => n[0].toUpperCase() + n.slice(1))(nomeOgg(id));
  function misTxt(id) { if (id === 'stanza') return [stM.sL, stM.sP, stM.sH].map(v => Math.round(v * 1000)).join(' × ') + ' mm'; const o = cercaOgg(id), t = o.userData.t, b = baseDi(o).map(v => Math.round(v * 1000)); return (['porta', 'finestra', 'quadro'].includes(t) ? [b[0], b[1]] : t === 'tappeto' ? [b[0], b[2]] : [b[0], b[2], b[1]]).join(' × ') + ' mm'; }
  let panK = '', lisK = '';
  function stanzaUI() {
    $('arSera').checked = !!S.arSera;
    const st = Stanze.S[S.arSt] ? S.arSt : 'salotto'; if (arSel && !cercaOgg(arSel)) { arSel = ''; mettiSel(); }
    const h = Object.keys(Stanze.S).map(k => `<button type="button" data-arst="${k}" aria-pressed="${k === st}">${esc(Stanze.S[k].nome)}</button>`).join(''); if ($('arStili').dataset.k !== st) { $('arStili').innerHTML = h; $('arStili').dataset.k = st; }
    if (!$('arAgg').children.length) $('arAgg').innerHTML = '<button type="button" data-aragg="mobile">+ Mobile dell\'impianto</button>' + Object.entries(Stanze.TIPI).map(([k, t]) => `<button type="button" data-aragg="${k}">+ ${t.n}</button>`).join('');
    $('arAgg').firstChild.hidden = !MOB.via;
    const pid = arSel || 'stanza', ids = ['stanza', ...(MOB.via ? [] : ['mobile']), ...ARR.map(o => o.userData.id), ...arOgg.map(o => o.userData.id)], so = arSel && cercaOgg(arSel), kk = [st, arSel, so && so.userData.w, so && so.userData.su].join('|');
    const avv = id => { const o = cercaOgg(id); if (!o || id === 'mobile') return ''; if (o.userData.nonEntra) return 'Non c\'è posto in questa stanza.'; if (o.userData.t === 'porta') { const q = davantiPorta(o); return q.length ? `Non si apre bene: davanti c'è ${q.join(', ').toLowerCase()}.` : ''; } return ''; };
    const lk = kk + ids.map(id => nomeSel(id)).join();
    if (lk !== lisK) { lisK = lk; $('arLista').innerHTML = ids.map(id => `<div class="arVoce"><button type="button" data-arsel3="${id}" aria-expanded="${id === arSel}"><b>${esc(nomeSel(id))}</b><span data-mt="${id}"></span></button><small class="arAvv" data-av="${id}" hidden></small>${id === arSel ? `<div class="arEd" data-ed="${id}">${editor(id)}</div>` : ''}</div>`).join(''); }
    ids.forEach(id => { const m = $('arLista').querySelector(`[data-mt="${id}"]`), a = $('arLista').querySelector(`[data-av="${id}"]`), t = avv(id); if (m) m.textContent = misTxt(id); if (a) { a.textContent = t; a.hidden = !t; } });
    pan.hidden = S.vista3 !== 'ar'; $('sottoV').hidden = pan.hidden;
    if (kk !== panK) { panK = kk; pan.innerHTML = `<div class="arPanT"><b>${esc(pid === 'stanza' ? 'Dimensioni della stanza' : nomeSel(pid))}</b><small>mm</small>${arSel ? '<button type="button" data-arsel3="" aria-label="Chiudi">✕</button>' : ''}</div><div class="arEd" data-ed="${pid}">${editor(pid)}</div>`; }
    else if (pid !== 'stanza') pan.querySelector('.arPanT b').textContent = nomeSel(pid);
    document.querySelectorAll('[data-ardim]').forEach(b => { const [l, p] = b.dataset.ardim.split('x').map(Number); b.setAttribute('aria-pressed', Math.round(stM.sL * 1000) === l && Math.round(stM.sP * 1000) === p); });
    document.querySelectorAll('.arEd').forEach(ed => campiDi(ed.dataset.ed).forEach(([k, , v, x, y]) => { const el = ed.querySelector(`[data-cam="${k}"]`); if (!el) return; el.min = Math.round(x); el.max = Math.round(y); if (el !== document.activeElement) el.value = Math.round(v); }));
  }
  // scrive il valore di un campo; fuori limite: null finché si scrive, corretto quando si conferma
  function scriviCampo(id, k, val, conferma) {
    const c = campiDi(id).find(q => q[0] === k), sm = eSup(id) || id === 'mobile'; let v = val;
    if (c) { if (String(val).trim() === '') { if (!conferma) return; v = null; } else { v = +val; const a = Math.round(c[3]), b = Math.round(c[4]); if (!(v >= a && v <= b)) { if (!conferma) return; v = Math.max(a, Math.min(b, v || a)); arMsg(`${nomeSel(id)}, ${c[1].toLowerCase()}: si può andare da ${a} a ${b} mm.`); } else arMsg(''); if (Math.round(c[2]) === Math.round(v)) return; } }
    if (k === 'mX' && v != null) v = v / 1000 + MOB.L / 2 - stM.sL / 2;
    if (k === 'wT' || k === 'wC') { const w = id.slice(7), q = Object.assign({}, ((S.arMis || {}).muri || {})[w]); q[k[1]] = v; if (k === 'wT') delete q.C; S.arMis = Object.assign({}, S.arMis, { muri: Object.assign({}, (S.arMis || {}).muri, { [w]: q }) }); }
    else if (sm) { const m = Object.assign({}, S.arMis); if (v == null) delete m[k]; else m[k] = v; if (k === 'parT' || k === 'parC') delete m.muri; if (k === 'parT') delete m.parC; if (k === 'pavT') delete m.pavC; S.arMis = m; }
    else { const o = cercaOgg(id), c2 = {}; if (k === 'u') c2.u = v == null ? 0 : v / 1000 + o.userData.base[0] / 2 - lungP(o.userData.w) / 2; else c2[k] = v;
      if (o.userData.w && k !== 'col') { if (k !== 'u' && k !== 'w') c2.u = o.userData.u; if (k !== 'y') c2.y = Math.round(o.userData.y * 1000); if (k !== 'w') c2.w = o.userData.w; }
      if (k === 'w') c2.u = Math.max(-lungP(v) / 2, Math.min(lungP(v) / 2, o.userData.u)); cambiaIt(id, c2); }
    salva(); if (sm) arCostruisci(); else sistemaArredi(); arInfo(); if (id === 'stanza' && 'sLsPsH'.includes(k)) vistaAR(true); if (k.endsWith('T')) panK = lisK = ''; if (!panK) stanzaUI(); mettiSel(); render();
  }
  let camRaf = 0;
  const suCampo = e => { const k = e.target.dataset.cam, ed = e.target.closest('.arEd'); if (!k || !ed) return; const id = ed.dataset.ed, conf = e.type === 'change'; cancelAnimationFrame(camRaf); if (conf) { scriviCampo(id, k, e.target.value, true); const c = campiDi(id).find(q => q[0] === k); if (c) e.target.value = Math.round(c[2]); } else if (e.target.type === 'number') camRaf = requestAnimationFrame(() => scriviCampo(id, k, e.target.value, false)); };
  const chiaveQuota = (id, q) => id === 'mobile' ? 'm' + q : !eSup(id) ? q : q === 'L' && /-(sx|dx)$/.test(id) ? 'sP' : 's' + q;
  function suTasto(e) { const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
    if (q.arsel3 != null) { arMsg(''); arSeleziona(q.arsel3 === arSel ? '' : q.arsel3); inquadra(arSel); if (arSel && !box.contains(b) && !pan.contains(b)) su3D(); }
    if (q.argira) { giraArredo(q.argira); arInfo(); }
    if (q.arcopia) { duplica(q.arcopia); arInfo(); inquadra(arSel); render(); }
    if (q.artogli) cancella(q.artogli);
    if (q.arannulla) annullaOra();
    if (q.ardim) { const [l, p] = q.ardim.split('x').map(Number); S.arMis = Object.assign({}, S.arMis, { sL: l, sP: p }); salva(); arMsg(''); arCostruisci(); arInfo(); vistaAR(true); render(); }
    if (q.aragg === 'mobile') { S.arMis = Object.assign({}, S.arMis, { mVia: false }); S.arSu = {}; salva(); arMsg(''); arCostruisci(); arSeleziona('mobile'); inquadra(arSel); return; }
    if (q.aragg) { aggiungiArredo(q.aragg); arInfo(); inquadra(arSel); su3D(); }
    if (q.arsu) arMettiSu(q.di, q.arsu);
    if (q.q) { const el = pan.querySelector(`[data-cam="${chiaveQuota(arSel, q.q)}"]`); if (el) { el.focus(); el.select(); } else arMsg(''); } }
  pan.addEventListener('input', suCampo); pan.addEventListener('change', suCampo); pan.addEventListener('click', suTasto); box.addEventListener('click', suTasto);
  const grpAR = new T.Group(); scAR.add(grpAR);
  // copia montata (esploso a zero) senza sigle, viti e scritte
  function copiaCassa() {
    if (!grp) return null;
    parti.forEach((o, i) => { o.userData.ip = i; });
    sigleSp.forEach(({ sp, o, off }) => { sp.userData = { sigla: true, di: o.userData.ip, off: off.toArray() }; });
    const c = grp.clone(true); c.visible = true; c.traverse(o => { if (o.userData.z0 != null) o.position.z = o.userData.z0; });
    c.children.forEach(o => { const u = o.userData; if (u && u.base) o.position.set(u.base.x, u.base.y, u.base.z); });
    const via = [], sig = []; c.traverse(o => { if (o.isSprite) (o.userData.sigla ? sig : via).push(o); if (o.isMesh) o.castShadow = true; }); [...via, ...sig].forEach(o => o.parent.remove(o));
    const w = appoggia(c); sig.forEach(o => c.add(o)); // le sigle non contano nelle misure d'ingombro
    return w;
  }
  function copiaAmp() {
    if (!grpAmp.children.length) return null;
    coperchi.forEach(k => { k.cop.position.y = k.base; k.cop.userData.copBase = k.base; });
    const c = grpAmp.clone(true); c.position.set(0, 0, 0); c.visible = true; aggiornaAmp();
    const via = []; c.traverse(o => { if (o.isSprite) via.push(o); if (o.isMesh) o.castShadow = true; }); via.forEach(o => o.parent.remove(o));
    return appoggia(c);
  }
  // mette l'oggetto con la base a y = 0 e il centro sull'asse; ricorda le misure d'ingombro
  function appoggia(o) {
    const w = new T.Group(); w.add(o); w.updateMatrixWorld(true);
    const bb = new T.Box3().setFromObject(o), c = bb.getCenter(new T.Vector3()), s = bb.getSize(new T.Vector3());
    o.position.sub(new T.Vector3(c.x, bb.min.y, c.z)); o.userData.p0 = o.position.toArray(); w.userData.dim = s; return w;
  }
  // esploso e filtri sulle copie (stanza virtuale e fotocamera): stessi flag della vista Cassa
  const arK = () => (S.arEspl ? (S.arEsplK === undefined ? 0.5 : +S.arEsplK) : 0);
  function arEsplodi(lista) {
    const e = arK(), k = diag * 0.28 * e, vis = c => S.vis[c] !== false;
    lista.forEach(w => {
      const g = w.children[0], p0 = g.userData.p0; if (!p0) return;
      if (w.userData.tipo === 'amp') { g.traverse(o => { if (o.userData.copBase !== undefined) o.position.y = o.userData.copBase + e * 0.09; }); return; }
      const pezzi = {}; let giu = 0, dietro = 0;
      g.children.forEach(o => { const u = o.userData; if (!u.base) return; pezzi[u.ip] = o;
        o.position.set(u.base.x + u.dir.x * k * u.k, u.base.y + u.dir.y * k * u.k, u.base.z + u.dir.z * k * u.k);
        // da montata l'imbottitura è nascosta dentro il legno: si disegnano solo se si possono vedere
        o.visible = vis(u.cat) && (e > 0 || !vis('mdf') || u.cat !== 'imb');
        giu = Math.max(giu, -u.dir.y * k * u.k); dietro = Math.max(dietro, -u.dir.z * k * u.k); });
      g.children.forEach(o => { const u = o.userData; if (!u.sigla) return; const q = pezzi[u.di]; o.visible = !!q && q.visible && e > 0 && S.vis.sigle !== false; if (q) o.position.set(q.position.x + u.off[0], q.position.y + u.off[1], q.position.z + u.off[2]); });
      g.position.set(p0[0], p0[1] + giu, p0[2] + dietro); // si alza e viene avanti: niente pezzi nel pavimento o nel muro
    });
  }
  // cambia esploso o filtri ovunque si vedano
  function arMostra() { arEsplodi(arOgg); if (xr) { arEsplodi(xr.ogg); aggiornaBarraXR(); } arComandi(); render(); }
  function arComandi() {
    $('arEspl').checked = !!S.arEspl; document.querySelectorAll('[data-vis]').forEach(el => { el.checked = S.vis[el.dataset.vis] !== false; });
    if (S.vista3 === 'ar') $('esploso').value = arK();
  }
  function arSetK(v) { S.arEspl = +v > 0; if (+v > 0) S.arEsplK = +v; salva(); arMostra(); }
  function arAccendi(si) { S.arEspl = si; if (si && !(+S.arEsplK > 0)) S.arEsplK = 0.5; salva(); arMostra(); }
  const quanteCasse = () => numCasse();
  const ID_CASSE = ['cs', 'cd', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8']; // la prima sta a sinistra, la seconda a destra
  const nomeOgg = id => { const n = quanteCasse(); return id === 'amp' ? 'amplificatore' : n === 1 ? 'cassa' : n === 2 ? (id === 'cs' ? 'cassa sinistra' : 'cassa destra') : 'cassa ' + (ID_CASSE.indexOf(id) + 1); };
  function arCostruisci() {
    arSporco = false; if (stFatta !== chiaveSt()) stanza();
    ARR.forEach(o => { o.visible = false; });
    while (grpAR.children.length) grpAR.remove(grpAR.children[0]);
    arOgg = [];
    const cassa = copiaCassa(), amp = copiaAmp();
    if (cassa) for (let i = 0; i < quanteCasse(); i++) { const o = i ? cassa.clone(true) : cassa; o.userData.dim = cassa.userData.dim; o.userData.id = ID_CASSE[i]; o.userData.tipo = 'casse'; arOgg.push(o); }
    if (amp) { amp.userData.id = 'amp'; amp.userData.tipo = 'amp'; arOgg.push(amp); }
    // posizioni di partenza: sul mobile se ci stanno, se no sul pavimento ai lati
    const dC = cassa && cassa.userData.dim, dA = amp && amp.userData.dim;
    // sul mobile ci vanno tutte, oppure le prime due, se c'è posto
    const nQ = quanteCasse(), entra = n => dC.x * n + (dA ? dA.x : 0) + 0.1 <= MOB.L - 0.04;
    const soloCasse = n => dC.x * n + 0.1 <= MOB.L - 0.04, casseSu = dC && dC.z <= MOB.P - 0.01 && dC.y <= (S.sezione === 'sub' ? 0.5 : 0.9) ? (entra(nQ) || soloCasse(nQ) && nQ <= 2 ? nQ : entra(Math.min(2, nQ)) || soloCasse(Math.min(2, nQ)) ? Math.min(2, nQ) : 0) : 0, ampSu = dA && (!casseSu || entra(casseSu));
    arOgg.forEach(o => {
      const d = o.userData.dim, id = o.userData.id;
      o.userData.su = o.userData.tipo === 'amp' ? (ampSu && d.z <= MOB.P - 0.01 && d.x <= MOB.L - 0.04 ? 'mobile' : 'pavimento') : ID_CASSE.indexOf(id) < casseSu ? 'mobile' : 'pavimento';
      const scelto = (S.arSu || {})[id]; if (scelto) o.userData.su = scelto;
      if (o.userData.su === 'mobile' && (MOB.via || MOB.H + d.y > STANZA.H)) o.userData.su = 'pavimento';
      const y = o.userData.su === 'mobile' ? MOB.H : 0; let x = MOB.x, z = o.userData.su === 'mobile' ? MOB.z : MOB_Z1 + 0.05 + d.z / 2;
      if (o.userData.su === 'mobile') {
        if (id !== 'amp') { const i = ID_CASSE.indexOf(id), f = (i >> 1) * (d.x + 0.03) + 0.04 + d.x / 2; x = i % 2 || nQ === 1 ? MOB_X1 - f : MOB_X0 + f; }
        if (id === 'amp' && nQ === 1 && casseSu) x = MOB_X0 + 0.25 + d.x / 2; if (nQ === 1 && casseSu && S.gCassa === 'centrale' && S.sezione !== 'sub') x = id === 'amp' ? MOB_X0 + 0.05 + d.x / 2 : MOB.x;
        z = Math.min(MOB_Z1 - 0.01 - d.z / 2, MOB.z);
      } else {
        if (id !== 'amp') { const i = ID_CASSE.indexOf(id), f = (i >> 1) * (d.x + 0.06) + 0.12 + d.x / 2; x = i % 2 || nQ === 1 ? MOB_X1 + f : MOB_X0 - f; }
        z = STANZA.z0 + Math.min(0.2, Math.max(0.06, stM.sP * 0.04)) + d.z / 2; if (id === 'amp') { x = MOB_X1 + 0.12 + d.x / 2; z = STANZA.z0 + 0.06 + d.z / 2; }
      }
      const prima = arPos[id];
      o.position.set(x, y, z);
      if (prima && prima.su === o.userData.su) { o.position.x = prima.x; o.position.z = prima.z; if (!libero(o, o.position)) o.position.set(x, y, z); }
      o.position.copy(dentro(o, o.position));
      if (!libero(o, o.position)) { const q = postoLibero(o); if (q) o.position.copy(q); else if (o.userData.su === 'mobile') { o.userData.su = 'pavimento'; o.position.y = 0; const t = postoLibero(o); if (t) o.position.copy(t); if (scelto) delete S.arSu[id]; } }
      o.userData.nonEntra = !entraInStanza(o) || !libero(o, o.position); o.visible = !o.userData.nonEntra;
      grpAR.add(o);
    });
    arEsplodi(arOgg);
    arVisibili();
  }
  // il posto libero più vicino sul piano scelto (o niente)
  function postoLibero(o) {
    const y = o.userData.su === 'mobile' ? MOB.H : 0, p0 = o.position; let best = null;
    for (let x = STANZA.x0; x <= STANZA.x1; x += 0.05) for (let z = STANZA.z0; z <= (y ? MOB_Z1 : STANZA.z1); z += y ? 0.1 : 0.15) {
      const p = dentro(o, V3n(x, y, z)), d = Math.hypot(p.x - p0.x, p.z - p0.z); if ((!best || d < best.d) && libero(o, p)) best = { p, d }; }
    return best && best.p;
  }
  // sposta un oggetto sul mobile o a terra, scelto a mano
  function arMettiSu(id, su) {
    const o = arOgg.find(o => o.userData.id === id); if (!o || o.userData.su === su) return;
    if (su === 'mobile' && MOB.via) { arMsg('Il mobile dell\'impianto non c\'è: rimettilo da "Aggiungi alla stanza".'); return; }
    if (su === 'mobile' && MOB.H + o.userData.dim.y > STANZA.H) { arMsg('Sul mobile toccherebbe il soffitto: abbassa il mobile o alza la stanza.'); return; }
    const prima = o.userData.su, pos = o.position.clone(); ARR.forEach(q => { q.visible = false; });
    o.userData.su = su; o.position.y = su === 'mobile' ? MOB.H : 0;
    if (su === 'mobile') o.position.copy(dentro(o, o.position)); else o.position.z = Math.max(o.position.z, MOB_Z1 + 0.05 + o.userData.dim.z / 2);
    if (o.userData.nonEntra) { S.arSu = Object.assign({}, S.arSu, { [id]: su }); salva(); arCostruisci(); arInfo(); render(); return; }
    if (su === 'mobile' && o.userData.dim.x > MOB.L) arMsg('È più larga del mobile: sporge dai lati.'); else arMsg('');
    if (!libero(o, o.position)) { const q = postoLibero(o); if (q) o.position.copy(q); else { o.userData.su = prima; o.position.copy(pos); arMsg('Sul mobile non c\'è posto accanto agli altri oggetti: spostane prima uno a terra.'); sistemaArredi(); arInfo(); render(); return; } }
    S.arSu = Object.assign({}, S.arSu, { [id]: su }); arPos[id] = { x: o.position.x, z: o.position.z, su }; salva(); sistemaArredi(); arInfo(); render();
  }
  function arVisibili() { arOgg.forEach(o => { o.visible = !o.userData.nonEntra && (o.userData.tipo === 'amp' ? S.arAmp !== false : S.arCasse !== false); }); sistemaArredi(); }
  // vincoli: dentro il piano del mobile (o nella stanza) e senza toccare gli altri oggetti
  function dentro(o, p) {
    const d = o.userData.dim, q = p.clone();
    const [x0, x1, z0, z1] = o.userData.su === 'mobile' ? [MOB_X0 + 0.005, MOB_X1 - 0.005, MOB_Z0 + 0.005, MOB_Z1 - 0.005] : [STANZA.x0, STANZA.x1, STANZA.z0 + 0.005, STANZA.z1];
    q.x = x1 - x0 < d.x ? (x0 + x1) / 2 : Math.max(x0 + d.x / 2, Math.min(x1 - d.x / 2, q.x));
    q.z = z1 - z0 < d.z ? STANZA.z0 + 0.005 + d.z / 2 : // più profondo del mobile: contro il muro, sporge davanti
      Math.max(z0 + d.z / 2, Math.min(z1 - d.z / 2, q.z));
    return q;
  }
  const scatola = (p, d) => [p.x - d.x / 2, p.x + d.x / 2, p.z - d.z / 2, p.z + d.z / 2];
  const tocca = (a, b) => a[0] < b[1] - 0.001 && a[1] > b[0] + 0.001 && a[2] < b[3] - 0.001 && a[3] > b[2] + 0.001;
  // pezzi solidi di un oggetto messo in p, in coordinate della stanza
  function pezzi(o, p) {
    const u = o.userData; if (u.tipo !== 'arredo' || u.r % 90 || u.w) return [[p.x - u.dim.x / 2, p.x + u.dim.x / 2, p.y, p.y + u.dim.y, p.z - u.dim.z / 2, p.z + u.dim.z / 2]];
    const c = Math.round(Math.cos(u.r * Math.PI / 180)), s = Math.round(Math.sin(u.r * Math.PI / 180));
    return Stanze.solidi(u.t, u.base).map(([a, b, y0, y1, d, e]) => { const x = [a * c + d * s, b * c + e * s], z = [-a * s + d * c, -b * s + e * c]; return [p.x + Math.min(...x), p.x + Math.max(...x), p.y + y0, p.y + y1, p.z + Math.min(...z), p.z + Math.max(...z)]; });
  }
  const urta = (a, b) => a[0] < b[1] - 0.001 && a[1] > b[0] + 0.001 && a[2] < b[3] - 0.001 && a[3] > b[2] + 0.001 && a[4] < b[5] - 0.001 && a[5] > b[4] + 0.001;
  const piatto = o => o.userData.t && Stanze.TIPI[o.userData.t].piatto;
  function libero(o, p) {
    if (piatto(o)) return true;
    const A = pezzi(o, p), su = o.userData.su === 'mobile';
    if (!su && !MOB.via && A.some(a => urta(a, [MOB_X0, MOB_X1, 0, MOB.H, MOB_Z0 - 0.02, MOB_Z1]))) return false;
    return !arOgg.concat(ARR).some(b => b !== o && b.visible && !piatto(b) && pezzi(b, b.position).some(q => A.some(a => urta(a, q))));
  }
  const rayAR = new T.Raycaster(), ptr = new T.Vector2();
  function suOggetto(e) {
    const r = ren.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    rayAR.setFromCamera(ptr, cam);
    const h = rayAR.intersectObjects(arOgg.concat(ARR, mobG).filter(o => o && o.visible && !(o.userData.corpo && !o.userData.corpo.visible)), true).find(h => h.object.isMesh && h.object.visible); if (!h) return null;
    let o = h.object; while (o && !arOgg.includes(o) && !ARR.includes(o) && o !== mobG) o = o.parent; if (o) o.userData.presa = h.point.y; return o;
  }
  // parete, pavimento o soffitto sotto il dito (dopo suOggetto, che punta già il raggio)
  function suFaccia() { const h = grpFisso && rayAR.intersectObject(grpFisso.children[0], true).find(h => h.object.isMesh); return (h && h.object.userData.faccia) || ''; }
  function puntoPiano(y) { const pl = new T.Plane(new T.Vector3(0, 1, 0), -y), v = new T.Vector3(); return rayAR.ray.intersectPlane(pl, v) ? v : null; }
  let tocco = null;
  // un arredo appeso scorre sulla sua parete, in orizzontale e in altezza
  function trascinaMuro(dg) {
    const o = dg.o, u = o.userData, w = u.w, n = w === 'fondo' ? V3n(0, 0, 1) : w === 'davanti' ? V3n(0, 0, -1) : w === 'sx' ? V3n(1, 0, 0) : V3n(-1, 0, 0), h = rayAR.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(n, o.position), V3n(0, 0, 0)); if (!h) return;
    const a = w === 'fondo' || w === 'davanti' ? h.x : h.z - (ZF + stM.sP / 2); if (!dg.m) dg.m = [u.u - a, u.y - h.y];
    const prima = [u.u, u.y], v = [a + dg.m[0], h.y + dg.m[1]]; for (const [x, y] of [v, [v[0], prima[1]], [prima[0], v[1]], prima]) { const p = nelMuro(o, w, x, y); if (libero(o, p) || (x === prima[0] && y === prima[1])) { o.position.copy(p); break; } }
    cambiaIt(u.id, { w, u: u.u, y: Math.round(u.y * 1000) }); mettiSel(); render();
  }
  // il mobile scorre lungo il muro di fondo e porta con sé quello che ha sopra
  function trascinaMobile(x) {
    const l = stM.sL / 2 - MOB.L / 2 - 0.02, x1 = Math.max(-l, Math.min(l, x)), a = [x1 - MOB.L / 2, x1 + MOB.L / 2, 0, MOB.H, MOB_Z0, MOB_Z1], dx = x1 - MOB.x; if (!dx) return;
    const sopra = arOgg.filter(o => o.userData.su === 'mobile' && o.visible); if (arOgg.concat(ARR).some(b => b.visible && !piatto(b) && !sopra.includes(b) && pezzi(b, b.position).some(q => urta(a, q)))) return;
    if (sopra.some(o => { const p = o.position.clone(); p.x += dx; return pezzi(o, p).some(q => arOgg.concat(ARR).some(b => b.visible && !piatto(b) && !sopra.includes(b) && pezzi(b, b.position).some(k => urta(q, k)))); })) return;
    MOB.x = x1; bordiMob(); mobG.position.x = x1; sopra.forEach(o => { o.position.x += dx; }); Object.values(arPos).forEach(q => { if (q.su === 'mobile') q.x += dx; });
    S.arMis = Object.assign({}, S.arMis, { mX: x1 }); stFatta = chiaveSt(); mettiSel(); render();
  }
  box.addEventListener('pointerdown', e => {
    if (S.vista3 !== 'ar' || e.target !== ren.domElement) return;
    if (document.activeElement && pan.contains(document.activeElement)) document.activeElement.blur();
    const o = suOggetto(e); tocco = { id: o ? o.userData.id : suFaccia(), x: e.clientX, y: e.clientY, p: e.pointerId }; if (!e.isPrimary) { tocco = null; return; } if (!o) return;
    // casse e amplificatore si trascinano subito; gli arredi dopo averli toccati, così la stanza si gira anche col dito sul divano
    if ((o.userData.tipo === 'arredo' || o.userData.tipo === 'mobile') && arSel !== o.userData.id) return;
    const y = o.userData.presa, p = puntoPiano(y); if (!p) return;
    arDrag = { o, off: o.position.clone().sub(p), y, id: e.pointerId }; ctl.enabled = false; e.stopPropagation();
    try { ren.domElement.setPointerCapture(e.pointerId); } catch (er) {}
    box.style.cursor = 'grabbing';
  }, true);
  box.addEventListener('pointermove', e => {
    if (S.vista3 !== 'ar') return;
    if (!arDrag && e.target !== ren.domElement) return;
    if (tocco && Math.hypot(e.clientX - tocco.x, e.clientY - tocco.y) > 7) tocco = null;
    if (!arDrag) { if (e.pointerType === 'mouse' && !e.buttons) box.style.cursor = suOggetto(e) ? 'grab' : ''; return; }
    if (tocco) { e.stopPropagation(); return; }
    const r = ren.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); rayAR.setFromCamera(ptr, cam);
    if (arDrag.o.userData.w) { trascinaMuro(arDrag); e.stopPropagation(); return; }
    const p = puntoPiano(arDrag.y); if (!p) return;
    if (arDrag.o === mobG) { trascinaMobile(p.x + arDrag.off.x); e.stopPropagation(); return; }
    const o = arDrag.o, n = dentro(o, p.add(arDrag.off)); n.y = o.position.y;
    // scivola lungo l'altro oggetto invece di fermarsi del tutto
    if (libero(o, n)) o.position.copy(n);
    else {
      const sx = o.position.clone(); sx.x = n.x; const sz = o.position.clone(); sz.z = n.z;
      if (libero(o, sx)) o.position.copy(sx); else if (libero(o, sz)) o.position.copy(sz);
      // avvicina fino a toccare l'altro oggetto
      let a = 0, b = 1; const p0 = o.position.clone(); for (let i = 0; i < 10; i++) { const m = (a + b) / 2; if (libero(o, p0.clone().lerp(n, m))) a = m; else b = m; } o.position.copy(p0.lerp(n, a));
    }
    mettiSel(); if (o.userData.tipo === 'arredo') cambiaIt(o.userData.id, { x: o.position.x, z: o.position.z, r: o.userData.r }); else arPos[o.userData.id] = { x: o.position.x, z: o.position.z, su: o.userData.su };
    render(); e.stopPropagation();
  }, true);
  const fine = e => { if (S.vista3 === 'ar' && tocco && e.type === 'pointerup' && tocco.p === e.pointerId) { const id = tocco.id; arMsg(''); if (id !== arSel) arSeleziona(id); else if (eSup(id)) arSeleziona(''); } const mosso = !tocco; tocco = null; if (!arDrag) return; if (mosso) { salva(); arInfo(); } arDrag = null; ctl.enabled = true; box.style.cursor = ''; e.stopPropagation(); };
  box.addEventListener('pointerup', fine, true); box.addEventListener('pointercancel', fine, true);
  function vistaAR(tutta) {
    // abbastanza lontano da vedere il mobile e tutti gli oggetti (o tutta la stanza), sopra lo schienale del divano
    let hw = MOB.L / 2 + 0.25; arOgg.forEach(o => { if (o.visible) hw = Math.max(hw, Math.abs(o.position.x - MOB.x) + o.userData.dim.x / 2 + 0.2); }); if (tutta) hw = Math.max(hw, STANZA.x1 + 0.05);
    const hf = Math.atan(Math.tan(cam.fov * Math.PI / 360) * Math.min(1.6, cam.aspect || 1)); let d = Math.max(3, hw / Math.tan(hf) + (tutta ? 0 : 0.6)), y = 0.9 + 0.12 * d;
    ARR.forEach(o => { if (!o.visible || o.position.z < 1) return; const u = o.userData.dim; if (o.userData.w || piatto(o)) return; if (Math.abs(o.position.x - MOB.x) > 1.6) return; d = Math.max(d, o.position.z + u.z / 2 + 1.9); y = Math.max(y, 1.25 + 0.17 * d); });
    if (d < STANZA.z1) y = Math.min(y, STANZA.H - 0.15);
    cam.position.set(MOB.x * (tutta ? 0 : 1) + 0.12 * d, y, d); ctl.target.set(MOB.x * (tutta ? 0 : 1), Math.min(1, 0.55 + MOB.H * 0.3), 0.2); ctl.update(); }

  // ---- Spostare gli oggetti a mano nell'AR: dito, assi X Y Z, giri e ostacoli ----
  // Ogni oggetto ha centro c, giro q e mezze misure h; "sotto" è l'altezza del suo punto più basso.
  const V3n = (x, y, z) => new T.Vector3(x, y, z);
  const assiDi = q => [V3n(1, 0, 0), V3n(0, 1, 0), V3n(0, 0, 1)].map(v => v.applyQuaternion(q));
  const mezzaAlt = (h, q) => { const a = assiDi(q); return Math.abs(a[0].y) * h.x + Math.abs(a[1].y) * h.y + Math.abs(a[2].y) * h.z; };
  // due scatole girate si toccano? (assi separatori)
  function scatoleToccano(c1, q1, h1, c2, q2, h2) {
    const A = assiDi(q1), B = assiDi(q2), H1 = h1.toArray(), H2 = h2.toArray(), d = c2.clone().sub(c1), L = [...A, ...B];
    A.forEach(a => B.forEach(b => { const x = a.clone().cross(b); if (x.lengthSq() > 1e-6) L.push(x.normalize()); }));
    return L.every(l => {
      let r = 0; A.forEach((a, i) => { r += Math.abs(a.dot(l)) * H1[i]; }); B.forEach((b, i) => { r += Math.abs(b.dot(l)) * H2[i]; });
      return Math.abs(d.dot(l)) < r - 0.002;
    });
  }
  // punto dell'asse (p + t·v) più vicino al raggio
  function sulAsse(ray, p, v) {
    const w = ray.origin.clone().sub(p), b = v.dot(ray.direction), k = 1 - b * b;
    return k < 0.01 ? null : (w.dot(v) - b * w.dot(ray.direction)) / k;
  }
  const COL_ASSI = [0xff4a3a, 0x5ccf4a, 0x3d8bff];
  // maniglie disegnate sopra a tutto: tre frecce per spostare o tre anelli per girare
  function creaManiglie() {
    const g = new T.Group(), prese = [], gruppi = { sposta: new T.Group(), gira: new T.Group() };
    const giri = [new T.Euler(0, 0, -Math.PI / 2), new T.Euler(0, 0, 0), new T.Euler(Math.PI / 2, 0, 0)];
    const giriAnello = [new T.Euler(0, Math.PI / 2, 0), new T.Euler(Math.PI / 2, 0, 0), new T.Euler(0, 0, 0)];
    COL_ASSI.forEach((col, i) => {
      const mat = new T.MeshBasicMaterial({ color: col, depthTest: false, transparent: true }), nulla = new T.MeshBasicMaterial({ visible: false });
      const f = new T.Group(); f.rotation.copy(giri[i]);
      const asta = new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.86, 12), mat); asta.position.y = 0.43;
      const punta = new T.Mesh(new T.ConeGeometry(0.075, 0.2, 20), mat); punta.position.y = 0.95;
      const presa = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 1, 8), nulla); presa.position.y = 0.62; presa.userData.presaAsse = { i, modo: 'sposta' };
      const let1 = scritta('XYZ'[i], 0.16); let1.position.y = 1.18; let1.renderOrder = 21; f.add(asta, punta, presa, let1); gruppi.sposta.add(f);
      const a = new T.Group(); a.rotation.copy(giriAnello[i]);
      const an = new T.Mesh(new T.TorusGeometry(0.9, 0.022, 10, 72), mat), pr = new T.Mesh(new T.TorusGeometry(0.9, 0.12, 6, 40), nulla); pr.userData.presaAsse = { i, modo: 'gira' };
      a.add(an, pr); gruppi.gira.add(a);
      prese.push(presa, pr); [asta, punta, an].forEach(m => { m.renderOrder = 20; });
    });
    g.add(gruppi.sposta, gruppi.gira); g.visible = false;
    return { g, prese, gruppi };
  }
  // tutto quello che serve per muovere; riceve solo raggi, così non dipende dalla fotocamera
  function creaMano(sc, ogg) {
    const man = creaManiglie(); sc.add(man.g);
    const cornice = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1, 1, 1)), new T.LineBasicMaterial({ color: 0xff6a1a })); cornice.visible = false; sc.add(cornice);
    const rc = new T.Raycaster();
    const M = { modo: '', presa: null, punti: [], ostacoli: true, piano: -Infinity, appoggi: [], contro: '', man, cornice };
    const stato = o => o.userData;
    const sotto = (o, c, q) => (c || stato(o).c).y - mezzaAlt(stato(o).h, q || stato(o).q);
    M.sotto = sotto;
    M.libero = o => !blocco(o, stato(o).c, stato(o).q, { gia: [], veri: 8 });
    M.applica = o => { const u = stato(o); o.quaternion.copy(u.q); o.position.copy(u.c).sub(V3n(0, u.h.y, 0).applyQuaternion(u.q)); };
    ogg.forEach(o => { const u = stato(o); u.h = V3n(u.dim.x / 2, u.dim.y / 2, u.dim.z / 2); u.q = new T.Quaternion(); u.c = V3n(0, 0, 0); u.ang = 0; });
    M.metti = (o, p, ang) => { const u = stato(o); u.ang = ang; u.q.setFromAxisAngle(V3n(0, 1, 0), ang); u.c.copy(p); u.c.y += u.h.y; u.posato = true; o.visible = true; M.applica(o); M.appoggio(p.y); };
    M.appoggio = y => { M.piano = Math.min(M.piano === -Infinity ? y : M.piano, y); if (!M.appoggi.some(a => Math.abs(a - y) < 0.015)) M.appoggi.push(y); };
    // quanti punti veri della stanza cadono dentro la scatola; il fondo è rialzato perché il pavimento non conti
    function dentroVeri(o, c, q, punti) {
      const h = stato(o).h, inv = q.clone().invert(), mg = Math.min(0.04, Math.min(h.x, h.y, h.z) * 0.4), y0 = sotto(o, c, q) + Math.min(0.06, h.y * 0.8), v = V3n(0, 0, 0);
      let n = 0;
      for (const p of punti || M.punti) { if (p.y < y0) continue; v.copy(p).sub(c).applyQuaternion(inv); if (Math.abs(v.x) < h.x - mg && Math.abs(v.y) < h.y - mg && Math.abs(v.z) < h.z - mg) n++; }
      return n;
    }
    // cosa impedisce questa posizione? '' = libera. Se due oggetti si toccavano già, si possono allontanare.
    function blocco(o, c, q, base) {
      const u = stato(o);
      if (sotto(o, c, q) < M.piano - 0.002) return 'il pavimento';
      const b = ogg.find(b => b !== o && b.visible && !base.gia.includes(b) && scatoleToccano(c, q, u.h, stato(b).c, stato(b).q, stato(b).h));
      if (b) return (b.userData.id === 'amp' ? 'l\'' : 'la ') + nomeOgg(b.userData.id);
      if (M.ostacoli && M.punti.length && dentroVeri(o, c, q, base.vicini) > base.veri) return 'un muro o un mobile vero';
      return '';
    }
    const partenza = o => { const u = stato(o); return { gia: ogg.filter(b => b !== o && b.visible && scatoleToccano(u.c, u.q, u.h, stato(b).c, stato(b).q, stato(b).h)), veri: Math.max(8, dentroVeri(o, u.c, u.q) * 1.1) }; };
    // va verso la meta a passi di 2 cm (o 3°) e si ferma appena prima di quello che incontra
    function vai(o, c1, q1, base, appoggio) { // appoggio: altezza del punto più basso da tenere mentre gira
      const u = stato(o), c0 = u.c.clone(), q0 = u.q.clone();
      const n = Math.min(150, Math.max(1, Math.ceil(Math.max(c0.distanceTo(c1) / 0.02, q0.angleTo(q1) / 0.052))));
      const rag = c0.distanceTo(c1) + u.h.length() + 0.1; base.vicini = M.punti.filter(p => p.distanceTo(c0) < rag); // solo i punti sul percorso
      const a = t => { const c = c0.clone().lerp(c1, t), q = q0.clone().slerp(q1, t); if (appoggio !== undefined) c.y = appoggio + mezzaAlt(u.h, q); return [c, q]; };
      let ok = 0, contro = '';
      for (let i = 1; i <= n; i++) {
        contro = blocco(o, ...a(i / n), base);
        if (contro) { let x = ok, y = i / n; for (let k = 0; k < 5; k++) { const m = (x + y) / 2; if (blocco(o, ...a(m), base)) y = m; else x = m; } ok = x; break; }
        ok = i / n;
      }
      const [c, q] = a(ok); u.c.copy(c); u.q.copy(q); M.applica(o); return contro;
    }
    M.gira = (o, asse, ang, base) => { // gira attorno al centro tenendo lo stesso appoggio
      const u = stato(o), y = sotto(o), q = new T.Quaternion().setFromAxisAngle(asse, ang).multiply(u.q), c = u.c.clone(); c.y = y + mezzaAlt(u.h, q);
      return vai(o, c, q, base || partenza(o), y);
    };
    M.raddrizza = o => { const u = stato(o), y = sotto(o), q = new T.Quaternion().setFromAxisAngle(V3n(0, 1, 0), u.ang), c = u.c.clone(); c.y = y + u.h.y; M.contro = vai(o, c, q, partenza(o), y); };
    M.ruotaY = (o, a) => { const q0 = stato(o).q.clone(); M.contro = M.gira(o, V3n(0, 1, 0), a); stato(o).ang += Math.sign(a) * q0.angleTo(stato(o).q); };
    // quale oggetto c'è sotto il dito
    M.sotDito = ray => {
      let best = null;
      ogg.forEach(o => { if (!o.visible) return; const u = stato(o), inv = u.q.clone().invert();
        const r = new T.Ray(ray.origin.clone().sub(u.c).applyQuaternion(inv), ray.direction.clone().applyQuaternion(inv)), p = V3n(0, 0, 0);
        if (!r.intersectBox(new T.Box3(u.h.clone().negate(), u.h.clone()), p)) return;
        const d = p.distanceTo(r.origin); if (!best || d < best.d) best = { o, d, p: p.applyQuaternion(u.q).add(u.c) }; });
      return best;
    };
    const assiMan = o => assiDi(new T.Quaternion().setFromAxisAngle(V3n(0, 1, 0), stato(o).ang));
    // dito giù: prima le maniglie dell'oggetto scelto, poi gli oggetti
    M.giu = (ray, scelto) => {
      M.contro = '';
      if (M.modo && scelto && scelto.visible) {
        M.aggiorna(scelto, ray.origin); man.g.updateMatrixWorld(true); rc.ray.copy(ray); rc.near = 0; rc.far = 50;
        const hh = rc.intersectObjects(man.prese.filter(p => p.userData.presaAsse.modo === M.modo), false);
        const h = M.modo === 'gira' && hh.find(x => x.object.userData.presaAsse.i === 1) || hh[0]; // dove gli anelli si incrociano vince il verde, il più usato
        if (h) {
          const u = stato(scelto), i = h.object.userData.presaAsse.i, v = assiMan(scelto)[i], base = partenza(scelto);
          if (M.modo === 'sposta') { const t = sulAsse(ray, u.c, v); if (t === null) return null; M.presa = { tipo: 'asse', o: scelto, i, v, t0: t, c0: u.c.clone(), base }; }
          else {
            const r = h.point.clone().sub(u.c); r.addScaledVector(v, -r.dot(v)); const tg = v.clone().cross(r).normalize();
            const piatto = Math.abs(v.dot(ray.direction)) > 0.35; // anello visto di taglio: si segue la tangente
            M.presa = { tipo: 'giro', o: scelto, i, v, r0: r, tg, p0: u.c.clone().add(r), c: u.c.clone(), piatto, q0: u.q.clone(), ang0: u.ang, y0: sotto(scelto), base, gradi: 0 };
          }
          return scelto;
        }
      }
      const s = M.sotDito(ray); if (!s) return null;
      M.presa = { tipo: 'mano', o: s.o, p0: s.p, c0: stato(s.o).c.clone(), base: partenza(s.o) };
      return s.o;
    };
    M.muovi = ray => {
      const k = M.presa; if (!k) return; const o = k.o, u = stato(o); let contro = '';
      if (k.tipo === 'mano') {
        const pl = new T.Plane(V3n(0, 1, 0), -k.p0.y), p = V3n(0, 0, 0); if (!ray.intersectPlane(pl, p) || p.distanceTo(ray.origin) > 6) return;
        const c = k.c0.clone().add(p).sub(k.p0); c.y = u.c.y;
        contro = vai(o, c, u.q, k.base);
        if (contro) ['x', 'z'].forEach(a => { const s = u.c.clone(); s[a] = c[a]; vai(o, s, u.q, k.base); }); // scivola lungo l'ostacolo
      } else if (k.tipo === 'asse') {
        const t = sulAsse(ray, k.c0, k.v); if (t === null || Math.abs(t - k.t0) > 8) return;
        const c = k.c0.clone().addScaledVector(k.v, t - k.t0);
        if (k.i === 1) { // in altezza si aggancia al pavimento, ai piani già usati e sopra gli altri oggetti
          const m = mezzaAlt(u.h, u.q), y = c.y - m, piani = [...M.appoggi, ...ogg.filter(b => b !== o && b.visible).map(b => stato(b).c.y + mezzaAlt(stato(b).h, stato(b).q))];
          const a = piani.find(a => Math.abs(a - y) < 0.025); if (a !== undefined) c.y = a + m;
          c.y = Math.max(c.y, M.piano + m);
        }
        contro = vai(o, c, u.q, k.base);
      } else {
        let a;
        if (k.piatto) { const p = V3n(0, 0, 0); if (!ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(k.v, k.c), p)) return; const r = p.sub(k.c); a = Math.atan2(k.r0.clone().cross(r).dot(k.v), k.r0.dot(r)); }
        else { const t = sulAsse(ray, k.p0, k.tg); if (t === null) return; a = t / k.r0.length(); }
        const g90 = Math.round(a / (Math.PI / 2)) * Math.PI / 2; if (Math.abs(a - g90) < 0.07) a = g90; // aggancio a 0°, 90°, 180°
        let da = a - k.gradi; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
        const q0 = u.q.clone(); contro = M.gira(o, k.v, da, k.base);
        const fatto = Math.sign(da) * q0.angleTo(u.q); k.gradi += fatto; if (k.i === 1) u.ang = k.ang0 + k.gradi;
      }
      M.contro = contro;
    };
    M.su = () => { M.presa = null; M.contro = ''; };
    M.testo = () => {
      const k = M.presa; if (!k) return ''; const u = stato(k.o), cm = v => (v >= 0 ? '+' : '−') + Math.abs(Math.round(v * 100)) + ' cm';
      const alt = M.piano > -Infinity ? `, a ${Math.max(0, Math.round((sotto(k.o) - M.piano) * 100))} cm da terra` : '';
      const n = nomeOgg(k.o.userData.id), N = n[0].toUpperCase() + n.slice(1);
      const t = k.tipo === 'giro' ? `${N}: ${'XYZ'[k.i]} ${Math.round(k.gradi * 180 / Math.PI)}°` : k.tipo === 'asse' ? `${N}: ${'XYZ'[k.i]} ${cm(u.c.clone().sub(k.c0).dot(k.v))}${alt}` : `${N}: spostata di ${Math.round(u.c.distanceTo(k.c0) * 100)} cm`.replace(/^(Amplificatore.*)spostata/, '$1spostato');
      return t + (M.contro ? `. Fermo: c'è ${M.contro}.` : '');
    };
    // cornice e maniglie seguono l'oggetto scelto; le maniglie restano grandi uguali sullo schermo
    M.aggiorna = (o, occhio) => {
      const si = !!(o && o.visible); cornice.visible = si && !S.arEspl; man.g.visible = si && !!M.modo; if (!si) return;
      const u = stato(o); cornice.position.copy(u.c); cornice.quaternion.copy(u.q); cornice.scale.copy(u.h).multiplyScalar(2.02); cornice.material.color.set(M.contro ? 0xff2020 : 0xff6a1a);
      man.gruppi.sposta.visible = M.modo === 'sposta'; man.gruppi.gira.visible = M.modo === 'gira';
      man.g.position.copy(u.c); man.g.quaternion.setFromAxisAngle(V3n(0, 1, 0), u.ang); man.g.scale.setScalar(Math.max(0.12, Math.min(1.2, u.c.distanceTo(occhio) * 0.17)));
    };
    return M;
  }
  // memoria della stanza: cubetti di 5 cm visti dalla profondità della fotocamera (dove il telefono la dà).
  // Contano quelli visti almeno 3 volte; si cancellano se ora la fotocamera ci vede attraverso.
  function vediStanza(frame, vista, mappa) {
    const di = frame.getDepthInformation(vista); if (!di) return null;
    const P = vista.projectionMatrix, mt = new T.Matrix4().fromArray(vista.transform.matrix), inv = mt.clone().invert(), v = V3n(0, 0, 0);
    mappa.forEach((q, k) => {
      v.copy(q.p).applyMatrix4(inv); if (v.z > -0.2) return;
      const x = (v.x * P[0] / -v.z - P[8] + 1) / 2, y = (1 - v.y * P[5] / -v.z + P[9]) / 2;
      if (x > 0.02 && x < 0.98 && y > 0.02 && y < 0.98 && di.getDepthInMeters(x, y) > -v.z + 0.2 - v.z * 0.05) mappa.delete(k);
    });
    for (let i = 0; i < 36; i++) for (let j = 0; j < 56; j++) {
      const x = (i + 0.5) / 36, y = (j + 0.5) / 56, d = di.getDepthInMeters(x, y); if (!(d > 0.2 && d < 5)) continue;
      const p = V3n((x * 2 - 1 + P[8]) / P[0] * d, (1 - y * 2 + P[9]) / P[5] * d, -d).applyMatrix4(mt), k = [p.x, p.y, p.z].map(a => Math.round(a / 0.05)).join();
      const q = mappa.get(k); if (q) { q.n++; q.p.lerp(p, 0.3); } else if (mappa.size < 15000) mappa.set(k, { p, n: 1 });
    }
    return [...mappa.values()].filter(q => q.n >= 3).map(q => q.p);
  }
  // ---- AR vera con la fotocamera (WebXR, Chrome su Android) ----
  let xr = null;
  function arMsg(t) { const m = $('arMsg'); if (m) { m.textContent = t; m.hidden = !t; } }
  async function avviaAR() {
    if (!window.isSecureContext) return arMsg('La fotocamera funziona solo con una pagina sicura (https): apri l\'app pubblica.');
    // la sessione va chiesta subito, nel tocco: se prima si aspetta altro Chrome può rifiutarla
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!navigator.xr) {
      if (ios) return quickLook();
      return arMsg(inClaude() ? 'Dentro Claude la fotocamera per l\'AR è bloccata. Apri l\'app pubblica (eyecontrol.github.io/progettista-casse) in Chrome sul telefono Android e tocca di nuovo "Avvia AR".' : 'Questo browser non ha l\'AR. Se hai aperto il link dall\'app Claude o da un\'altra app, tocca ⋮ e scegli "Apri in Chrome", poi riprova. Serve un telefono Android con "Google Play Services per AR" (si installa dal Play Store), oppure Safari su iPhone o iPad. Intanto puoi usare la stanza virtuale.');
    }
    if (arSporco) arCostruisci();
    const ov = $('arOverlay'); ov.hidden = false;
    let s;
    const base = { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: ov } };
    try {
      // con la profondità l'app riconosce muri e mobili; dove non c'è si riprova senza
      try { s = await navigator.xr.requestSession('immersive-ar', Object.assign({}, base, { optionalFeatures: ['dom-overlay', 'depth-sensing'], depthSensing: { usagePreference: ['cpu-optimized'], dataFormatPreference: ['luminance-alpha', 'float32'] } })); }
      catch (e) { if (e && e.name === 'NotAllowedError') throw e; s = await navigator.xr.requestSession('immersive-ar', base); }
    } catch (e) {
      ov.hidden = true; if (ios) return quickLook();
      return arMsg('L\'AR non parte su questo telefono (' + (e && e.name || '') + ': ' + (e && e.message || e) + '). Cose da controllare: 1) apri l\'app in Chrome vero (dal menu ⋮ "Apri in Chrome", non dentro Claude o un\'altra app); 2) installa o aggiorna "Google Play Services per AR" dal Play Store; 3) dai a Chrome il permesso della fotocamera. Intanto puoi usare la stanza virtuale.'); }
    arMsg('');
    const rx = new T.WebGLRenderer({ antialias: true, alpha: true }); rx.setPixelRatio(devicePixelRatio || 1); rx.setSize(innerWidth, innerHeight); Reale.renderer(rx); rx.xr.enabled = true; rx.xr.setReferenceSpaceType('local');
    const sc = new T.Scene(), cx = new T.PerspectiveCamera(70, innerWidth / innerHeight, 0.01, 30);
    try { sc.environment = Reale.ambiente(rx, 'stanza'); } catch (e) {} sc.add(new T.HemisphereLight(0xffffff, 0x777766, 0.35)); const dl = new T.DirectionalLight(0xffffff, 0.6); dl.position.set(1, 3, 2); sc.add(dl);
    const ret = new T.Mesh(new T.RingGeometry(0.06, 0.08, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xff6a1a })); ret.matrixAutoUpdate = false; ret.visible = false; sc.add(ret);
    // oggetti nuovi per la sessione, ognuno con il suo posto
    const tutti = arOgg.slice(), prima = tutti.find(o => o.userData.tipo === 'casse');
    if (prima) for (let i = quanteCasse(); i < (AMPV && AMPV.sel ? AMPV.max : 0); i++) { const o = prima.clone(true); o.userData = { id: ID_CASSE[i], tipo: 'casse', dim: prima.userData.dim }; tutti.push(o); }
    const ogg = tutti.map(o => { const c = o.clone(true); c.userData = { id: o.userData.id, tipo: o.userData.tipo, dim: o.userData.dim, posato: false }; c.visible = false; sc.add(c); return c; });
    await rx.xr.setSession(s);
    const vs = await s.requestReferenceSpace('viewer'); const hs = await s.requestHitTestSource({ space: vs });
    let ht = null; try { ht = await s.requestHitTestSourceForTransientInput({ profile: 'generic-touchscreen' }); } catch (e) {}
    arEsplodi(ogg);
    const mano = creaMano(sc, ogg);
    xr = { s, rx, sc, cx, ret, ogg, sel: 'tutto', hs, mano, veri: null };
    aggiornaBarraXR();
    const aiuto = t => { const el = ov.querySelector('.arAiuto'); if (el.textContent !== t) el.textContent = t; };
    const INIZIO = 'Inquadra il pavimento o il mobile e muovi piano il telefono: quando compare il cerchio arancione tocca lo schermo per posare.';
    aiuto(INIZIO);
    const occhio = () => V3n(0, 0, 0).setFromMatrixPosition(cx.matrixWorld);
    const verso = p => { const c = occhio(); return Math.atan2(c.x - p.x, c.z - p.z); };
    const visibile = xrAcceso;
    // tocco su un punto vuoto: posa lì quello che è scelto
    function posa(p) {
      const ang = verso(p), dx = V3n(Math.cos(ang), 0, -Math.sin(ang)), vis = ogg.filter(visibile);
      if (xr.sel === 'tutto') { // casse ai lati e amplificatore in mezzo, come sul mobile
        const amp = vis.find(o => o.userData.tipo === 'amp'), cs = vis.filter(o => o.userData.tipo === 'casse');
        const wA = amp ? amp.userData.dim.x : 0, wC = cs.length ? cs[0].userData.dim.x : 0, sep = Math.max(0.6, wA / 2 + wC / 2 + 0.15);
        if (amp) mano.metti(amp, p, ang);
        if (cs.length === 1) mano.metti(cs[0], amp ? p.clone().addScaledVector(dx, sep) : p, ang);
        else cs.forEach((o, i) => mano.metti(o, p.clone().addScaledVector(dx, (i % 2 ? 1 : -1) * (sep + (i >> 1) * (wC + 0.1))), ang)); // a coppie, sempre più esterne
      } else { const o = ogg.find(o => o.userData.id === xr.sel); if (o && visibile(o)) mano.metti(o, p, ang); }
    }
    // il dito arriva come raggio nella stanza: giù, trascina, su
    let dito = null;
    const raggio = (frame, src) => { const ps = frame.getPose(src.targetRaySpace, rx.xr.getReferenceSpace()); if (!ps) return null; const m = new T.Matrix4().fromArray(ps.transform.matrix); return new T.Ray(V3n(0, 0, 0).setFromMatrixPosition(m), V3n(0, 0, -1).transformDirection(m)); };
    s.addEventListener('selectstart', e => {
      if (dito) return; const ray = raggio(e.frame, e.inputSource); if (!ray) return;
      dito = { src: e.inputSource, r0: ray, t0: performance.now(), mosso: false, colpo: null };
      const o = mano.giu(ray, xrScelto()); if (o) { dito.o = o; if (xr.sel !== o.userData.id) { xr.sel = o.userData.id; aggiornaBarraXR(); } }
    });
    s.addEventListener('selectend', e => {
      if (!dito || e.inputSource !== dito.src) return; const d = dito; dito = null; mano.su();
      if (d.o || d.mosso || performance.now() - d.t0 > 700 || mano.modo) return; // con gli assi accesi un tocco a vuoto non sposta niente
      const posati = ogg.some(o => o.userData.posato);
      const p = posati && d.colpo ? d.colpo : ret.visible ? V3n(0, 0, 0).setFromMatrixPosition(ret.matrix) : null; if (p) posa(p);
    });
    s.addEventListener('end', () => { try { hs.cancel(); } catch (e) {} try { ht && ht.cancel(); } catch (e) {} rx.setAnimationLoop(null); rx.dispose(); xr = null; ov.hidden = true; });
    // solo superfici orizzontali: un muro non regge una cassa
    const suPiano = (hits, ref) => { for (const h of hits) { const ps = h.getPose(ref); if (ps && ps.transform.matrix[5] > 0.8) return ps.transform.matrix; } return null; };
    let tVeri = 0; const mappa = new Map();
    rx.setAnimationLoop((t, frame) => {
      if (!frame || !xr) return;
      const ref = rx.xr.getReferenceSpace(), m = suPiano(frame.getHitTestResults(hs), ref), posati = ogg.some(o => o.userData.posato);
      if (m) { ret.matrix.fromArray(m); mano.appoggio(m[13]); }
      ret.visible = !!m && !posati;
      if (t - tVeri > 250 && xr.veri !== false && mano.ostacoli) { // mentre si inquadra, impara dove sono muri e mobili
        tVeri = t;
        try { const vp = frame.getViewerPose(ref), pt = vp && vediStanza(frame, vp.views[0], mappa); if (pt) { mano.punti = pt; xr.veri = true; } } catch (e) { xr.veri = false; mano.punti = []; aggiornaBarraXR(); }
      }
      if (dito) {
        if (ht) frame.getHitTestResultsForTransientInput(ht).forEach(r => { if (r.inputSource !== dito.src) return; const q = suPiano(r.results, ref); dito.colpo = q ? V3n(q[12], q[13], q[14]) : null; });
        const ray = raggio(frame, dito.src);
        if (ray) { if (!dito.mosso && ray.direction.angleTo(dito.r0.direction) > 0.02) dito.mosso = true; if (dito.mosso) mano.muovi(ray); }
      }
      const sc1 = xrScelto(); mano.aggiorna(sc1, occhio());
      if (!posati) aiuto(INIZIO);
      else aiuto(dito && dito.mosso && mano.testo() || (mano.modo === 'sposta' ? 'Trascina una freccia: X destra e sinistra, Y su e giù, Z avanti e indietro.' : mano.modo === 'gira' ? 'Trascina un anello: verde gira su se stessa, rosso e blu la inclinano. Si aggancia a 90°.' : 'Trascina una cassa o l\'amplificatore con il dito. Per metterli sopra un mobile, scegli quale e tocca il piano del mobile.') + (mano.contro ? ` Fermo: c'è ${mano.contro}.` : ''));
      rx.render(sc, cx);
    });
    window.__xr = () => xr;
  }
  const xrAcceso = o => (o.userData.tipo === 'amp' ? S.arAmp !== false : S.arCasse !== false && ID_CASSE.indexOf(o.userData.id) < quanteCasse());
  // cambiato il numero durante l'AR: le casse nuove compaiono accanto alle altre, sullo stesso piano
  function xrNumero() {
    const M = xr.mano, posate = xr.ogg.filter(o => o.userData.posato && o.userData.tipo === 'casse' && xrAcceso(o));
    if (posate.length) xr.ogg.filter(o => xrAcceso(o) && !o.userData.posato).forEach(o => {
      const v = posate[0].userData, dx = V3n(Math.cos(v.ang), 0, -Math.sin(v.ang)), y = M.sotto(posate[0]);
      for (let k = 1; k < 40; k++) { // prova a destra e a sinistra, sempre più lontano
        const p = v.c.clone().addScaledVector(dx, (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (o.userData.dim.x + 0.1)); p.y = y; M.metti(o, p, v.ang);
        if (M.libero(o)) break;
      }
      posate.push(o);
    });
    if (xr.sel !== 'tutto' && !xrAcceso(xr.ogg.find(o => o.userData.id === xr.sel) || xr.ogg[0])) xr.sel = 'tutto';
    aggiornaBarraXR();
  }
  const xrScelto = () => xr && xr.sel !== 'tutto' ? xr.ogg.find(o => o.userData.id === xr.sel) : null;
  function aggiornaBarraXR() {
    if (!xr) return;
    const ov = $('arOverlay'); xr.scheda = xr.scheda || 'muovi';
    const nQ = quanteCasse(), BR = id => id === 'amp' ? 'Ampli' : nQ === 1 ? 'Cassa' : nQ === 2 ? (id === 'cs' ? 'Cassa sx' : 'Cassa dx') : (nQ > 3 ? 'C' : 'Cassa ') + (ID_CASSE.indexOf(id) + 1);
    $('arSelR').innerHTML = `<button type="button" data-arsel="tutto">Tutto</button>` + xr.ogg.filter(o => o.userData.tipo === 'amp' || ID_CASSE.indexOf(o.userData.id) < nQ).sort((a, b) => (a.userData.id === 'amp') - (b.userData.id === 'amp')).map(o => `<button type="button" data-arsel="${o.userData.id}">${BR(o.userData.id)}</button>`).join('');
    const mx = AMPV && AMPV.sel ? AMPV.max : nQ; $('arNx').textContent = `${nQ} ${nQ === 1 ? 'cassa' : 'casse'} (max ${mx})`;
    ov.querySelector('[data-arfai="meno"]').disabled = nQ <= 1; ov.querySelector('[data-arfai="piu"]').disabled = nQ >= mx;
    ov.querySelectorAll('[data-arscheda]').forEach(b => b.setAttribute('aria-pressed', b.dataset.arscheda === xr.scheda));
    ov.querySelectorAll('[data-arpan]').forEach(p => { p.hidden = p.dataset.arpan !== xr.scheda; });
    ov.querySelector('[data-arfai="esplodi"]').setAttribute('aria-pressed', !!S.arEspl); ov.querySelector('[data-arfai="esplodi"]').textContent = S.arEspl ? 'Esploso acceso' : 'Esploso spento';
    ov.querySelector('#arK').value = arK();
    ov.querySelectorAll('[data-arvis]').forEach(b => b.setAttribute('aria-pressed', S.vis[b.dataset.arvis] !== false));
    ov.querySelectorAll('[data-arsel]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.arsel === xr.sel); });
    ov.querySelector('[data-artog="casse"]').setAttribute('aria-pressed', S.arCasse !== false);
    ov.querySelector('[data-artog="amp"]').setAttribute('aria-pressed', S.arAmp !== false);
    xr.ogg.forEach(o => { o.visible = !!o.userData.posato && xrAcceso(o); });
    ov.querySelectorAll('[data-armodo]').forEach(b => b.setAttribute('aria-pressed', b.dataset.armodo === xr.mano.modo));
    const os = ov.querySelector('[data-arfai="ostacoli"]'); os.setAttribute('aria-pressed', xr.mano.ostacoli && xr.veri !== false); os.disabled = xr.veri === false; os.textContent = xr.veri === false ? 'Muri: no' : 'Muri';
  }
  function inClaude() { try { return window.top !== window.self; } catch (e) { return true; } }
  // ---- iPhone e iPad: AR Quick Look con un file USDZ creato al volo ----
  const carica = src => new Promise((ok, no) => { if ([...document.scripts].some(s => s.src === src)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  async function quickLook() {
    if (arSporco) arCostruisci();
    arMsg('Preparo il modello per AR Quick Look…');
    try {
      await carica('lib/fflate.min.js');
      await carica('lib/USDZExporter.js');
      const g = new T.Group(); // la disposizione della stanza virtuale, senza la stanza
      arOgg.filter(o => o.visible).forEach(o => { const c = o.clone(true); c.position.y = 0; c.position.x = o.position.x; c.position.z = o.position.z - MOB.z; const via = []; c.traverse(q => { if (!q.visible) via.push(q); }); via.forEach(q => q.parent && q.parent.remove(q)); g.add(c); });
      const usdz = await new T.USDZExporter().parse(g);
      const url = URL.createObjectURL(new Blob([usdz], { type: 'model/vnd.usdz+zip' }));
      const a = document.createElement('a'); a.rel = 'ar'; a.href = url + '#allowsContentScaling=0'; a.appendChild(document.createElement('img')); document.body.append(a); a.click(); a.remove();
      arMsg('Se non si apre la fotocamera, apri l\'app pubblica in Safari (non dentro un\'altra app) e riprova.');
    } catch (e) { arMsg('Non riesco a creare il modello AR su questo dispositivo: ' + (e && e.message || e)); }
  }
  $('arOverlay').addEventListener('beforexrselect', e => { if (e.target.closest('.arBarra')) e.preventDefault(); });
  $('arOverlay').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !xr) return;
    if (b.dataset.arsel) xr.sel = b.dataset.arsel;
    if (b.dataset.artog === 'casse') { S.arCasse = S.arCasse === false; salva(); }
    if (b.dataset.artog === 'amp') { S.arAmp = S.arAmp === false; salva(); }
    if (b.dataset.arfai === 'ruota') { const o = xrScelto(); (o ? [o] : xr.ogg).filter(q => q.visible).forEach(q => xr.mano.ruotaY(q, Math.PI / 12)); }
    if (b.dataset.arfai === 'meno' || b.dataset.arfai === 'piu') { scegliCasse(quanteCasse() + (b.dataset.arfai === 'piu' ? 1 : -1)); xrNumero(); return; }
    if (b.dataset.arscheda) xr.scheda = b.dataset.arscheda;
    if (b.dataset.arfai === 'esplodi') { arAccendi(!S.arEspl); return; }
    if (b.dataset.arvis) { const k = b.dataset.arvis; S.vis = Object.assign({}, S.vis, { [k]: S.vis[k] === false }); salva(); aggiorna(); arMostra(); return; }
    if (b.dataset.arfai === 'dritta') { const o = xrScelto(); (o ? [o] : xr.ogg).filter(q => q.visible).forEach(q => xr.mano.raddrizza(q)); }
    if (b.dataset.arfai === 'ostacoli') { xr.mano.ostacoli = !xr.mano.ostacoli; }
    if (b.dataset.arfai === 'riduci') { const c = $('arOverlay').classList.toggle('ridotto'); b.textContent = c ? '▴ Mostra comandi' : '▾ Nascondi comandi'; return; }
    if (b.dataset.armodo) { // gli assi servono a un oggetto preciso: con "Tutto" si prende il primo visibile
      xr.mano.modo = xr.mano.modo === b.dataset.armodo ? '' : b.dataset.armodo; xr.mano.contro = '';
      if (xr.mano.modo && !xrScelto()) { const o = xr.ogg.find(o => o.visible); if (o) xr.sel = o.userData.id; }
    }
    if (b.dataset.arfai === 'esci') { xr.s.end(); return; }
    aggiornaBarraXR();
  });
  $('arK').addEventListener('input', e => arSetK(e.target.value));
  $('arVista').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.id === 'arAvvia') avviaAR();
    if (b.dataset.arst) { S.arSt = b.dataset.arst; salva(); arMsg(''); arCostruisci(); arInfo(); vistaAR(true); render(); return; }
    if (b.id === 'arIniz') { S.arIt = {}; S.arMis = {}; arPos = {}; S.arSu = {}; salva(); arMsg(''); arSel = ''; arCostruisci(); arInfo(); vistaAR(true); render(); return; }
    suTasto(e);
  });
  $('arVista').addEventListener('input', suCampo); $('arVista').addEventListener('change', suCampo);
  $('arVista').addEventListener('change', e => {
    if (e.target.id === 'arEspl') { arAccendi(e.target.checked); return; }
    if (e.target.dataset.vis) { S.vis = Object.assign({}, S.vis, { [e.target.dataset.vis]: e.target.checked }); salva(); aggiorna(); arMostra(); return; }
    if (e.target.id === 'arSera') { S.arSera = e.target.checked; salva(); luciStanza(); render(); return; }
    if (e.target.id === 'arCasse') S.arCasse = e.target.checked; else if (e.target.id === 'arAmp') S.arAmp = e.target.checked; else return;
    salva(); arVisibili(); render();
  });
  function arInfo() {
    const c = arOgg.find(o => o.userData.tipo === 'casse'), a = arOgg.find(o => o.userData.tipo === 'amp');
    const cm = v => Math.round(v * 100);
    const t = [];
    if (c) { const d = c.userData.dim; t.push(`${quanteCasse() === 1 ? 'Cassa' : `Casse (${quanteCasse()})`}: ${cm(d.x)} × ${cm(d.y)} × ${cm(d.z)} cm (L × A × P)`); }
    const Nome = id => { const n = nomeOgg(id); return n[0].toUpperCase() + n.slice(1); };
    $('arPosto').innerHTML = arOgg.map(o => { const u = o.userData, sp = u.dim.z - MOB.P, b = (su, t) => `<button type="button" data-di="${u.id}" data-arsu="${su}" aria-pressed="${u.su === su}">${t}</button>`;
      return `<div class="arRiga"><span>${Nome(u.id)}${u.su === 'mobile' && sp > 0.005 ? `<small>sporge davanti di ${cm(sp)} cm</small>` : ''}${u.nonEntra ? '<small>non c\'è posto in questa stanza</small>' : ''}</span><div class="seg">${b('mobile', 'Sul mobile')}${b('pavimento', 'A terra')}</div></div>`; }).join('');
    if (a) { const d = a.userData.dim, sel = AMPV && AMPV.sel && AMPV.sel.a; t.push(`Amplificatore${sel ? ' ' + sel.m + ' ' + sel.n : ''}: ${cm(d.x)} × ${cm(d.y)} × ${cm(d.z)} cm${sel && !sel.dim ? ' (misure stimate: il negozio non le dà)' : ''}`); }
    else t.push('Nessun amplificatore scelto: sceglilo nella vista "Amplificatore" e comparirà qui.');
    stanzaUI();
    $('arDati').innerHTML = t.map(x => `<li>${esc(x)}</li>`).join('');
    $('arCasse').checked = S.arCasse !== false; $('arAmp').checked = S.arAmp !== false; arComandi();
  }
  function arDopo() { arSporco = true; if (S.vista3 === 'ar') { arCostruisci(); arInfo(); render(); } }
  window.__ar = () => ({ ogg: arOgg, arr: ARR, STANZA, sel: arSel, suFaccia, pezzi, libero, urta, mobG, cam, MOB, ren, scAR, pick: (x, y) => { const o = suOggetto({ clientX: x, clientY: y }); return o && o.userData.id; } });
  window.__parti = () => parti;
  window.__partiXo = () => partiXo;
  return { costruisci: p => { try { costruisci(p); crossoverXo(DIST); arDopo(); } catch (e) { console.error(e); } }, finitura: () => { try { finitura(); } catch (e) { console.error(e); } },
    crossover: D => { try { crossoverXo(D); } catch (e) { console.error(e); } }, amp: V => { try { costruisciAmp(V); arDopo(); } catch (e) { console.error(e); } }, modo: () => { try { if (S.vista3 === 'xo') xoPrimo = true; if (S.vista3 === 'amp') ampPrimo = true; const q = inCassa() ? 'cassa' : S.vista3, stessa = q === ultimaV; ultimaV = q; modo(); if (!stessa) { vistaIniziale(); render(); } } catch (e) { console.error(e); } }, sel: r => { try { selXo(r); render(); } catch (e) {} } };
  } catch (e) { console.warn('V3', e && e.stack);
    const m = document.getElementById('v3dmsg') || document.createElement('div');
    m.id = 'v3dmsg'; m.textContent = 'Il 3D non è disponibile su questo dispositivo: tutti i calcoli e i disegni funzionano lo stesso.';
    if (!m.parentNode) $('v3d').appendChild(m);
    return { costruisci() {}, finitura() {}, crossover() {}, amp() {}, modo() {}, sel() {} };
  }
})();

// ---------- Ricerca del modello con Claude ----------
(async () => {
  const cl = window.claude; if (!cl || !cl.use) return;
  cl.use('downloads').then(d => { DL = d; }).catch(() => {});
  let sample = null;
  try { sample = await cl.use('sample'); } catch (e) {}
  if (!sample) return;
  $('cercaBox').hidden = false;
  $('cerca').addEventListener('click', async () => {
    const q = $('cercaModello').value.trim(); if (!q) return;
    const b = $('cerca'); b.disabled = true; $('cercaEsito').textContent = 'Cerco la scheda tecnica di ' + q + '…';
    let web = false; try { web = !!(await sample.limits()).webSearch; } catch (e) {}
    const prompt = `Trova i parametri Thiele-Small e le misure di montaggio dell'altoparlante "${q}" dalla scheda tecnica del produttore.
Rispondi SOLO con JSON con queste chiavi (numeri, null se non trovato):
{"nome":string,"ruolo":"sub"|"woofer"|"full","fs":Hz,"qts":n,"qes":n,"vas":litri,"sd":cm2,"xmax":mm,"re":ohm,"le":mH,"z":ohm,"spl":dB,"dout":"diametro esterno mm","cut":"diametro foro di montaggio mm","prof":"profondità di montaggio mm","nViti":n,"dViti":mm,"cViti":"diametro della circonferenza delle viti mm","fonti":[url]}`;
    try {
      const r = await sample.json(prompt, web ? { webSearch: true, modelTier: 'default' } : { modelTier: 'default' });
      if (!r || !r.fs) throw new Error('vuoto');
      const nuovo = Object.assign({}, DEF.drv);
      CAMPI_D.forEach(k => { if (r[k] != null && r[k] !== '') nuovo[k] = k === 'nome' || k === 'ruolo' ? String(r[k]) : num(r[k]) || ''; });
      if (!['sub', 'woofer', 'full'].includes(nuovo.ruolo)) nuovo.ruolo = 'woofer';
      ['dout', 'cut', 'prof', 'nViti', 'dViti', 'cViti', 're', 'le', 'spl', 'vd'].forEach(k => { if (r[k] == null) nuovo[k] = ''; });
      S.drv = nuovo; S.vbMan = ''; S.fbMan = ''; S.wFisso = S.hFisso = S.dFisso = ''; controllaMontaggio();
      S.xoModo = nuovo.ruolo === 'sub' ? 'sub' : nuovo.ruolo === 'full' ? 'full' : '2vie';
      riempiForm(); ricalcola();
      const el = $('cercaEsito'); el.textContent = 'Dati trovati. Controllali con la scheda del produttore prima di tagliare. ';
      (Array.isArray(r.fonti) ? r.fonti : []).filter(u => /^https:\/\//.test(u)).slice(0, 3).forEach((u, i) => {
        const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'fonte ' + (i + 1); a.style.marginRight = '8px'; a.style.color = '#ff8a5c'; el.appendChild(a);
      });
    } catch (e) {
      $('cercaEsito').textContent = e && e.code === 'rate_limited' ? 'Troppe ricerche ora, riprova tra poco.' : 'Non ho trovato dati affidabili: inseriscili dalla scheda tecnica o incollala qui sotto.';
    }
    b.disabled = false;
  });
})();

// ---------- Avvio ----------
riempiMarche(); controllaMontaggio(); riempiForm(); ricalcola();
try {
  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => S);
  if (hot && hot.ready) hot.ready(d => { if (d && d.drv) { S = Object.assign(S, d); riempiForm(); ricalcola(); } });
} catch (e) { console.error(e); }

// ---------- Spiegazioni "i" accanto a ogni funzione ----------
const INFO = {
  subNT: 'Due o quattro altoparlanti identici nella stessa cassa. L\'app ricalcola volume, accordo, condotto, misure, impedenza, potenza e lista della spesa per tutto il gruppo. Usa sempre altoparlanti dello stesso modello.',
  subConf: 'Affiancati: tutti sul frontale. Contrapposti: uno per fianco, le vibrazioni si annullano. Push-pull: metà girati, meno distorsione. Isobarici: uno dietro l\'altro, metà del volume ma metà della resa a pari watt.',
  subColl: 'Come unire i fili. In parallelo l\'impedenza si divide, in serie si somma. Automatico sceglie il valore più basso che un amplificatore regge di solito: almeno 2 Ω in auto e 4 Ω in casa.',
  labFT: 'Muovi la frequenza e guarda cosa cambia: il cono, l\'aria nei condotti e la pressione nelle camere (arancione = aria compressa, blu = aria rarefatta). I movimenti sono ingranditi, i millimetri scritti sotto sono quelli calcolati al massimo volume pulito.',
  labGT: 'Le stesse casse, una curva per colore. La riga bianca verticale è la frequenza della dimostrazione.',
  labTT: 'In evidenza il valore migliore di ogni riga. Ogni cassa è calcolata alla sua misura ideale, anche se in Costruisci hai scritto misure fisse. Per labirinto e dipolo i valori sono una stima: dipendono molto da assorbente e posizione nella stanza.',
  labW: 'La potenza che dai a ogni progetto, uguale per tutti. Se la lasci vuota uso quella dell\'altoparlante, o 200 W se non la conosco.',
  ampNumT: 'Quante casse uguali colleghi a questo amplificatore. Il massimo dipende dai canali e dall\'impedenza minima: due casse da 8 Ω in parallelo sullo stesso canale diventano 4 Ω, due da 4 Ω diventano 2 Ω. Sotto il minimo l\'amplificatore si scalda o va in protezione. Potenza per cassa, giudizio, cavi e spesa si aggiornano con il numero.',
  arStT: 'Cambia tutta la stanza con un tocco: pareti, pavimento, luci, quadro, mobile, tappeto, divano, poltrona e pianta. Casse e amplificatore restano i tuoi. Le misure che hai scritto a mano restano anche cambiando stile; le altre seguono lo stile.',
  arLisT: 'Tocca un oggetto, una parete, il pavimento o il soffitto nel 3D, o una riga di questa lista: si accende il contorno con le quote in millimetri e si apre il riquadro delle misure. Tocca una quota per cambiarla. Poi trascina l\'oggetto per spostarlo: porta, finestra, quadri, pensili e mensole scorrono sulla parete, il resto sul pavimento. Niente attraversa muri, mobili o casse; una sedia può andare sotto il tavolo. Gli arredi sono solo nella stanza virtuale: con la fotocamera vedi la tua stanza vera.',
  arAggT: 'Tocca un nome per aggiungere un altro oggetto alla stanza, nel posto libero più vicino. Poi trascinalo e scrivi le sue misure. "Duplica" ne fa uno uguale, il cestino rosso lo cancella e per qualche secondo puoi annullare.',
  arNumT: 'Quante casse mettere nella stanza e nell\'AR. È lo stesso numero della sezione Amplificatore, con il massimo che regge l\'amplificatore scelto. Nell\'AR lo cambi dalla scheda "Mostra".',
  arEspl: 'Apre la cassa nei suoi pezzi, a grandezza vera, sia nella stanza virtuale sia con la fotocamera. Il cursore "Esploso" sotto il 3D regola quanto si allontanano. I filtri qui accanto sono gli stessi della vista Cassa. Da aperta i pezzi occupano più spazio di quello reale: per controllare se ci sta, spegni l\'esploso.',
  arAvvia: 'Apre la fotocamera e mette casse e amplificatore a grandezza vera nella tua stanza. Funziona nell\'app pubblica con Chrome su Android (serve "Google Play Services per AR") e con Safari su iPhone e iPad (AR Quick Look). Dentro Claude la fotocamera di solito è bloccata. Dopo il primo tocco trascini casse e amplificatore con il dito. "Assi" mostra le frecce X, Y e Z per spostarli anche in altezza, "Gira" mostra gli anelli per ruotarli e inclinarli. Si fermano contro il pavimento, gli altri oggetti e, se il telefono misura la profondità, contro muri e mobili veri (tasto "Muri" per ignorarli).',
  arCasse: 'Mostra o nasconde le casse. Trascinale con il dito o il mouse: restano sul piano del mobile (o sul pavimento se sono troppo grandi) e non si sovrappongono agli altri oggetti.',
  arAmp: 'Mostra o nasconde l\'amplificatore scelto, con le misure vere prese dalla scheda del negozio o del produttore (dove mancano sono stimate e lo trovi scritto). Si trascina come le casse.',
  visSigle: 'Scrive su ogni pannello del 3D la sua sigla (A, B, C…; con più pezzi uguali A1, A2…). Le stesse sigle sono nella lista di taglio e sulle lastre, così riconosci ogni pezzo tagliato.',
  sezione: 'Solo sub: un subwoofer da solo, per l\'auto o per la casa, con il suo filtro. Altoparlanti e vie: tweeter, midrange, woofer, full range o coassiale, da soli o insieme fino a un 3 vie, con crossover e casse calcolati per ognuno.',
  subUso: 'Auto: il filtro è nell\'amplificatore per auto. Casa: puoi usare un amplificatore attivo o un filtro passivo dentro la cassa.',
  subFiltro: 'Amplificatore attivo: un modulo a piastra o un amplificatore per sub fa da filtro, è la soluzione migliore. Filtro passivo: bobina e condensatore dentro la cassa, per usare un amplificatore normale.',
  subFc: 'Sopra questa frequenza il sub smette di suonare e lasciano fare alle casse principali. Di solito tra 60 e 120 Hz.',
  compAdd: 'Aggiunge un altoparlante alla lista. Con tweeter e woofer (o mid) fai un 2 vie, con tweeter, mid e woofer un 3 vie. Ogni scheda si modifica toccandola.',
  fAmbito: "Filtra l'archivio per uso: casa e Hi-Fi, home theater, auto, professionale, chitarra e basso. Serve solo a trovare prima lo speaker giusto.",
  fTipo: 'Filtra per tipo: subwoofer, woofer, midrange, tweeter, full range, coassiale. Se scegli un tweeter o un mid, viene aggiunto alla cassa e la cassa passa a 2 o 3 vie.',
  fMarca: 'Mostra solo gli altoparlanti di una marca.',
  fTesto: 'Scrivi parte del modello o del codice, oppure la misura (per esempio 8" o 18W).',
  libreria: 'Scegli l\'altoparlante: i suoi parametri e le misure di montaggio entrano nei calcoli e tutta la cassa si ridisegna subito. "Nuovo" lo inserisci a mano, "Salva" lo tiene in questo telefono.',
  tipoFix: "Se l'archivio ha classificato male questo altoparlante (per esempio un woofer segnato come sub), correggilo qui.",
  d_prezzo: 'Il prezzo che hai trovato: finisce nella lista della spesa. Se lo lasci vuoto uso il prezzo letto in negozio, quando c\'è, oppure una stima. Scrivi 0 se l\'altoparlante ce l\'hai già.',
  gN: 'Quante casse uguali vuoi costruire. Per la musica ne servono due, una a sinistra e una a destra; per un sub o un canale centrale ne basta una. Con più casse cambiano la spesa e l\'amplificatore adatto.',
  gBudM: 'La cifra è un tetto: quello che ti propongo sta dentro o poco sotto, mai sopra. Con "Tutto l\'impianto" vale per casse e amplificatore insieme e la divido io; il cursore serve solo se vuoi dare più peso a una delle due parti. Con le altre due vale solo per quella parte e il resto lo vedi a parte. Sui prezzi stimati tengo da parte il 30 %. Legno e finitura sono indicativi. Se la cassa scelta non ci sta te ne propongo una che ci sta; se lasci vuoto non c\'è limite.',
  gTipoS: 'Com\'è fatta dentro la cassa. Quella giusta per quello che ascolti è già scelta, in verde. In arancione quelle che vanno bene con qualche rinuncia, in rosso quelle che non andrebbero bene: sotto trovi il perché. Se ne scegli un\'altra, altoparlanti, misure e costi si rifanno su quella.',
  avzT: 'Scegli una marca per ogni altoparlante. Tra i modelli di quella marca prendo il migliore per la tua cassa che sta nella cifra, poi rifaccio misure, crossover, amplificatore e costi: il primo passo si aggiorna da solo. Se con quella marca la cifra non basta te lo dico e lascio la scelta di prima.',
  d_fs: 'Frequenza di risonanza in aria libera. Più è bassa, più bassi profondi può dare l\'altoparlante.',
  d_qts: 'Smorzamento totale. Sotto circa 0,4 è adatto al reflex, sopra 0,5 alla cassa chiusa.',
  d_qes: 'Smorzamento elettrico. Con Fs dice se il driver preferisce chiusa o reflex (EBP = Fs / Qes).',
  d_vas: 'Volume d\'aria che ha la stessa rigidità della sospensione. Con Qts decide quanto deve essere grande la cassa.',
  d_sd: 'Superficie del cono. Serve per la pressione sonora e per dimensionare il condotto.',
  d_xmax: 'Quanto si muove il cono senza distorcere. Serve per la velocità dell\'aria nel condotto e la potenza massima.',
  orient: 'Verticale: la cassa è più alta che larga e gli altoparlanti stanno uno sopra l\'altro. Orizzontale: è più larga che alta e gli altoparlanti stanno in fila uno accanto all\'altro. Volume e suono non cambiano.',
  posDrv: 'Dove mettere gli altoparlanti sul frontale: in alto, al centro o in basso. Il suono non cambia, cambia solo l\'aspetto.',
  prop: 'Il rapporto tra i lati della cassa. Lati diversi tra loro riducono le risonanze interne. Il volume resta quello calcolato.',
  modoMis: 'Suono intatto: le misure che scrivi sono lo spazio massimo che hai, la cassa ci entra senza cambiare il suono. Misure esatte: la cassa avrà proprio quelle misure esterne e il programma ricalcola l\'accordo o aggiunge una camera morta.',
  wFisso: 'Larghezza esterna in mm, pannelli compresi.',
  hFisso: 'Altezza esterna in mm, cielo e fondo compresi.',
  dFisso: 'Profondità esterna in mm, frontale e retro compresi.',
  ottimizza: 'Se con le tue misure la cassa è più grande del necessario, un pannello interno sigillato chiude il volume in più, così il suono resta quello ottimale.',
  materialeV: 'Il materiale assorbente sulle pareti interne. Lo spessore lo calcola il programma e il volume delle fibre viene aggiunto alla cassa, così il suono non cambia.',
  suono: 'Il carattere del basso: più profondo, bilanciato o più potente. Cambia il volume della cassa e la frequenza di accordo.',
  tipo: 'Bass reflex: con il condotto, bassi più profondi e più rendimento. Chiusa: più piccola, basso più asciutto e preciso. Radiatore passivo: un secondo cono senza magnete al posto del condotto; bassi come il reflex senza soffi e senza un condotto lungo, ottimo per casse piccole e sub in auto. Passa banda (solo nella sezione Solo sub): l\'altoparlante è chiuso dentro tra due camere e suona solo dalla fessura; più pressione in una banda stretta e taglia da solo le frequenze alte, tipico dei sub per auto. Labirinto (solo sub): un tubo ripiegato lungo un quarto d\'onda, che esce dal retro e rinforza i bassi. Dipolo (solo sub): pannello aperto dietro, senza cassa; basso pulito ma meno forte. Doppio reflex (solo sub): l\'altoparlante sta tra due camere, tutte e due con il loro condotto; banda più larga del passa banda e cono più fermo, ma serve il filtro subsonico.',
  radConf: 'Uno più grande del woofer, oppure due della stessa misura. Insieme devono spostare almeno il doppio dell\'aria del woofer.',
  radVas: 'La Vas del radiatore passivo che compri, dalla sua scheda. Se la lasci vuota viene stimata dal woofer.',
  t: 'Spessore dei pannelli di MDF. Più è spesso, più la cassa è rigida e pesante. 18–19 mm va bene quasi sempre, 22–25 per sub grandi.',
  portaTipo: 'Fessura: un condotto largo quanto la cassa, sotto una mensola sul fondo, facile da costruire. Tubo: uno o più tubi tondi sul frontale.',
  nTubi: 'Quanti tubi usare. Più tubi corti al posto di uno lungo aiutano quando la cassa è poco profonda.',
  attacchi: 'Come collegare i cavi dell\'amplificatore sul retro: vaschetta, morsetti a banana o presa Speakon per amplificatori professionali.',
  doppio: 'Due strati di MDF incollati sul frontale: più rigido, meno vibrazioni, regge meglio gli altoparlanti pesanti.',
  rinforzo: 'Un pannello con una finestra dentro la cassa, dietro il magnete: irrigidisce i fianchi e riduce le vibrazioni.',
  vbMan: 'Lascia vuoto per il calcolo automatico. Scrivi un volume solo se vuoi imporlo tu.',
  fbMan: 'Lascia vuoto per il calcolo automatico. Scrivi una frequenza solo se vuoi accordare tu il condotto.',
  vmax: 'Velocità massima dell\'aria nel condotto. Sotto 17 m/s non si sentono soffi.',
  terminale: 'Diametro del foro per la vaschetta dei morsetti sul retro.',
  finEff: 'L\'effetto della finitura esterna: venature di legno, carbonio, tinta unita e altri.',
  finCol: 'Il colore della finitura esterna.',
  finLuc: 'Quanto è lucida la superficie: da opaca a laccata a specchio.',
  frSeg: 'Uguale al corpo: tutta la cassa ha la stessa finitura. Diverso: scegli effetto e colore del frontale dagli stessi colori del corpo; "Come il corpo" copia quelli attuali e poi li ritocchi.',
  vieN: 'Quante parti della musica dividi tra altoparlanti diversi. 1 via: fa tutto uno solo. 2 vie: woofer e tweeter. 3 vie: woofer, midrange e tweeter. Quando aggiungi una via l\'app mette un altoparlante di partenza dall\'archivio: cambialo quando vuoi.',
  xoModo: 'Sub: solo il woofer, con un amplificatore attivo. Full range: un solo altoparlante senza filtro. 2 vie: woofer e tweeter con crossover passivo. 3 vie: woofer, mid e tweeter.',
  xoFc: 'La frequenza in cui il suono passa dal woofer (o dal mid) al tweeter.',
  xoOrd: 'Quanto velocemente il filtro taglia. Il 2° ordine Linkwitz-Riley è la scelta più sicura.',
  xoFc1: 'La frequenza in cui il suono passa dal woofer al mid.',
  esploso: 'Allontana i pezzi per vedere come si monta la cassa.',
  mosT: 'Accendi o spegni i pezzi nel 3D: il legno, gli altoparlanti, l\'imbottitura, il crossover e le sigle dei pannelli. I tre tasti accanto cambiano la vista. Pieno: la cassa com\'è. Semitrasparente: vedi l\'interno attraverso i pannelli. Sezione: la cassa tagliata a metà.',
  impila: 'Mid e tweeter escono dalla cassa madre: ognuno ha la sua cassetta separata, larga e profonda come quella del woofer, da appoggiare sopra (prima il mid, in cima il tweeter). Le puoi staccare, spostare e orientare. Ogni modulo ha il volume giusto per il suo altoparlante, la sua imbottitura e i suoi morsetti sul retro; il crossover resta nella cassa del woofer e manda un cavo a ogni modulo. Sotto i moduli metti piedini in gomma o feltro per non trasmettere vibrazioni.',
  camere: 'Ogni altoparlante lavora nella sua camera chiusa, separata dalle altre, con la sua imbottitura: il woofer nella cassa principale, il mid e il tweeter (o chi fa i medi e gli alti, anche un full range o un coassiale) in camere piccole incollate dietro al frontale. Le vibrazioni e la pressione del woofer non arrivano agli altri coni. Il mid ha sempre la sua camera; con questa scelta la ha anche il tweeter.',
  ampUso: 'Casa o auto cambia gli apparecchi proposti (in auto servono amplificatori a 12 V) e il calcolo del volume: l\'abitacolo piccolo rinforza molto i bassi.',
  ampSpl: 'Il volume a cui vuoi arrivare dal punto d\'ascolto. Tranquillo: musica di sottofondo. Forte: festa in casa. Molto forte: quasi da concerto. Da qui nasce la potenza che serve.',
  ampStanza: 'Più grande è la stanza, più potenza serve per lo stesso volume.',
  ampDist: 'Quanto stai lontano dalle casse: ogni volta che la distanza raddoppia il volume scende di 6 dB.',
  cavoL: 'Lunghezza di un cavo, dall\'amplificatore a una cassa. Serve per scegliere la sezione giusta: un cavo troppo sottile fa perdere potenza e controllo dei bassi.',
  ampConf: 'Un integrato: un solo apparecchio con volume e ingressi. Pre + finale: il pre sceglie la sorgente e il volume, il finale dà la potenza (più qualità e flessibilità). Un finale per via: woofer e tweeter con amplificatori separati. DSP + finali: crossover elettronico, niente crossover passivo, tagli e livelli regolabili.',
  ampTipo: 'Adatti al progetto mostra solo gli apparecchi giusti per questo altoparlante e per come vuoi amplificarlo. Gli altri tipi mostrano tutta la categoria, con il giudizio sulla potenza.',
  ampOrd: 'Il più adatto prima mette in alto quelli con la potenza più vicina all\'ideale; puoi ordinare anche per prezzo o potenza.',
  d_watt: 'La potenza continua (RMS) che l\'altoparlante regge, dalla sua scheda. Serve per consigliare l\'amplificatore giusto.',
  vista3L: 'Le cinque schede. Costruisci: un passo alla volta, dall\'altoparlante alla finitura. Crossover: la basetta del filtro con i pezzi veri, lo schema e la lista dei componenti. Ampli: quale amplificatore serve e quali vanno bene. Stanza: casse e amplificatore nella tua stanza, anche con la fotocamera. Progetto: risposta, misure, taglio, imbottitura, spesa e montaggio.',
  ariaF: 'Muovi la frequenza. Nella cassa i puntini sono l\'aria: arancio compressa, blu dilatata. Cono e condotto si muovono come dicono i dati del tuo altoparlante, al volume massimo pulito, rallentati e un po\' ingranditi. All\'accordo il cono quasi si ferma e lavora il condotto. Nella stanza ogni onda parte dal punto vero di ogni cono, tweeter e condotto, nella direzione in cui guarda la cassa: se la sposti, l\'onda la segue. Ogni via suona solo le sue frequenze. Le onde hanno la lunghezza e la velocità vere (rallentate) e rimbalzano su pareti, soffitto e pavimento, più o meno forti secondo il materiale. Colpo: un suono breve, per vedere da dove parte e dove rimbalza. Nota: un suono che continua. 2D: un piano all\'altezza degli altoparlanti. 3D: l\'aria di tutta la stanza e i fronti dell\'onda. Mappa: dove i bassi sono forti (arancio) o deboli (blu). Calcolo semplificato: fino a tre rimbalzi, e mobili e divano non fermano l\'onda.',
  arSera: 'Abbassa la luce della stanza e accende una luce calda dietro il mobile, per vedere come sta l\'impianto di sera.',
  adattaSp: 'Con le misure esatte il volume ottimale si recupera prima senza toccare il suono: se la cassa è grande uso pannelli più spessi (al massimo il 50 % in più di peso), se è piccola pannelli più sottili e, in cassa chiusa, un riempimento più denso che fa sembrare il volume fino al 15 % più grande. Solo dopo entra la camera morta.',
  fullHp: 'Di partenza è acceso un 2° ordine Linkwitz-Riley; puoi cambiarlo o scegliere Nessuno. Un condensatore in serie (1° ordine) o un condensatore più una bobina (2° ordine) tolgono al full range i bassi profondi: si usa quando c\'è un sub, così il cono si muove meno, distorce meno e regge più volume.',
  fullFc: 'Lascia vuoto per il valore automatico (1,3 volte la Fs, almeno 80 Hz). Con un sub usa lo stesso taglio del suo passa basso.',
  bsc: 'Su un frontale stretto i bassi si spargono in tutte le direzioni e gli acuti vanno solo avanti: la cassa suona magra. Una bobina in parallelo a una resistenza, in serie all\'altoparlante, abbassa medi e acuti e rimette in equilibrio il suono.',
  bscDb: 'Più vicino a un muro meno serve: 2-3 dB su una mensola, 4 dB su un mobile, 6 dB in mezzo alla stanza. La sensibilità scende della stessa quantità.',
  zobelFull: 'Una resistenza e un condensatore verso il −, in parallelo all\'altoparlante: rendono piatta l\'impedenza alle alte frequenze. Servono Re e Le dell\'altoparlante.'
};
// ogni testo di etichetta sta in uno span: così interruttore, testo, "i" e bollino restano allineati
function sistemaEtichette() {
  document.querySelectorAll('.foglio label').forEach(l => { if (l.querySelector('span')) return; [...l.childNodes].forEach(t => { if (t.nodeType === 3 && t.data.trim()) { const s = document.createElement('span'); s.textContent = t.data.trim(); t.replaceWith(s); } }); });
}
// la "i" non va mai a capo da sola: resta con l'ultima parola
function attacca(b) {
  const t = b.previousSibling; if (!t || t.nodeType !== 3 || !t.data.trim()) return; const m = t.data.trimEnd().match(/^([\s\S]*?)(\S+)$/); if (!m) return;
  const s = document.createElement('span'); s.className = 'nw'; t.data = m[1]; t.after(s); s.append(m[2], b);
}
function aggiungiInfo() {
  sistemaEtichette();
  Object.entries(INFO).forEach(([id, txt]) => {
    const el = $(id); if (!el || el.dataset.info) return; el.dataset.info = '1';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'ibtn'; b.textContent = 'i';
    b.setAttribute('aria-label', 'Spiegazione'); b.setAttribute('aria-expanded', 'false');
    const p = document.createElement('p'); p.className = 'info'; p.textContent = txt; p.hidden = true;
    const lab = el.closest('label') || document.querySelector(`label[for="${id}"]`);
    const fs = el.closest('fieldset'), leg = fs && fs.querySelector('legend');
    if (lab && lab.querySelector('span')) { lab.querySelector('span').append(b); lab.after(p); }
    else if (lab && lab.classList.contains('chk')) { lab.append(b); lab.after(p); }
    else if (lab) { lab.after(p); if (lab.contains(el)) el.before(b); else lab.append(b); }
    else if (leg && fs.querySelector('.seg') === el) { leg.append(b); leg.after(p); }
    else { const h = el.parentElement.querySelector(':scope > b, :scope > .passo'); if (h) { h.append(b); el.parentElement.after(p); } else { el.before(b); el.after(p); } }
    b.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); p.hidden = !p.hidden; b.setAttribute('aria-expanded', String(!p.hidden)); });
    attacca(b);
  });
}
aggiungiInfo();
// ---------- Novità: bollino "funzionalità nuova" che sparisce quando la tocchi ----------
const NOVITA = [
  { k: 'amp', dove: '#vista3 button[data-v=amp]', area: '#vista3 button[data-v=amp]' },
  { k: 'lab', dove: '#vista3 button[data-v=lab]', area: '#vista3 button[data-v=lab]' },
  { k: 'guida', dove: '#guida .dom:first-child', area: '#guidaBox' },
  { k: 'budget', dove: '#gBudT', area: '#gSpesa' },
  { k: 'gTipo', dove: '#gTipoT', area: '#gTipoB' },
  { k: 'avz', dove: '#avzT', area: '#avzBox' },
  { k: 'vieN', dove: '#vieT', area: '#vieBox' },
  { k: 'frSeg', dove: '#frT', area: '#frTit, #frBox' },
  { k: 'ideale', dove: '#ideale', area: '#ideale' },
  { k: 'subN', dove: '#subNT', area: '#subGruppo' },
  { k: 'camere', dove: '#camereL', area: '#camereL' },
  { k: 'impila', dove: '#impilaL', area: '#impilaL' },
  { k: 'bande', dove: '.compCard .bande', area: '.compCard .bande', prima: true },
  { k: 'ar', dove: '#vista3 button[data-v=ar]', area: '#vista3 button[data-v=ar]' },
  { k: 'nCasse', dove: '#ampNumT', area: '#ampCasse' },
  { k: 'nCasseAr', dove: '#arNumT', area: '#arNum' },
  { k: 'arStanza', dove: '#arStT', area: '#arStili' },
  { k: 'aria', dove: '#aria', area: '#aria' },
  { k: 'arSera', dove: '#arSeraL', area: '#arSeraL' },
  { k: 'arDim', dove: '#arPan .arPanT b', area: '#arPan', ar: true },
  { k: 'arLista', dove: '#arLisT', area: '#arLista, #v3d' },
  { k: 'arAgg', dove: '#arAggT', area: '#arAgg' },
  { k: 'arEspl', dove: '#arEsplL', area: '#arEsplL' },
  { k: 'sigle', dove: '#sigleL', area: '#sigleL' },
  { k: 'verdetto', dove: '#ampDati .verdetto', area: '#ampDati .verdetto', uno: true }
];
let visti = {}; try { visti = JSON.parse(localStorage.getItem(LS + '-visti')) || {}; } catch (e) {}
function segnaNovita() {
  NOVITA.forEach(n => { if (visti[n.k]) return; [...document.querySelectorAll(n.dove)].slice(0, n.uno ? 1 : 99).forEach(el => {
    if (el.querySelector('.nuovo, .nuovoRiga')) return;
    const b = document.createElement('span'); b.className = 'nuovo'; b.dataset.n = n.k; b.textContent = 'funzionalità nuova';
    if (n.prima) { const r = document.createElement('div'); r.className = 'nuovoRiga'; r.style.flexBasis = '100%'; r.append(b); el.prepend(r); } else (el.matches('label.chk') && el.querySelector('span') || el).append(' ', b);
  }); });
}
document.addEventListener('click', e => {
  NOVITA.forEach(n => { if (visti[n.k] || !e.target.closest(n.area)) return;
    visti[n.k] = 1; try { localStorage.setItem(LS + '-visti', JSON.stringify(visti)); } catch (er) {}
    document.querySelectorAll(`.nuovo[data-n="${n.k}"]`).forEach(b => (b.parentElement.classList.contains('nuovoRiga') ? b.parentElement : b).remove()); });
}, true);
let novTimer = 0;
new MutationObserver(() => { if (!novTimer) novTimer = requestAnimationFrame(() => { novTimer = 0; segnaNovita(); }); }).observe(document.body, { childList: true, subtree: true });
segnaNovita();

// il 3D sta fermo in cima: per rivederlo si torna su
function su3D() { if (scrollY > 8) window.scrollTo({ top: 0, behavior: 'smooth' }); }
// ---------- Confronta: lo stesso altoparlante in casse diverse, con la dimostrazione animata ----------
const LAB_COL = ['#5aa9ff', '#ffa24a', '#6fe0a0'], LAB_TR = ['', '9 5', '3 4'];
const LAB_N = [['1|affiancati', '1 altoparlante'], ['2|affiancati', '2 affiancati'], ['2|contrapposti', '2 contrapposti'], ['2|pushpull', '2 in push-pull'], ['2|isobarico', '2 isobarici'], ['4|affiancati', '4 affiancati'], ['4|contrapposti', '4 contrapposti'], ['4|pushpull', '4 in push-pull'], ['4|isobarico', '4 isobarici']];
let LAB = [], labFi = 0, labT = 0, labRaf = 0, labKey = '';
const labW = () => Math.max(1, num(S.labW) || (P && P.d && !P.d.sg && num(P.d.watt)) || num(S.drv.watt) || 200), labF = () => Math.max(20, Math.min(200, +S.fAria || 40));
const labListe = () => { if (!Array.isArray(S.cfr) || !S.cfr.length) S.cfr = [{ t: 'reflex', n: '1|affiancati' }, { t: 'chiusa', n: '1|affiancati' }]; return S.cfr; };
function labora() {
  const el = $('labCarte'); if (!el || S.vista3 !== 'lab') return;
  if (!DER || DER.soloTw || !P) { LAB = []; el.innerHTML = '<p class="big">Aggiungi un woofer o un sub in Costruisci: il tweeter da solo non ha una cassa da confrontare.</p>'; $('labGraf').innerHTML = ''; $('labTab').innerHTML = ''; return; }
  const sub = S.sezione === 'sub', inp = input(), W = labW(); $('labW').placeholder = n0(W); inp.sub = null;
  const key = JSON.stringify([inp, S.cfr, W, sub]), lista = labListe();
  if (key !== labKey) { labKey = key;
    LAB = lista.map(q => { const t = Lab.TIPI[q.t] ? q.t : 'reflex', [n, conf] = (sub ? q.n || '1|affiancati' : '1|affiancati').split('|'); try { const x = Lab.progetto(t, Object.assign({}, inp, { sub: +n > 1 ? { n: +n, conf: confSub(t, conf), coll: S.subColl } : null })); x.n = +n; x.conf = confSub(t, conf); return x; } catch (e) { console.error(e); return null; } });
  }
  const opz = q => { const g = c => Object.entries(Lab.TIPI).filter(([k, t]) => (!!t.costr && (sub || !SOLO_SUB[k])) === c && (sub || !t.soloSub)).map(([k, t]) => `<option value="${k}"${k === q.t ? ' selected' : ''}>${t.nome}</option>`).join(''); return `${sub ? g(true) : `<optgroup label="Da costruire">${g(true)}</optgroup><optgroup label="Solo dimostrazione">${g(false)}</optgroup>`}`; };
  el.innerHTML = lista.map((q, i) => { const x = LAB[i], T = x && x.T; return `<div class="card labC" data-i="${i}">
    <div class="labT"><i style="background:${LAB_COL[i]}"></i><b>Cassa ${i + 1}</b>${lista.length > 1 ? `<button type="button" class="labX" data-labx="${i}" aria-label="Togli cassa ${i + 1}">×</button>` : ''}</div>
    <div class="g2"><label><span>Tipo di cassa</span><select data-labt="${i}">${opz(q)}</select></label>
    ${sub ? `<label><span>Altoparlanti</span><select data-labn="${i}">${LAB_N.filter(([k]) => !SOLO_SUB[q.t] || !/contrapposti/.test(k)).map(([k, t]) => `<option value="${k}"${k === (x ? x.n + '|' + (x.n === 1 ? 'affiancati' : x.conf) : q.n) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>` : ''}</div>
    <canvas data-labv="${i}" role="img" aria-label="Dimostrazione animata: ${T ? T.nome : ''}"></canvas><p class="labS" aria-live="off"></p>
    ${T ? `<p>${esc(T.come)}</p><details class="more"><summary>Pregi, difetti e quando usarla</summary><ul class="plain labP">${T.pro.map(t => `<li class="si">${esc(t)}</li>`).join('')}${T.contro.map(t => `<li class="no">${esc(t)}</li>`).join('')}</ul><p><b>Quando:</b> ${esc(T.quando)}</p><p class="mut">Nei libri: ${esc(T.libro)}.</p></details>` : '<p>Con questo altoparlante il calcolo non riesce.</p>'}
    ${x && T.costr && (sub || !SOLO_SUB[x.tipo]) ? `<button type="button" class="pri" data-labusa="${i}">Costruisci questa</button>` : x ? '<p class="mut labNo">Qui la vedi lavorare con il solo woofer. Per costruirla usa la sezione Solo sub.</p>' : ''}</div>`; }).join('');
  $('labPiu').hidden = lista.length >= 3;
  labGrafico(); labTabella(); labGira();
}
function labTabella() {
  const W = labW(), v = LAB.map((x, i) => [x, i]).filter(([x]) => x), rg = [];
  const riga = (t, fn, meglio) => { const q = v.map(([x]) => fn(x)), val = q.map(a => Array.isArray(a) ? a[0] : null).filter(a => a != null), b = meglio && val.length > 1 ? (meglio === 'min' ? Math.min(...val) : Math.max(...val)) : null; rg.push(`<tr><th>${t}</th>${q.map(a => `<td class="n${Array.isArray(a) && b != null && Math.abs(a[0] - b) < 0.5 && val.some(z => Math.abs(z - b) >= 0.5) ? ' top' : ''}">${Array.isArray(a) ? a[1] : a}</td>`).join('')}</tr>`); };
  riga('Scende a (−3 dB)', x => x.cur.f3 ? [Math.round(x.cur.f3), n0(x.cur.f3) + ' Hz'] : '—', 'min');
  [30, 50].forEach(f => riga(`Volume massimo a ${f} Hz`, x => { const q = x.splMax(f, W); return [Math.round(q.spl), `${n0(q.spl)} dB`]; }, 'max'));
  riga('Ritardo a 40 Hz', x => { const q = x.ritardo(40); return [Math.round(q), n0(q) + ' ms']; }, 'min');
  riga('Volume interno', x => x.V > 0 ? [Math.round(x.V), n0(x.V) + ' L'] : 'nessuno', 'min');
  riga('Misure fuori, mm', x => `${n0(x.p.ext.W)}×<wbr>${n0(x.p.ext.H)}×<wbr>${n0(x.p.ext.D)}`);
  riga('Accordo', x => x.fb.length ? x.fb.map(n0).join(' e ') + ' Hz' : '—');
  riga('Impedenza', x => n1(x.d.z) + ' Ω');
  riga('Legno', x => x.p ? (e => [Math.round(e / 5) * 5, 'circa ' + eur(e)])(x.p.pannelli.reduce((a, q) => a + q.qta * q.a * q.b, 0) / 1e6 * 1.15 * (PREZZO_M2[x.p.t] || 15)) : '—', 'min');
  riga('Altoparlanti', x => String(x.n) + (x.p && x.p.al.rad ? ` + ${x.p.al.rad.n} passiv${x.p.al.rad.n > 1 ? 'i' : 'o'}` : ''));
  $('labTab').innerHTML = `<thead><tr><th></th>${v.map(([x, i]) => `<th class="n"><i style="background:${LAB_COL[i]}"></i>${x.T.nome}</th>`).join('')}</tr></thead><tbody>${rg.join('')}</tbody>`;
}
function labGrafico() {
  const svg = $('labGraf'), W = Math.max(300, svg.clientWidth || 600), H = 270, m = { l: 38, r: 10, t: 14, b: 28 }, g = S.labG || 'risp', Wt = labW();
  document.querySelectorAll('#labG button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === g));
  const f0 = 15, f1 = 200, F = Array.from({ length: 121 }, (_, i) => f0 * Math.pow(f1 / f0, i / 120)), val = LAB.map(x => !x ? null : F.map(f => g === 'spl' ? x.splMax(f, Wt).spl : g === 'rit' ? x.ritardo(f) : x.cur.pts.reduce((a, b) => Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a)[1]));
  const tut = val.filter(Boolean).flat(); if (!tut.length) { svg.innerHTML = ''; return; }
  const st = g === 'rit' ? 10 : g === 'spl' ? 10 : 6, top = g === 'rit' ? Math.min(60, Math.ceil(Math.max(...tut) / 10) * 10) : Math.ceil((Math.max(...tut) + 1) / st) * st, bot = g === 'rit' ? 0 : top - (g === 'spl' ? 50 : 36);
  const X = f => m.l + Math.log(f / f0) / Math.log(f1 / f0) * (W - m.l - m.r), Y = v => m.t + (top - Math.max(bot, Math.min(top, v))) / (top - bot) * (H - m.t - m.b); let s = '';
  for (let v = bot; v <= top; v += st) s += `<line x1="${m.l}" x2="${W - m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ffffff22"/><text x="${m.l - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="12" fill="#b9cbd0">${v}</text>`;
  [20, 30, 40, 60, 100, 200].forEach(f => { s += `<line y1="${m.t}" y2="${H - m.b}" x1="${X(f)}" x2="${X(f)}" stroke="#ffffff22"/><text x="${X(f)}" y="${H - 9}" text-anchor="${f === 200 ? 'end' : 'middle'}" font-size="12" fill="#b9cbd0">${f}${f === 200 ? ' Hz' : ''}</text>`; });
  s += `<text x="${m.l + 6}" y="${m.t + 13}" font-size="12" fill="#b9cbd0">${g === 'rit' ? 'millisecondi' : g === 'spl' ? 'dB a 1 m' : 'dB'}</text><line id="labCur" x1="${X(labF())}" x2="${X(labF())}" y1="${m.t}" y2="${H - m.b}" stroke="#fff" stroke-opacity=".55"/>`;
  val.forEach((q, i) => { if (q) s += `<path d="${q.map((v, k) => (k ? 'L' : 'M') + X(F[k]).toFixed(1) + ',' + Y(v).toFixed(1)).join('')}" fill="none" stroke="${LAB_COL[i]}" stroke-width="2.8" stroke-linejoin="round" ${LAB_TR[i] ? `stroke-dasharray="${LAB_TR[i]}"` : ''}/>`; });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s; svg.dataset.x0 = m.l; svg.dataset.x1 = W - m.r;
  $('labLeg').innerHTML = LAB.map((x, i) => x ? `<span><svg viewBox="0 0 26 6" aria-hidden="true"><line x1="0" x2="26" y1="3" y2="3" stroke="${LAB_COL[i]}" stroke-width="4" ${LAB_TR[i] ? `stroke-dasharray="${LAB_TR[i]}"` : ''}/></svg>${x.T.nome}${x.n > 1 ? `, ${x.n} ${Calc.CONF_SUB[x.conf]}` : ''}</span>` : '').join('');
  $('labGn').textContent = { risp: 'Quanto forte suona ogni frequenza con la stessa potenza. Più la curva resta alta a sinistra, più il basso è profondo.', spl: `Il massimo pulito con ${n0(Wt)} W per ogni progetto, prima che il cono esca dalla sua corsa. A 1 metro, senza l'aiuto della stanza; l'aria nel condotto non è contata.`, rit: 'Quanto tardi arriva ogni frequenza. Meno millisecondi vuol dire basso più pronto e asciutto.' }[g];
}
// ---- disegno animato: sezione della cassa vista di lato, fronte a destra ----
function labDisegna(cv, x, i, fi) {
  const r = cv.getBoundingClientRect(); if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  const dp = Math.min(2, devicePixelRatio || 1), W = r.width, H = r.height; if (cv.width !== Math.round(W * dp)) { cv.width = Math.round(W * dp); cv.height = Math.round(H * dp); }
  const c = cv.getContext('2d'); c.setTransform(dp, 0, 0, dp, 0, 0); c.clearRect(0, 0, W, H);
  const st = x.stato(labF()), re = z => z.re * Math.cos(fi) - z.im * Math.sin(fi), mm = z => Math.hypot(z.re, z.im), lim = (v, a) => Math.max(-a, Math.min(a, v));
  const t = x.tipo, w = 6, bw = t === 'dipolo' ? 30 : Math.min(W * 0.46, 190), bh = Math.min(H - 34, 150), x0 = W * 0.42 - bw / 2, y0 = (H - bh) / 2, x1 = x0 + bw, y1 = y0 + bh, Xm = x.d.xmax;
  const xd = lim(re(st.xd) / Xm * 9, 13), po = st.porte.map(z => ({ v: lim(re(z) * 0.5, 34), a: mm(z) })), pMax = Math.max(0.01, ...st.camere.map(mm)), pr = st.camere.map(z => re(z) / pMax * Math.min(1, 0.35 + mm(z) / 3));
  const tinta = v => { const a = Math.min(0.75, Math.abs(v) * 0.75); return v > 0 ? `rgba(255,122,46,${a})` : `rgba(47,141,255,${a})`; };
  const camera = (a, b, l, h, v) => { c.fillStyle = '#ffffff10'; c.fillRect(a, b, l, h); c.fillStyle = tinta(v || 0); c.fillRect(a, b, l, h); };
  const legno = (a, b, l, h) => { c.fillStyle = '#d3a877'; c.fillRect(a, b, l, h); };
  // cono verticale: k = 1 bocca a destra; dx = spostamento verso destra; mag = ha il magnete
  const cono = (a, y, h, k, dx, mag) => { const p = h * 0.34; c.lineWidth = 3; c.lineJoin = 'round'; if (mag !== false) { c.fillStyle = '#5c676b'; c.fillRect(k > 0 ? a - p - 11 : a + p - 1, y - h * 0.2, 12, h * 0.4); }
    c.strokeStyle = '#8fa0a5'; c.beginPath(); c.moveTo(a, y - h / 2); c.lineTo(a - k * p, y - h * 0.2); c.moveTo(a, y + h / 2); c.lineTo(a - k * p, y + h * 0.2); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(a, y - h * 0.44); c.lineTo(a + dx - k * p * 0.72, y - h * 0.1); c.lineTo(a + dx - k * p * 0.72, y + h * 0.1); c.lineTo(a, y + h * 0.44); c.stroke(); };
  // cono orizzontale sul lato alto (k = -1) o basso (k = 1)
  const conoO = (xc, a, h, k, dx) => { c.save(); c.translate(xc, a); c.rotate(k * Math.PI / 2); cono(0, 0, h, 1, dx); c.restore(); };
  // aria del condotto: puntini che vanno avanti e indietro lungo un percorso
  const aria = (pt, sp, v, n) => { const l = []; let tot = 0; for (let j = 1; j < pt.length; j++) { const q = Math.hypot(pt[j][0] - pt[j - 1][0], pt[j][1] - pt[j - 1][1]); l.push(q); tot += q; } c.fillStyle = '#ffe2a6'; for (let j = 0; j < n; j++) { let s = tot * (j + 0.5) / n + v, k = 0; while (k < l.length - 1 && s > l[k]) { s -= l[k]; k++; } const A = pt[k], B = pt[k + 1], ux = (B[0] - A[0]) / l[k], uy = (B[1] - A[1]) / l[k], o = ((j * 7) % 5 - 2) / 5 * sp * 0.75; c.beginPath(); c.arc(A[0] + ux * s - uy * o, A[1] + uy * s + ux * o, 1.9, 0, 6.3); c.fill(); } };
  // onde che escono: raggio che cresce, forza = quanto suona
  const onde = (a, y, forza, z, dir, col) => { if (forza < 0.02) return; const fz = Math.atan2(z.im, z.re); for (let j = 0; j < 4; j++) { const q = (((fi + fz) / 6.283 + j) % 4 + 4) % 4 / 4, R = 10 + q * W * 0.42; c.strokeStyle = col || LAB_COL[i]; c.globalAlpha = Math.min(1, forza) * (1 - q) * 0.95; c.lineWidth = 3; c.beginPath(); c.arc(a, y, R, dir > 0 ? -0.85 : Math.PI - 0.85, dir > 0 ? 0.85 : Math.PI + 0.85); c.stroke(); } c.globalAlpha = 1; };
  const Vd = mm(st.xd) * x.d.sd, Vp = st.porte.map((z, j) => mm(z) * x.aree[j]), Vm = Math.max(Vd, ...Vp, 1), nd = x.n > 1 ? 2 : 1, cf = x.conf, iso = x.n > 1 && cf === 'isobarico', inv = x.n > 1 && cf === 'pushpull', lati = x.n > 1 && cf === 'contrapposti';
  const yc = (a, b) => nd === 1 || iso ? [(a + b) / 2] : [a + (b - a) * 0.27, a + (b - a) * 0.73];
  // gruppo sul pannello verticale in a, bocca verso k; dx positivo = verso destra
  const gruppo = (a, ya, yb, k, dx) => { const ys = yc(ya, yb), h = Math.min(ys.length > 1 ? (yb - ya) * 0.42 : (yb - ya) * 0.62, 74); ys.forEach((y, j) => { const g = inv && j === 1; cono(a, y, h, g ? -k : k, dx); if (iso) { const p = h * 0.34 + 18; c.strokeStyle = '#d3a877'; c.lineWidth = 4; c.strokeRect(k > 0 ? a - p : a, y - h * 0.6, p, h * 1.2); cono(a - k * p, y, h, k, dx); } }); return ys; };
  const cassa = (buchi) => { legno(x0, y0, bw, w); legno(x0, y1 - w, bw, w); legno(x0, y0, w, bh); legno(x1 - w, y0, w, bh - (buchi || 0)); };
  const xi = x0 + w, xe = x1 - w, yi = y0 + w, ye = y1 - w, out = -xd; // xd positivo = cono dentro la cassa
  const fronte = (a, ya, yb) => { if (lati) { const xc = (xi + xe) / 2, h = Math.min(66, bw * 0.45); conoO(xc, y0 + 1, h, -1, out); conoO(xc, y1 - 1, h, 1, out); onde(xc + 30, y0, Vd / Vm * 0.8, { re: -st.xd.re, im: -st.xd.im }, 1); onde(xc + 30, y1, Vd / Vm * 0.8, { re: -st.xd.re, im: -st.xd.im }, 1); } else gruppo(a, ya, yb, 1, out).forEach(y => onde(a + 4, y, Vd / Vm, { re: -st.xd.re, im: -st.xd.im }, 1)); };
  if (t === 'chiusa') { camera(xi, yi, xe - xi, ye - yi, pr[0]); cassa(); fronte(x1, yi, ye); }
  else if (t === 'reflex') { const s = 15, Lp = bw * 0.62, yp = lati ? (yi + ye) / 2 : ye - s; camera(xi, yi, xe - xi, ye - yi, pr[0]); cassa(lati ? 0 : s + w); if (lati) c.clearRect(x1 - w - 1, yp - s / 2, w + 2, s); else c.fillStyle = '#d3a877'; if (lati) { legno(x1 - Lp, yp - s / 2 - 4, Lp, 4); legno(x1 - Lp, yp + s / 2, Lp, 4); } else legno(x1 - Lp, ye - s - w, Lp, w); const y = lati ? yp : ye - s / 2; aria([[x1 - Lp - 12, y], [x1 + 26, y]], s, po[0].v, 13); onde(x1 + 4, y, Vp[0] / Vm, st.porte[0], 1, '#ffe2a6'); fronte(x1, yi, lati ? ye : ye - s - w); }
  else if (t === 'radiatore') { const ym = yi + (ye - yi) * 0.66; camera(xi, yi, xe - xi, ye - yi, pr[0]); cassa(); if (lati) { cono(x1, (yi + ye) / 2, 44, 1, lim(re(st.porte[0]) * 0.6, 12), false); fronte(); onde(x1 + 4, (yi + ye) / 2, Vp[0] / Vm, st.porte[0], 1, '#ffe2a6'); } else { cono(x1, (ym + ye) / 2, (ye - ym) * 0.86, 1, lim(re(st.porte[0]) * 0.6, 12), false); fronte(x1, yi, ym); onde(x1 + 4, (ym + ye) / 2, Vp[0] / Vm, st.porte[0], 1, '#ffe2a6'); } }
  else if (t === 'passabanda') { const xm = xi + (xe - xi) * 0.52, s = 15; camera(xi, yi, xm - xi, ye - yi, pr[0]); camera(xm + w, yi, xe - xm - w, ye - yi, pr[1]); cassa(s); c.clearRect(x1 - w - 1, ye - s, w + 2, s); const Lp = (xe - xm) * 0.6; legno(x1 - Lp, ye - s - 5, Lp, 5); legno(xm, yi, w, ye - yi); gruppo(xm + w, yi, ye, 1, out);
    aria([[x1 - Lp - 8, ye - s / 2], [x1 + 28, ye - s / 2]], s, po[0].v, 11); onde(x1 + 4, ye - s / 2, Vp[0] / Vm, st.porte[0], 1, '#ffe2a6'); }
  else if (t === 'doppio') { // divisorio orizzontale come nella cassa vera: sotto il magnete, sopra il cono, le due bocche davanti
    const ym = yi + (ye - yi) * 0.36, s = 14, s2 = 17, Lp = bw * 0.62, L2 = bw * 0.3; camera(xi, ym + w, xe - xi, ye - ym - w, pr[0]); camera(xi, yi, xe - xi, ym - yi, pr[1]); cassa(s); c.clearRect(x1 - w - 1, ye - s, w + 2, s); c.clearRect(x1 - w - 1, yi, w + 2, s2); legno(x1 - Lp, ye - s - 5, Lp, 5); legno(x1 - L2, yi + s2, L2, 5); legno(xi, ym, xe - xi, w);
    const h = nd > 1 && !iso ? (xe - xi) * 0.4 : Math.min(76, (xe - xi) * 0.5); (nd > 1 && !iso ? [0.27, 0.73] : [0.46]).forEach((q, j) => { const xc = xi + (xe - xi) * q, g = inv && j === 1; conoO(xc, g ? ym + w : ym, h, g ? 1 : -1, g ? -out : out); if (iso) { const pz = h * 0.34 + 14; c.strokeStyle = '#d3a877'; c.lineWidth = 4; c.strokeRect(xc - h * 0.58, ym + w, h * 1.16, pz); conoO(xc, ym + pz, h, -1, out); } });
    aria([[x1 - Lp - 8, ye - s / 2], [x1 + 28, ye - s / 2]], s, po[0].v, 13); aria([[x1 - L2 - 10, yi + s2 / 2], [x1 + 28, yi + s2 / 2]], s2, po[1].v, 9); onde(x1 + 4, ye - s / 2, Vp[0] / Vm, st.porte[0], 1, '#ffe2a6'); onde(x1 + 4, yi + s2 / 2, Vp[1] / Vm, st.porte[1], 1, '#ffe2a6'); }
  else if (t === 'labirinto') { const n = 4, q = (ye - yi - 3 * w) / n; camera(xi, yi, xe - xi, ye - yi, pr[0] * 0.5); cassa(q); c.clearRect(x1 - w - 1, ye - q, w + 2, q); for (let j = 1; j < n; j++) legno(j % 2 ? xi : xi + 26, yi + j * q + (j - 1) * w, xe - xi - 26, w); const Y = j => yi + (j + 0.5) * q + j * w; aria([[xi + 30, Y(0)], [xe - 13, Y(0)], [xe - 13, Y(1)], [xi + 13, Y(1)], [xi + 13, Y(2)], [xe - 13, Y(2)], [xe - 13, Y(3)], [xi + 14, Y(3)], [x1 + 24, Y(3)]].filter((_, j) => j !== 7), q, po[0].v, 34); onde(x1 + 4, Y(3), Vp[0] / Vm, st.porte[0], 1, '#ffe2a6'); const h = q * 1.5; cono(x1, yi + q * 0.95, h, 1, out); if (nd > 1) cono(x1 + (iso ? -20 : 0), yi + q * (iso ? 0.95 : 2.4), h, inv ? -1 : 1, out); onde(x1 + 4, yi + q, Vd / Vm, { re: -st.xd.re, im: -st.xd.im }, 1); }
  else { const xa = W * 0.5; legno(xa, y0, w, bh); legno(xa - 46, y0, 46, w); legno(xa - 46, y1 - w, 46, w); gruppo(xa + w, yi, ye, 1, out); const q = Math.min(1, st.forza * 2 + 0.25); onde(xa + 10, H / 2, 0.8 * q + 0.2, { re: -st.xd.re, im: -st.xd.im }, 1); onde(xa - 50, H / 2, 0.8 * q + 0.2, st.xd, -1, '#ffe2a6'); }
  const T = cv.nextElementSibling, xv = mm(st.xd), f = n0(labF()), txt = `${f} Hz: cono ±${n1(xv)} mm` + (st.porte.length && x.tipo !== 'labirinto' ? (t === 'radiatore' ? `, radiatore ±${n1(mm(st.porte[0]))} mm` : `, aria ±${st.porte.map(z => n0(mm(z))).join(' e ')} mm`) : '') + (xv > Xm * 1.08 ? `. Oltre il limite di ±${n1(Xm)} mm` : '');
  if (T.textContent !== txt) T.textContent = txt;
}
function labGira() {
  cancelAnimationFrame(labRaf); if (S.vista3 !== 'lab') return; const cs = document.querySelectorAll('#labCarte canvas');
  const giro = t => { if (S.vista3 !== 'lab') return; const dt = Math.min(0.05, Math.max(0, (t - labT) / 1000)); labT = t; if (!S.labFermo) labFi += dt * 6.283 * 0.55 * Math.sqrt(labF() / 40); cs.forEach(cv => { const i = +cv.dataset.labv; if (LAB[i]) labDisegna(cv, LAB[i], i, labFi); }); labRaf = requestAnimationFrame(giro); };
  labRaf = requestAnimationFrame(giro);
}
$('labVista').addEventListener('change', e => { const q = e.target.dataset; if (q.labt != null) { S.cfr[+q.labt].t = e.target.value; } else if (q.labn != null) S.cfr[+q.labn].n = e.target.value; else return; salva(); labora(); });
$('labW').addEventListener('input', e => { S.labW = e.target.value; salva(); labora(); });
$('labF').addEventListener('input', e => { S.fAria = Math.round(20 * Math.pow(10, +e.target.value)); labFreq(); salva(); });
function labFreq() { $('labF').value = Math.log10(labF() / 20); $('labFv').textContent = n0(labF()) + ' Hz'; $('labF').setAttribute('aria-valuetext', n0(labF()) + ' Hz'); const l = $('labCur'), g = $('labGraf'); if (l) { const X = +g.dataset.x0 + Math.log(labF() / 15) / Math.log(200 / 15) * (g.dataset.x1 - g.dataset.x0); l.setAttribute('x1', X); l.setAttribute('x2', X); } }
$('labVista').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const q = b.dataset;
  if (b.id === 'labPiu') { const usati = S.cfr.map(c => c.t), k = (S.sezione === 'sub' ? ['passabanda', 'radiatore', 'doppio', 'labirinto'] : ['radiatore', 'labirinto', 'dipolo']).find(t => !usati.includes(t)) || 'reflex'; S.cfr.push({ t: k, n: '1|affiancati' }); salva(); labora(); }
  else if (q.labx != null) { S.cfr.splice(+q.labx, 1); salva(); labora(); }
  else if (b.closest('#labG')) { S.labG = q.v; salva(); labGrafico(); }
  else if (b.id === 'labStop') { S.labFermo = !S.labFermo; b.textContent = S.labFermo ? 'Riparti' : 'Ferma'; salva(); }
  else if (q.labusa != null) { const c = S.cfr[+q.labusa], x = LAB[+q.labusa]; S.tipo = c.t; S.vbMan = S.fbMan = ''; if (S.sezione === 'sub') { S.subN = x.n; if (x.n > 1) S.subConf = x.conf; } S.vista3 = 'cassa'; S.passo = 3; riempiForm(); ricalcola(); vista3(); window.scrollTo({ top: 0 }); toast(`${x.T.nome}: ora è la tua cassa`); }
});
new ResizeObserver(() => { if (S.vista3 === 'lab' && LAB.length) { labGrafico(); labFreq(); } }).observe($('labGraf').parentElement);
// ---------- Guida: che tipo di cassa ----------
// consiglio per la cassa voluta; se hai scelto tu com'è fatta la cassa vale la tua scelta
function consigliaT(cassa, forza) {
  const gT = forza || S.gTipo;
  const c = Guida.consiglia(S.gUso, cassa, S.gMus); if (!c) return null; c.tipoC = c.tipo;
  if (gT && gT !== c.tipo && (cassa === 'sub' || !SOLO_SUB[gT])) { const f = c.forme.find(x => x.k === gT); if (f) { c.tipo = gT; c.perche = f.come; c.scelta = f; } }
  return c;
}
function guidaVol() { return consigliaT(S.gCassa); }
function guidaOra() { return S.gFatto === 'si' && S.gEff ? consigliaT(S.gEff.c, S.gEff.t) || guidaVol() : guidaVol(); }
function guidaUI() {
  if (CONTO) return;
  const el = $('guida'), seg = (k, op) => `<div class="seg" data-gk="${k}">${op.map(([v, n]) => `<button type="button" data-v="${v}" aria-pressed="${S[k] === v}">${n}</button>`).join('')}</div>`;
  if (!Guida.USI[S.gUso]) S.gUso = ''; if (!(Guida.CASSE[S.gUso] || []).includes(S.gCassa)) S.gCassa = '';
  const vol = guidaVol(); let h = `<b class="dom">Dove la userai?</b>${seg('gUso', Object.entries(Guida.USI))}`;
  if (S.gUso) h += `<b class="dom">Che cassa vuoi?</b>${seg('gCassa', Guida.CASSE[S.gUso].map(k => [k, Guida.F[k].n]))}`;
  if (S.gCassa) h += `<b class="dom">Che cosa ascolterai di più?</b>${seg('gMus', Object.entries(Guida.MUSICA))}`;
  let k = '', c = guidaOra();
  if (vol) {
    const att = S.gFatto ? null : soluzione(vol), sol = att && att.sol;
    if (ATTESA) k = '<div class="gCons"><p role="status" style="margin:0"><b>Aggiorno la cassa…</b></p></div>';
    else if (S.gFatto || sol) {
      const x = S.gFatto ? acquisti.costi : sol.costi, nota = S.gFatto === 'si' ? S.gNota : sol && sol.nota; if (sol && sol.eff) c = consigliaT(sol.eff.c, sol.eff.t);
      const rg = (t, b, p) => `<div><dt>${t}</dt><dd><b>${b}</b>${p}</dd></div>`, SU = { morbido: 'Basso leggero e controllato.', bilanciato: 'Risposta regolare, va bene con tutto.', profondo: 'Scende di più, con una cassa un po\' più grande.', potente: 'Più colpo sui bassi.' }, su = (sol && sol.S && sol.S.suono) || c.suono;
      const fuori = S.gFatto === 'si' && num(S.gBud) && x && spesaDi(x) > num(S.gBud) + 0.5, no = (sol && !sol.S) || (S.gFatto === 'si' && S.gNotaG === 'no' && (fuori || !S.gMin));
      const legato = Object.values(S.gMar || {}).some(Boolean) || [S.drv, ...(S.sezione === 'comp' ? S.comp.map(q => q.d) : [])].some(d => d && d.scelto);
      const parte = sol && sol.minimo ? Math.ceil(sol.minimo / 10) * 10 : S.gMin ? Math.ceil(S.gMin / 10) * 10 : 0;
      k = `<div class="gCons"${no ? ' data-no="1"' : ''}>` + (nota ? `<p class="gEsito" data-g="${no || S.gNotaG === 'no' ? 'no' : 'quasi'}">${nota}</p>` : '')
        + (no ? '' : `<h4>Ti consiglio: ${x && x.n > 1 ? x.n + ' × ' : ''}${c.f.n.toLowerCase()}, ${NOMI_T[c.tipo]}</h4><p>${c.perche}</p><dl>${rg('Altoparlanti', c.vie, x && sol ? sol.nomi : '')}${rg('Uniti o separati', c.unione[0], c.unione[1])}${rg('Forma', c.f.orient === 'orizzontale' ? 'Orizzontale' : 'Verticale', c.f.forma)}${rg('Suono', Calc.SUONI[su].nome, SU[su])}</dl>${x ? spesaHtml(x) : ''}`)
        + `<details class="more"><summary>Che differenza c'è con le altre casse</summary><ul class="gForme">${c.forme.map(f => `<li data-g="${f.g}"><b>${f.nome}</b>${f.come} <em>${f.t}</em></li>`).join('')}</ul></details>`
        + (S.gFatto === 'si' ? `<p id="gStato" style="margin:14px 0 0"><b>Consiglio applicato.</b> Se cambi una risposta o la cifra, la cassa si aggiorna da sola.</p><div class="gTasti">${(fuori && S.gNotaG !== 'no') || (S.gNotaG === 'no' && (!S.gMin || legato)) ? '<button type="button" class="pri" data-gfai="rientra">Trova tu la cassa nella cifra</button>' : ''}${S.gNotaG === 'no' && parte ? `<button type="button" data-gfai="alza" data-e="${parte}">Porta il budget a ${eur(parte)}</button>` : ''}<button type="button" class="${fuori ? '' : 'pri'}" data-gfai="avanti">Scegli l'altoparlante</button>${G_PRIMA ? '<button type="button" data-gfai="indietro">Torna a com\'era prima</button>' : ''}</div>`
          : `<div class="gTasti">${no ? (parte ? `<button type="button" class="pri" data-gfai="alza" data-e="${parte}">Porta il budget a ${eur(parte)}</button>` : '') : '<button type="button" class="pri" data-gfai="segui">Segui il consiglio</button>'}<button type="button" data-gfai="ignora">Ignora e personalizza</button></div>`) + '</div>';
    } else k = '<div class="gCons"><p role="status" style="margin:0"><b>Calcolo la cassa migliore…</b></p></div>';
  } else h += `<p class="mut" style="margin:14px 0 0">${!S.gUso ? 'Tre risposte e ti dico quale cassa conviene. Se sai già cosa vuoi, vai avanti.' : 'Rispondi per vedere il consiglio.'}</p>`;
  tipoUI(vol); spesaUI(vol); avzUI(vol);
  const ec = $('guidaCons'); if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; }
  if (ec.dataset.h !== k) { const ap = ec.querySelector('details'), o = ap && ap.open; ec.innerHTML = k; ec.dataset.h = k; if (o && ec.querySelector('details')) ec.querySelector('details').open = true; }
  const p = $('drvPer'); p.hidden = !(c && S.gFatto && (S.sezione === 'sub' ? c.cassa === 'sub' : c.cassa !== 'sub' && S.comp[S.compSel] && viaDi(S.comp[S.compSel]) === 'bassi')); if (!p.hidden) p.textContent = `Per la tua cassa (${c.f.n.toLowerCase()}): ${c.f.d ? `${c.f.vie[0] === 'full' ? 'full range' : c.f.vie[0] === 'coax' ? 'coassiale' : 'woofer'} da ${n0(c.f.d[0] / 25.4)}" a ${n0(c.f.d[1] / 25.4)}"` : 'un subwoofer'}, Qts ${c.tipo === 'chiusa' ? 'tra 0,40 e 0,80' : 'tra 0,25 e 0,45'}.`;
}
// com'è fatta la cassa: quella giusta già scelta, le altre con il loro colore
function tipoUI(c) {
  $('gTipoB').hidden = !c; if (!c) return; const sub = c.cassa === 'sub', att = c.tipo;
  const h = TIPI_G.filter(([k]) => sub || !SOLO_SUB[k] || k === 'labirinto').map(([k, n]) => { const f = c.forme.find(x => x.k === k) || { g: 'no', t: '' }; return `<button type="button" data-gt="${k}" data-g="${f.g}"${!sub && SOLO_SUB[k] ? ' data-no="1"' : ''} aria-pressed="${k === att}" title="${esc(f.t)}">${n}</button>`; }).join('');
  const e = $('gTipoS'); if (e.dataset.h !== h) { e.innerHTML = h; e.dataset.h = h; }
  const f = c.forme.find(x => x.k === att), p = $('gTipoP'); p.className = 'gPer giuN'; p.innerHTML = f ? `<span data-g="${f.g}">${esc(f.t)}</span>` : '';
}
$('guidaBox').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const k = b.parentElement.dataset.gk;
  if (b.dataset.gn) { S.gN = +b.dataset.gn; cambiato(); return; }
  if (b.dataset.gbm) { S.gBudM = b.dataset.gbm; cambiato(); return; }
  if (b.dataset.gbr != null) { S.gBud = b.dataset.gbr; $('gBud').value = S.gBud; cambiato(); return; }
  if (b.dataset.gt) { const t = b.dataset.gt, v = guidaVol(); if (b.dataset.no) { const f = v.forme.find(x => x.k === t); toast(`${b.textContent}: ${f ? f.t : 'non adatta'}`); return; } S.gTipo = t === v.tipoC ? '' : t; cambiato(); return; }
  if (k) { if (S[k] === b.dataset.v) return; S[k] = b.dataset.v; S.gTipo = ''; if (k !== 'gMus') { S.gN = S.gBudQ = ''; S.gMar = {}; [S.drv, S.subDrv, ...S.comp.map(x => x.d)].forEach(d => { if (d) delete d.scelto; }); } if (k === 'gUso' && !(Guida.CASSE[S.gUso] || []).includes(S.gCassa)) S.gCassa = ''; cambiato(); return; }
  const f = b.dataset.gfai, c = guidaVol(); if (!c) return;
  if (f === 'segui') segui();
  if (f === 'alza') { S.gBud = b.dataset.e; $('gBud').value = S.gBud; cambiato(); }
  if (f === 'rientra') { S.gMar = {}; [S.drv, S.subDrv, ...S.comp.map(x => x.d)].forEach(d => { if (d) { delete d.scelto; d.messo = 1; } }); riottimizza(); }
  if (f === 'ignora') { S.gFatto = 'no'; S.gAuto = 0; filtraPer(c); salva(); guidaUI(); passo(1, true); toast('Nessuna modifica: scegli tu altoparlante e cassa'); }
  if (f === 'avanti') passo(1, true);
  if (f === 'indietro' && G_PRIMA) { const g = {}; [...RISPOSTE, 'gTipo'].forEach(q => { g[q] = S[q]; }); S = Object.assign({}, G_PRIMA, g, { gFatto: '', gAuto: 0, gEff: null, gNota: '', passo: 0, vista3: 'cassa' }); G_PRIMA = null; if (S.sezione === 'comp' && S.comp[S.compSel]) S.drv = S.comp[S.compSel].d; riempiForm(); ricalcola(); toast('Progetto di prima ripristinato'); }
});
// ---------- Budget: la cifra è un tetto. Ogni proposta è un progetto vero, calcolato con i suoi costi ----------
// quanto resta per l'amplificatore, cavi compresi; null = nessun limite
function limiteAmp(n) { const b = num(S.gBud), m = S.gBudM || 'tutto'; if (S.gFatto !== 'si' || !b || m === 'casse' || !P) return null; if (m === 'amp') return b; const v = vociCassa(); return Math.max(0, b - (v.una + v.riserva) * n); }
function altoparlantiPer(c, x, dSub) {
  const f = c.f, Q = QUOTE_VIE[f.vie.length], M = S.gMar || {}, sub0 = S.sezione === 'sub' ? S.drv : S.subDrv || DEF.drv, vecchi = S.comp || []; let resto = x;
  return f.vie.map((r, i) => [r, i]).reverse().map(([r, i]) => { // prima tweeter e midrange, quello che avanza va al woofer
    const sub = r === 'sub', dd = sub ? dSub || SUB_D[c.uso] || SUB_D.casa : i === 0 ? f.d : r === 'mid' ? [80, 140] : null, m = x == null ? null : i === 0 ? Math.max(0, resto) : x * Q[i];
    const q = sub ? { d: sub0 } : vecchi.find(y => y.ruolo === r && y.d.nome), misura = q && (sub || !dd || (diamMm(q.d) >= dd[0] * 0.93 && diamMm(q.d) <= dd[1] * 1.12));
    const tieni = q && q.d.nome && !M[r] && (q.d.scelto || (m == null && !q.d.messo && misura));
    const u = ambitoDi(c), d = tieni ? q.d : diPartenza(r, u, dd, i === 0 ? c.tipo : 'chiusa', m, M[r]) || (!M[r] && diPartenza(r, '', dd, c.tipo, m)) || null; if (!d) return null;
    if (x != null) { const w = prezzoDi(d, r); resto -= w.eur * (w.come === 'stimato' ? 1 + RISERVA : 1); }
    return { ruolo: r, d };
  }).reverse();
}
// progetto e costi senza disegnare niente
function conta() {
  DER = deriva(); if (DER.soloTw) return false; const inp = input(); if (!valido(inp.driver)) return false;
  P = Calc.progetta(inp); P.imb = Calc.imbottitura(P); P.xo = Calc.crossover(P, inp.xo); DIST = Calc.distinta(P.xo, P.d); const [a, b] = S.lastra.split('x').map(Number); P.nest = Calc.nesting(P.pannelli, a, b, num(S.kerf) || 4);
  amplificatore(); acquisti(); return true;
}
// mette in S la cassa c, n pezzi, con al massimo x euro di altoparlanti per cassa (null = nessun limite)
function applica(c, n, x, spl, dSub) {
  const f = c.f, D = altoparlantiPer(c, x, dSub); if (D.some(q => !q)) return false;
  if (c.cassa === 'sub') { cambiaSezione('sub'); S.drv = S.subDrv = D[0].d; S.subUso = c.uso === 'auto' ? 'auto' : 'casa'; S.subFiltro = 'attivo'; S.subFc = 80; S.subN = 1; }
  else {
    if (S.sezione === 'comp') { if (S.comp[S.compSel]) S.comp[S.compSel].d = S.drv; } else S.subDrv = S.drv;
    const v = S.comp; S.sezione = 'comp'; S.comp = D.map(y => { const o = v.find(q => q.ruolo === y.ruolo); return o ? Object.assign({}, o, { d: y.d }) : { ruolo: y.ruolo, d: y.d }; });
    S.compSel = 0; S.drv = S.comp[0].d; S.camere = f.unione === 'camere'; S.impila = false;
  }
  Object.assign(S, { tipo: c.tipo, suono: c.suono, prop: f.prop, orient: f.orient, posDrv: f.pos, vbMan: '', fbMan: '', wFisso: '', hFisso: '', dFisso: '', modoMis: 'spazio', ampUso: c.uso === 'auto' ? 'auto' : 'casa', ampConf: 'integrato', ampSpl: spl || c.spl, ampSel: '', nCasse: n, gEff: { c: c.cassa, n, t: c.tipo }, attacchi: ['pro', 'strumenti'].includes(c.uso) ? 'speakon' : 'vaschetta', gFatto: 'si' });
  if (S.t && c.cassa !== 'sub') S.t = c.cassa === 'torre' || c.cassa === 'top' || c.cassa === 'basso' ? '19' : '16';
  if (c.cassa === 'torre') { S.modoMis = 'esatte'; S.wFisso = String(Math.ceil((driver(S.comp[0].d).dout + 62) / 10) * 10); S.hFisso = '900'; } // alta e stretta: il volume va in profondità
  if (c.cassa === 'scrivania') S.ampDist = 1; else if (num(S.ampDist) < 1.5) S.ampDist = 3;
  if (!conta()) return false;
  const J = giudiziOra(); // tagli e suono adatti agli altoparlanti messi
  if (J) { if (J.fcIdeale) S.xoFc = J.fcIdeale; if (J.fc1Ideale) S.xoFc1 = J.fc1Ideale; if (J.suono[S.suono] && J.suono[S.suono][0] === 'no') S.suono = Object.keys(J.suono).find(k => J.suono[k][0] === 'ok') || S.suono;
    ['t', 'portaTipo'].forEach(k => { if (J[k][S[k]] && J[k][S[k]][0] !== 'ok') S[k] = Object.keys(J[k]).find(v => J[k][v][0] === 'ok') || S[k]; }); ['doppio', 'rinforzo'].forEach(k => { S[k] = J[k][!!S[k]][0] === 'ok' ? !!S[k] : !S[k]; });
    const L = ['basso', 'medio', 'forte', 'max']; let i = L.indexOf(S.ampSpl); while (i > 0 && J_AMP && J_AMP.ampSpl[L[i]] && J_AMP.ampSpl[L[i]][0] !== 'ok') i--; S.ampSpl = L[i]; if (!conta()) return false; }
  return true;
}
// cerca il progetto migliore che sta nella cifra; se quella cassa non ci sta scende alla più vicina che ci sta
function risolvi() {
  const S0 = S, P0 = P, D0 = DIST, A0 = AMPV, R0 = DER, J0 = J_AMP, T0 = TWX, C0 = acquisti.costi, b = num(S.gBud), m = S.gBudM || 'tutto', base = JSON.stringify(Object.assign({}, S, { gFatto: 'si' }));
  let minV = Infinity, minT = Infinity; const vol = guidaVol(), n0v = Math.max(1, num(S.gN) || vol.f.casse);
  const prova = (c, n, x, spl, dSub) => { S = JSON.parse(base); if (S.sezione === 'comp' && S.comp[S.compSel]) S.drv = S.comp[S.compSel].d; let ok = false; try { ok = applica(c, n, x, spl, dSub); } catch (e) { console.error(e); } if (!ok) return null;
    const k = acquisti.costi, t = cautaDi(k), va = m === 'casse' || ['ok', 'quasi'].includes(k.ampG), sta = !b || (t <= b && va && k.n === n); if (va) { minT = Math.min(minT, t); if (c.cassa === vol.cassa && n === n0v) minV = Math.min(minV, t); } return { S, costi: k, t, va, sta, D: c.cassa === 'sub' ? [S.drv] : S.comp.map(q => q.d) }; };
  const cerca = (c, n, spl, dSub) => {
    if (!b) return prova(c, n, null, spl, dSub);
    if (m === 'amp') { for (const x of [null, 250, 120, 60, 0]) { const r = prova(c, n, x, spl, dSub); if (r && r.sta) return r; } return null; }
    let best = prova(c, n, 0, spl, dSub), r = best; if (!best) return null;
    const fisso = k => k.una - k.spk, cap = m === 'casse' ? b : b * quotaCasse(c); if (!best.sta) { for (const q of [45, 100, 180, 320]) { const y = prova(c, n, q, spl, dSub); if (y && y.sta) { best = y; break; } if (y && y.va && y.t > b * 1.6) break; } if (!best.sta) return null; r = best; }
    let x = Math.max(cap / n - fisso(r.costi), best.costi.spk + (b - best.t) / n * 0.8), alto = Infinity; const visti = {};
    for (let i = 0; i < 6 && x > 5; i++) {
      const k = Math.round(x); if (visti[k]) break; visti[k] = 1; r = prova(c, n, x, spl, dSub); if (!r) break;
      if (r.sta) { if (r.costi.spk >= best.costi.spk) best = r; const av = (m === 'casse' ? b : Math.max(cap, b - r.costi.amp)) / n - r.costi.una - r.costi.riserva / n; if (av < 12) break; x = Math.min(x + av * 0.9, alto * 0.97); }
      else { alto = Math.min(alto, x); x -= Math.max(x * 0.12, r.va ? (r.t - b) / n : x * 0.25); }
    }
    return best;
  };
  let sol = null; CONTO = true;
  try {
    const casse = [vol.cassa, ...(Object.keys(S.gMar || {}).some(k => S.gMar[k]) ? [] : SCENDI[vol.cassa] || []).filter(k => Guida.CASSE[S.gUso].includes(k))], scelto = (vol.cassa === 'sub' ? [S.sezione === 'sub' ? S.drv : S.subDrv || {}] : S.comp.map(q => q.d)).some(d => d && d.scelto), T = [];
    casse.forEach((k, i) => { if (i && scelto) return; const c = consigliaT(k); if (!c) return; [...new Set([n0v, Math.min(n0v, c.f.casse)])].forEach(n => { T.push([c, n, c.spl]); if (c.spl !== 'medio') T.push([c, n, 'medio']); T.push([c, n, 'basso']); if (k === 'sub') T.push([c, n, 'medio', [165, 230]]); }); });
    if (!S.gTipo && vol.tipo === 'reflex' && !scelto && vol.forme.some(x => x.k === 'chiusa' && x.g !== 'no')) { const c = consigliaT(vol.cassa, 'chiusa'); T.push([c, n0v, c.spl]); if (vol.cassa === 'sub') T.push([c, n0v, 'medio', [165, 230]]); }
    for (const [c, n, spl, dSub] of T) { const r = cerca(c, n, spl, dSub); if (!r) { if (!b) break; continue; } sol = Object.assign(r, { eff: { c: c.cassa, n, t: c.tipo }, piano: spl !== c.spl ? (spl === 'medio' ? 'medio' : 'moderato') : '', piccolo: !!dSub }); break; }
  } finally { CONTO = false; S = S0; P = P0; DIST = D0; AMPV = A0; DER = R0; J_AMP = J0; TWX = T0; acquisti.costi = C0; }
  const nomeN = (k, n) => `${n === 1 ? '1' : n} × ${Guida.F[k].n.toLowerCase()}`, che = m === 'casse' ? ' per le sole casse' : m === 'amp' ? ' per il solo amplificatore' : '';
  if (!sol) return { minimo: isFinite(minT) ? minT : 0, nota: b && isFinite(minT) ? `Con ${eur(b)}${che} non si riesce a fare una cassa valida: la più economica per questa scelta parte da circa ${eur(Math.ceil(minT / 10) * 10)}.` : 'Con queste scelte non trovo una combinazione valida: cambia marca, tipo di cassa o numero.' };
  sol.minimo = isFinite(minV) ? minV : 0; sol.nota = '';
  const chi = sol.eff.t !== vol.tipo && sol.eff.c === vol.cassa;
  if (chi) sol.nota = `Con ${eur(b)}${che} ci sta solo la versione chiusa${sol.piccolo ? ' e più piccola' : ''}: scende un po' meno, ma suona pulita.`;
  else if (sol.eff.c !== vol.cassa || sol.eff.n !== n0v) sol.nota = `${nomeN(vol.cassa, n0v)}: ${isFinite(minV) ? `si parte da circa ${eur(Math.ceil(minV / 10) * 10)}` : 'non ci sta'}. Con ${eur(b)}${che} il meglio è ${nomeN(sol.eff.c, sol.eff.n)}.`;
  else if (sol.piccolo) sol.nota = `Con ${eur(b)}${che} ci sta un sub più piccolo del solito, per un ascolto non troppo forte.`;
  else if (sol.piano) sol.nota = `Con ${eur(b)}${che} e gli amplificatori dell'elenco arrivi a un volume ${sol.piano}.`;
  sol.nomi = sol.D.map(d => esc(d.nome)).join(', '); return sol;
}
// soluzione per le risposte di adesso, tenuta da parte finché non cambiano
function chiaveSol() { const fermo = d => d && !d.messo ? [d.nome, d.prezzo, d.scelto, d.z] : 0; return JSON.stringify([RISPOSTE.map(k => S[k] || ''), S.sezione, fermo(S.drv), fermo(S.subDrv), (S.comp || []).map(c => [c.ruolo, fermo(c.d)]), S.finEff, S.frDiv, S.frEff, S.finLuc, S.materiale, S.ampStanza, S.cavoL]); }
function soluzione() { const k = chiaveSol(); if (SOL.k === k) return SOL; clearTimeout(solTimer); solTimer = setTimeout(() => { if (S.gFatto || !guidaVol()) return; SOL = { k: chiaveSol(), sol: risolvi() }; guidaUI(); }, 30); return null; }
// una risposta è cambiata: se il consiglio è già applicato la cassa si rifà da sola
function cambiato(dopo) { if (!guidaVol()) S.gFatto = ''; else if (S.gFatto === 'no' ) S.gFatto = ''; ATTESA = !!(S.gAuto && guidaVol()); salva(); dipingi(); if (P && !S.gFatto) amplificatore(); if (ATTESA) { clearTimeout(camTimer); camTimer = setTimeout(riottimizza, dopo || 60); } }
function metti(sol) {
  const tieni = {}; ['passo', 'vista3', 'esploso', 'gUso', 'gCassa', 'gMus', 'gTipo', 'gN', 'gBud', 'gBudM', 'gBudQ', 'gMar', 'vis', 'vista'].forEach(k => { tieni[k] = S[k]; });
  S = Object.assign({}, S, JSON.parse(JSON.stringify(sol.S)), tieni, { gFatto: 'si', gAuto: 1, gNota: sol.nota, gNotaG: '', gMin: 0 }); if (S.sezione === 'comp') { S.compSel = Math.min(S.compSel || 0, S.comp.length - 1); S.drv = S.comp[S.compSel].d; } else S.subDrv = S.drv;
  $('avzE').hidden = true; riempiForm(); ricalcola(); salva();
}
function riottimizza() {
  clearTimeout(camTimer); ATTESA = false; if (!guidaVol()) return false; const sol = risolvi();
  if (!sol.S) { S.gNota = sol.nota + (S.gFatto === 'si' ? ' Nel 3D resta la cassa di prima.' : ''); S.gNotaG = 'no'; S.gMin = sol.minimo; if (!S.gFatto) SOL = { k: chiaveSol(), sol }; salva(); guidaUI(); return false; }
  metti(sol); return true;
}
function segui() {
  salva(); const prima = JSON.parse(JSON.stringify(S)), a = soluzione(), sol = a && a.sol ? a.sol : risolvi(); if (!sol.S) return; G_PRIMA = prima;
  drvAperto = false; metti(sol); filtraPer(guidaOra()); guidaUI(); passo(1, true); toast(`Consiglio applicato: ${sol.D.map(d => d.nome).join(', ')}. Cambiali quando vuoi`);
}
function spesaHtml(x) {
  const b = num(S.gBud), m = S.gBudM || 'tutto', casse = x.n === 1 ? '1 cassa' : `${x.n} casse`, riga = (t, p, v, k) => `<div${k ? ` class="${k}"` : ''}><span>${t}${p ? `<small>${p}</small>` : ''}</span><b>${v}</b></div>`;
  let g = '', t = ''; if (b) { const diff = b - spesaDi(x), ris = m === 'amp' ? 0 : x.riserva;
    if (diff >= -0.5) { g = 'ok'; t = diff < 10 ? 'Ci stai, giusto nella cifra.' : `Ci stai: restano circa ${eurT(diff)}.`; if (ris > 1) { if (diff >= ris) t += ` Bastano anche se gli altoparlanti stimati costano il 30 % in più.`; else { g = 'quasi'; t += ' Il margine è piccolo per i prezzi stimati: controllali prima di comprare.'; } } }
    else { g = 'no'; t = `Con le modifiche fatte a mano superi la cifra di circa ${eurT(-diff)}.`; } }
  const fuori = k => b && m !== 'tutto' && m !== k ? ' · non contato nella cifra' : '';
  return `<div class="gCosti"><h5>Quanto costa</h5>${riga('Altoparlanti', 'per una cassa', eurT(x.spk))}${riga('Legno, finitura e accessori', 'per una cassa', eurT(x.mat))}${x.xo ? riga('Crossover', 'per una cassa', eurT(x.xo)) : ''}${riga(`Solo ${casse}`, `${x.n > 1 ? eurT(x.una) + ' l\'una' : 'tutto compreso'}${fuori('casse')}`, eurT(x.casse), 'gSub')}${riga('Amplificatore e cavi', `${x.ampNome ? esc(x.ampNome) : 'nessuno adatto'}${fuori('amp')}`, x.ampNome ? eurT(x.amp) : '—', 'gSub')}${riga('Totale', '', eurT(x.tot), 'gTot')}${t ? `<p class="gEsito" data-g="${g}">${t}</p>` : ''}
    <p class="mut">${x.stimati.length ? `Prezzo stimato, da controllare: ${x.stimati.map(esc).join(', ')}. ` : 'Altoparlanti, amplificatore e filtri hanno prezzi letti nei negozi a fine 2026. '}Legno e finitura sono indicativi, senza spedizione. Se conosci un prezzo scrivilo nella casella dell'altoparlante, 0 se ce l'hai già.</p></div>`;
}
function spesaUI(c) {
  $('gSpesa').hidden = !c; if (!c) return; const b = num(S.gBud), m = S.gBudM || 'tutto', n = num(S.gN) || c.f.casse, q = Math.round(quotaCasse(c) * 100);
  $('gN').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.gn === n)));
  $('gBudM').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.gbm === m)));
  $('gBudR').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.gbr === String(S.gBud || ''))));
  if (document.activeElement !== $('gBud')) $('gBud').value = S.gBud || '';
  $('gBudL').firstElementChild.firstChild.data = { tutto: 'Euro per casse e amplificatore', casse: 'Euro per tutte le casse', amp: 'Euro per l\'amplificatore' }[m];
  $('gBudQL').hidden = !(b && m === 'tutto'); $('gBudQ').value = q; $('gBudQv').textContent = `Punto a: casse ${eur(b * q / 100)}, amplificatore ${eur(b * (100 - q) / 100)}`;
}
$('gBud').addEventListener('input', e => { const v = num(e.target.value); S.gBud = v > 0 ? String(v) : ''; cambiato(600); });
$('gBudQ').addEventListener('input', e => { S.gBudQ = e.target.value; cambiato(350); });
$('d_prezzo').addEventListener('change', () => { if (S.gFatto === 'si' && num(S.gBud)) riottimizza(); });
// ---------- Modalità avanzata: una marca per ogni altoparlante ----------
$('avzB').addEventListener('click', () => { const p = $('avzP'), a = p.hidden; p.hidden = !a; $('avzB').setAttribute('aria-expanded', String(a)); if (a) avzUI(guidaVol()); });
function avzUI(vol) {
  if ($('avzP').hidden) return; const c = vol && guidaOra(), L = $('avzL'), N = $('avzN'), E = $('avzE');
  if (!c) { N.textContent = 'Prima rispondi alle tre domande nel passo "Tipo": così so quale cassa fare e quali marche hanno l\'altoparlante giusto.'; if (L.dataset.h !== '') { L.innerHTML = ''; L.dataset.h = ''; } E.hidden = true; return; }
  const b = num(S.gBud), m = S.gBudM || 'tutto'; N.textContent = `Scelgo io il modello migliore della marca${b ? `, restando dentro ${eur(b)}` : ''}, e rifaccio cassa, crossover e amplificatore.`;
  const h = c.f.vie.map((r, i) => {
    const sub = r === 'sub', dd = sub ? SUB_D[c.uso] || SUB_D.casa : i === 0 ? c.f.d : r === 'mid' ? [80, 140] : null, el = adattiA(r, ambitoDi(c), dd, i === 0 ? c.tipo : 'chiusa'), mm = {}; el.forEach(x => { if (x.marca) { const o = mm[x.marca] = mm[x.marca] || { min: Infinity, n: 0, vero: false }; o.n++; if (x.caut < o.min) { o.min = x.caut; o.eur = x.eur; o.vero = x.vero; } } });
    const tetto = b && m !== 'amp' ? b / nGuida(c) : Infinity, sel = (S.gMar || {})[r] || '', d = sub ? S.drv : (S.comp.find(x => x.ruolo === r) || {}).d, z = S.gFatto && d && d.nome && prezzoDi(d, r);
    return `<label><span>Marca del ${NOME_MAR[r]}</span><select data-mar="${r}"><option value="">Decide l'app</option>${Object.keys(mm).sort((x, y) => x.localeCompare(y)).map(k => { const o = mm[k], no = o.min > tetto; return `<option value="${esc(k)}"${k === sel ? ' selected' : ''}${no ? ' disabled' : ''}>${esc(k)}, da ${eur(o.eur)}${o.vero ? '' : ' (stima)'}${no ? ', fuori budget' : ''}</option>`; }).join('')}</select>${z ? `<small>Ora: ${esc(d.nome)}, ${eur(z.eur)}${z.come === 'stimato' ? ' (stima)' : ''}</small>` : ''}</label>`; }).join('');
  if (L.dataset.h !== h) { L.innerHTML = h; L.dataset.h = h; }
}
$('avzL').addEventListener('change', e => {
  const r = e.target.dataset.mar; if (!r) return; const prima = Object.assign({}, S.gMar), v = e.target.value, E = $('avzE'), sc = r === 'sub' ? S.drv : (S.comp.find(x => x.ruolo === r) || {}).d, era = sc && sc.scelto; S.gMar = Object.assign({}, S.gMar, { [r]: v }); if (sc) { delete sc.scelto; if (!v) sc.messo = 1; }
  if (!S.gFatto) G_PRIMA = JSON.parse(JSON.stringify(S)); const sol = risolvi();
  if (!sol.S) { S.gMar = prima; if (sc && era) sc.scelto = 1; $('avzL').dataset.h = ''; E.dataset.g = 'no'; E.textContent = `${v}: ${num(S.gBud) && sol.minimo ? `con questa marca servono almeno circa ${eur(Math.ceil(sol.minimo / 10) * 10)}, oltre la tua cifra. Ho lasciato la scelta di prima.` : 'non ha un modello adatto a questa cassa. Ho lasciato la scelta di prima.'}`; }
  else { metti(sol); E.dataset.g = 'ok'; E.textContent = `Fatto: ${sol.D.map(d => d.nome).join(', ')}. Totale ${eurT(sol.costi.tot)}. ${sol.nota}`; }
  E.hidden = false; avzUI(guidaVol());
});
function filtraPer(c) { $('fAmbito').value = ambitoDi(c); $('fMarca').value = ''; $('fTesto').value = ''; riempiMarche(); $('fTipo').value = S.sezione === 'sub' ? 'sub' : (S.comp[S.compSel] || { ruolo: 'woofer' }).ruolo; aggiornaLibreria(); }
// ---------- Verde, arancione, rosso sulle scelte ----------
function giudiziOra() {
  if (!P || !P.d) return null; const f = v => (S.sezione === 'comp' && S.comp.find(c => viaDi(c) === v) || {}).d, qtc = {}; Object.entries(Calc.SUONI).forEach(([k, v]) => { qtc[k] = v.qtc; });
  return Guida.giudizi({ S, P, d: P.d, sub: S.sezione === 'sub', vie: S.xoModo === '3vie' ? 3 : S.xoModo === '2vie' ? 2 : 1, ruolo: DER.ruolo, tw: f('alti'), mid: f('medi'), tipo: P.inp.tipo, qtc, consiglio: S.gFatto === 'si' || S.gFatto === 'no' ? guidaOra() : null });
}
function dipingi() { try { guidaUI(); const J = giudiziOra(); if (J) segna(J); } catch (e) { console.error(e); } }
// J: comando → [colore, motivo] oppure valore → [colore, motivo]
function segna(J) {
  const note = new Map();
  Object.entries(J).forEach(([k, g]) => {
    const el = k === 'nCasse' ? null : $(k), segs = k === 'nCasse' ? document.querySelectorAll('#ampCasse .seg, #arNum .seg') : el && el.classList.contains('seg') ? [el] : [];
    if (!el && !segs.length) return; let v = null, posto = null, nome = '';
    if (segs.length) segs.forEach(s => s.querySelectorAll('button').forEach(b => { const q = g[b.dataset.v || b.dataset.ncasse]; if (!q) { delete b.dataset.g; return; } b.dataset.g = q[0]; if (b.getAttribute('aria-pressed') === 'true') { v = q; posto = s; } }));
    else if (el.type === 'checkbox') { v = g[el.checked]; posto = el.closest('label'); }
    else if (el.tagName === 'SELECT') { v = g[el.value]; [...el.options].forEach(o => { if (o.dataset.t0 == null) { o.setAttribute('value', o.value); o.dataset.t0 = o.text; } const q = g[o.value], t = (q ? { ok: '✓ ', quasi: '~ ', no: '✗ ' }[q[0]] : '') + o.dataset.t0; if (o.text !== t) o.text = t; }); posto = el; }
    else if (Array.isArray(g)) { v = g; posto = el; } else return;
    if (!posto) return; if (el && !segs.length && el.type !== 'checkbox') { if (v) el.dataset.g = v[0]; else delete el.dataset.g; const l = el.closest('label'), sp = l && (l.querySelector('span') || l); nome = sp ? [...sp.childNodes].filter(n => n.nodeType === 3).map(n => n.data).join('').trim() : ''; }
    const dove = posto.closest('.g2,.g3') || posto.closest('label') || posto, L = note.get(dove) || []; note.set(dove, L); if (posto.closest('[hidden]') && !posto.closest('.fuoriPasso')) return;
    if (v && v[1] && (v[0] !== 'ok' || segs.length)) L.push(`<span data-g="${v[0]}">${{ ok: '✓', quasi: '≈', no: '✗' }[v[0]]} ${nome ? nome + ': ' : ''}${esc(v[1])}${/[.!]$/.test(v[1]) ? '' : '.'}</span>`);
  });
  note.forEach((L, dove) => { let n = dove.nextElementSibling; while (n && n.classList.contains('info')) n = n.nextElementSibling; if (!n || !n.classList.contains('giuN')) { if (!L.length) return; const p = document.createElement('div'); p.className = 'giuN'; p.setAttribute('role', 'status'); (n ? n.before(p) : dove.parentElement.append(p)); n = p; } const h = L.join(''); if (n.innerHTML !== h) n.innerHTML = h; });
}
// ---------- Titolo sul palco, passi e sezioni del progetto ----------
function titoli() {
  const v = document.body.dataset.v || 'cassa', sub = S.sezione === 'sub', mis = P ? `${n0(P.ext.W)} × ${n0(P.ext.H)} × ${n0(P.ext.D)} mm` : '';
  const a = AMPV && AMPV.sel && AMPV.sel.a, st = Stanze.S[S.arSt] || Stanze.S.salotto, f3 = P ? $('kfig').querySelectorAll('b')[2] : null;
  const scende = f3 && /\d/.test(f3.textContent) ? `, scende a ${f3.textContent}` : '';
  const T1 = { cassa: sub ? 'Il tuo sub' : 'La tua cassa', xo: 'Il crossover', amp: 'L\'amplificatore', ar: 'La tua stanza', lab: 'A confronto', prog: 'Il tuo progetto' }[v];
  const T2 = { cassa: P ? `${n0(P.vNet)} litri${scende}, ${mis}` : 'Scegli un altoparlante per cominciare', xo: DIST && DIST.righe && DIST.righe.length ? `${DIST.righe.length} ${DIST.righe.length === 1 ? 'componente' : 'componenti'} sulla basetta` : 'Nessun filtro passivo in questo progetto', amp: a ? `${a.m} ${a.n}` : 'Scegline uno dalla lista', ar: `${st.nome}${S.arSera ? ', luci della sera' : ''}`, lab: P ? `${P.d && P.d.nome ? P.d.nome : 'Lo stesso altoparlante'} in casse diverse` : 'Scegli prima un altoparlante', prog: P ? `${P.d && P.d.nome ? P.d.nome + ', ' : ''}${mis}` : 'Con il solo tweeter non c\'è una cassa: aggiungi un altro altoparlante in Costruisci' }[v];
  if ($('titolo').textContent !== T1) $('titolo').textContent = T1; if ($('sotto').textContent !== T2) $('sotto').textContent = T2;
}
const PASSI = [['guidaBox', 'Tipo'], ['sezioneBox', 'Altoparlante', 'formDrv'], ['spazio', 'Misure'], ['form', 'Suono'], ['finituraBox', 'Aspetto']];
function passo(n, su) {
  const vis = PASSI.map((p, i) => i).filter(i => !$(PASSI[i][0]).hidden); if (!vis.includes(n)) n = vis.reduce((x, i) => i <= n ? i : x, vis[0]);
  S.passo = n; PASSI.forEach(([id, , id2], i) => [id, id2].forEach(q => q && $(q).classList.toggle('fuoriPasso', i !== n)));
  $('passiBar').innerHTML = vis.map(i => `<button type="button" data-passo="${i}" aria-pressed="${i === n}">${PASSI[i][1]}</button>`).join('');
  const b = $('passiBar').querySelector('[aria-pressed=true]'); if (b) $('passiBar').scrollLeft = b.offsetLeft - $('passiBar').clientWidth / 2 + b.offsetWidth / 2;
  const k = vis.indexOf(n); $('indietro').hidden = k <= 0; $('avanti').textContent = k < vis.length - 1 ? 'Avanti' : 'Vedi il progetto'; $('avanti').dataset.a = k < vis.length - 1 ? vis[k + 1] : 'prog'; $('indietro').dataset.a = vis[k - 1];
  if (su) { salva(); const y = document.querySelector('.foglio').getBoundingClientRect().top + scrollY; if (scrollY > y) window.scrollTo({ top: Math.max(0, y - 90) }); }
}
$('passiBar').addEventListener('click', e => { const b = e.target.closest('[data-passo]'); if (b) passo(+b.dataset.passo, true); });
$('avanti').addEventListener('click', e => { const q = e.currentTarget.dataset.a; if (q === 'prog') { document.querySelector('#vista3 [data-v=prog]').click(); return; } passo(+q, true); });
$('indietro').addEventListener('click', e => passo(+e.currentTarget.dataset.a, true));
// porta in vista la casella aperta (il foglio scorre sopra il 3D, quindi basta il bordo dello schermo)
function allaCasella() { const c = $('compLista').children[S.compSel]; if (c) window.scrollTo({ top: Math.max(0, c.getBoundingClientRect().top + scrollY - 10), behavior: 'smooth' }); }
const SEZIONI = ['risposta', 'misure', 'taglio', 'imbottitura', 'acquisti', 'montaggio'];
function setSezione(id) {
  if (!SEZIONI.includes(id)) id = 'risposta'; S.sezP = id;
  document.querySelectorAll('#prog>section').forEach(s => s.classList.toggle('attiva', s.id === id));
  document.querySelectorAll('nav.scroll a').forEach(l => { const q = l.hash.slice(1) === id; if (q) { l.setAttribute('aria-current', 'true'); const n = l.parentElement; n.scrollLeft = l.offsetLeft - n.offsetLeft - n.clientWidth / 2 + l.offsetWidth / 2; } else l.removeAttribute('aria-current'); });
}
document.querySelector('nav.scroll').addEventListener('click', e => { const l = e.target.closest('a'); if (!l) return; e.preventDefault(); setSezione(l.hash.slice(1)); salva(); });
new MutationObserver(() => { titoli(); passo(S.passo || 0); }).observe($('kfig'), { childList: true, attributes: true });
new MutationObserver(titoli).observe($('ampDati'), { childList: true });
$('arVista').addEventListener('click', () => setTimeout(titoli)); $('arVista').addEventListener('change', () => setTimeout(titoli));

// ---------- Cosa vedere: cassa o solo crossover ----------
function vista3() {
  const v = ['xo', 'amp', 'ar', 'lab', 'prog'].includes(S.vista3) ? S.vista3 : 'cassa', xo = v === 'xo', am = v === 'amp', ar = v === 'ar';
  document.querySelectorAll('#vista3 button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
  document.body.dataset.v = v; $('xoVista').hidden = !xo; $('ampVista').hidden = !am; $('arVista').hidden = !ar; $('labVista').hidden = v !== 'lab';
  const sposta = (sez, posto, dentro) => {
    const two = document.querySelector('#' + sez + ' .two') || $(posto).querySelector('.two');
    if (dentro && two.parentElement !== $(posto)) $(posto).append(two);
    if (!dentro && two.parentElement === $(posto)) $(sez).querySelector('.wrap').append(two);
    $(sez).hidden = dentro;
  };
  sposta('crossover', 'xoPosto', xo); sposta('amplificatore', 'ampPosto', am);
  if (!xo) { $('xoSel').hidden = true; V3.sel(null); }
  V3.modo();
  if (am && P) amplificatore();
  if (v === 'prog') setSezione(S.sezP);
  if (v === 'lab') { labKey = ''; $('labW').value = S.labW || ''; $('labStop').textContent = S.labFermo ? 'Riparti' : 'Ferma'; labora(); labFreq(); } else cancelAnimationFrame(labRaf);
  titoli();
}
$('vista3').addEventListener('click', e => { const v = e.target.closest('button'); if (!v) return; S.vista3 = v.dataset.v; salva(); vista3(); window.scrollTo({ top: 0 }); });
document.addEventListener('click', e => { const r = e.target.closest('tr[data-ref], li[data-ref]'); if (!r || e.target.closest('a')) return; V3.sel(r.dataset.ref); if (S.vista3 === 'xo') su3D(); });
if (!S.arSt) S.arSt = 'salotto';
dipingi(); passo(S.passo || 0);
vista3();
}
