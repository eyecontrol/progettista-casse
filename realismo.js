// Resa realistica del 3D e onde sonore. Globale Reale.
// 1) luce: colori lineari, riflessi di uno studio, ombre morbide che si allargano con la distanza
// 2) materiali: legno con rilievo calcolato punto per punto (venature e pori scavati)
// 3) onde: somma delle sorgenti vere (cono per cono) e delle loro immagini riflesse da pareti, pavimento e soffitto
(function (g) {
  const C0 = 343; let T = null;
  const seme = s => { let x = s || 1; return () => { x = (x * 16807) % 2147483647; return x / 2147483647; }; };

  // ---------- luce e colori ----------
  function avvia(THREE) {
    if (T) return; T = THREE; const S = T.ShaderChunk, L = T.ShaderLib, lin = v => `${v} = pow(max(${v}, vec3(0.0)), vec3(2.2));`;
    // i colori scelti (e le immagini) sono come si vedono a schermo: qui diventano luce, e all'uscita tornano come a schermo
    S.color_fragment += '\n' + lin('diffuseColor.rgb'); S.emissivemap_fragment += '\n' + lin('totalEmissiveRadiance');
    L.sprite.fragmentShader = L.sprite.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + lin('diffuseColor.rgb'));
    ['basic', 'sprite', 'points', 'dashed'].forEach(k => { L[k].fragmentShader = L[k].fragmentShader.replace('#include <tonemapping_fragment>', ''); });
    // luci forti senza bruciare e senza cambiare le tinte (formula "neutral" di Khronos)
    S.tonemapping_pars_fragment = S.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) { color *= toneMappingExposure; float x = min(color.r, min(color.g, color.b)); float o = x < 0.08 ? x - 6.25 * x * x : 0.04; color -= o; float p = max(color.r, max(color.g, color.b)); if (p < 0.76) return color; float d = 0.24; float n = 1.0 - d * d / (p + d - 0.76); color *= n / p; float k = 1.0 - 1.0 / (0.15 * (p - n) + 1.0); return mix(color, vec3(n), k); }`);
    // ombra: cerca cosa fa ombra e quanto è lontano; vicino all'appoggio è netta, lontano si sfuma
    const p = S.shadowmap_pars_fragment, a = p.indexOf('float getShadow('), b = p.indexOf('#elif defined( SHADOWMAP_TYPE_PCF_SOFT )', a), i = p.indexOf('vec2 texelSize', a);
    if (a > 0 && b > i && i > a) S.shadowmap_pars_fragment = p.slice(0, i) + `
      float K = shadowRadius * 0.05, gira = 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), zb = 0.0, nb = 0.0, cerca = K * 0.10 + 1.5 / shadowMapSize.x;
      for (int i = 0; i < 8; i++) { float q = (float(i) + 0.5) / 8.0, an = float(i) * 2.399963 + gira; float z = unpackRGBAToDepth(texture2D(shadowMap, shadowCoord.xy + sqrt(q) * cerca * vec2(cos(an), sin(an)))); if (z < shadowCoord.z) { zb += z; nb += 1.0; } }
      if (nb > 0.5) { float pen = clamp((shadowCoord.z - zb / nb) * K, 1.2 / shadowMapSize.x, 0.05); shadow = 0.0;
        for (int i = 0; i < 24; i++) { float q = (float(i) + 0.5) / 24.0, an = float(i) * 2.399963 + gira; shadow += texture2DCompare(shadowMap, shadowCoord.xy + sqrt(q) * pen * vec2(cos(an), sin(an)), shadowCoord.z); }
        shadow /= 24.0; }
    ` + p.slice(b);
  }
  function renderer(r) { r.debug.checkShaderErrors = false; r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.CustomToneMapping; r.toneMappingExposure = 1; r.shadowMap.type = T.PCFShadowMap; }
  // quello che si riflette su vernice e metalli: uno studio con pannelli di luce, oppure una stanza
  function ambiente(ren, tipo) {
    const s = new T.Scene(), pm = new T.PMREMGenerator(ren), st = tipo === 'stanza', via = [];
    const m = (col, k) => { const q = new T.MeshBasicMaterial({ color: col, side: T.DoubleSide }); q.color.multiplyScalar(Math.pow(k || 1, 1 / 2.2)); via.push(q); return q; };
    const pz = (w, h, x, y, z, mt) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), mt); o.position.set(x, y, z); o.lookAt(0, 0, 0); s.add(o); via.push(o.geometry); };
    const f = new T.SphereGeometry(20, 24, 16), col = new Float32Array(f.attributes.position.count * 3), su = new T.Color(st ? 0xb9afa2 : 0xb4b8b4), giu = new T.Color(st ? 0x4a3d30 : 0x35474c), c = new T.Color();
    for (let i = 0; i < f.attributes.position.count; i++) { c.copy(giu).lerp(su, Math.max(0, Math.min(1, f.attributes.position.getY(i) / 24 + 0.5))); col.set([c.r, c.g, c.b], i * 3); }
    f.setAttribute('color', new T.BufferAttribute(col, 3)); const mf = new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }); via.push(f, mf); s.add(new T.Mesh(f, mf));
    if (st) { pz(5, 4, -9, 3, 3, m(0xeaf2ff, 5)); pz(3, 3, 1, 9, 2, m(0xffe6bf, 4)); pz(8, 3, 6, 2, 9, m(0xcfc4b4, 1.2)); }
    else { pz(7, 5, -7, 8, 6, m(0xffffff, 9)); pz(1.6, 9, 9, 2, 3, m(0xf2fbff, 7)); pz(1.2, 8, -10, 1, -2, m(0xffffff, 5)); pz(10, 2.4, 0, 3, 11, m(0xffffff, 1.6)); }
    const t = pm.fromScene(s, 0.02).texture; via.forEach(o => o.dispose()); pm.dispose(); return t;
  }

  // ---------- legno ----------
  // [anelli in mezzo metro, ondulazione, contrasto anelli, fibra, pori, lunghezza pori mm, tono dei pori, profondità anelli, profondità in mm]
  const SPECIE = { rovere: [17, 5.5, 0.34, 0.2, 2600, 9, 0.62, 0.7, 1.1], noce: [13, 6, 0.5, 0.2, 1700, 6, 0.55, 0.5, 0.8], ciliegio: [12, 5, 0.26, 0.14, 500, 3, 0.75, 0.4, 0.5], wenge: [44, 2.5, 0.72, 0.25, 2200, 8, 0.6, 0.65, 1], acero: [11, 5, 0.17, 0.1, 200, 3, 0.85, 0.35, 0.4], ebano: [18, 2.6, 0.8, 0.16, 500, 4, 0.6, 0.4, 0.5], zebrano: [22, 2.6, 0.9, 0.18, 1200, 6, 0.6, 0.6, 0.9], radica: [9, 8, 0.6, 0.12, 700, 1.5, 0.55, 0.4, 0.5] };
  const NU = 512, NV = 1024, MMU = 700, MMV = 500;
  const rgb = h => { const n = parseInt(String(h).replace('#', ''), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const pronti = {};
  function campione(eff) { // altezza (0 = fondo del solco) e tono, ripetibili senza giunte
    if (pronti[eff]) return pronti[eff];
    const [an, on, ka, kf, np, lp, , pa] = SPECIE[eff], r = seme(eff.length * 97 + 7), n = NU * NV, H = new Float32Array(n), C = new Float32Array(n), por = new Float32Array(n), rad = eff === 'radica';
    const rete = (a, b) => { const v = new Float32Array(a * b); for (let i = 0; i < v.length; i++) v[i] = r(); return (x, y) => { x *= a; y *= b; const i = Math.floor(x), j = Math.floor(y); let u = x - i, w = y - j; u = u * u * (3 - 2 * u); w = w * w * (3 - 2 * w); const i0 = i % a, i1 = (i + 1) % a, j0 = (j % b) * a, j1 = ((j + 1) % b) * a; return (v[j0 + i0] * (1 - u) + v[j0 + i1] * u) * (1 - w) + (v[j1 + i0] * (1 - u) + v[j1 + i1] * u) * w; }; };
    const n1 = rad ? rete(7, 5) : rete(2, 4), n2 = rad ? rete(17, 12) : rete(5, 11), n3 = rete(rad ? 40 : 9, rad ? 30 : 330), n4 = rete(rad ? 120 : 34, 512), n5 = rete(3, 40);
    const M = Math.ceil(lp / MMU * NU);
    for (let k = 0; k < np; k++) { const v0 = Math.floor(r() * NV), u0 = Math.floor(r() * NU), l = Math.max(2, Math.round(M * (0.4 + r() * 1.2))), sp = 1, f = 0.35 + r() * 0.65; for (let i = 0; i < l; i++) { const q = f * Math.min(1, 3 * Math.min(i + 0.5, l - i - 0.5) / l * 2); for (let s = 0; s < sp; s++) { const j = ((v0 + s) % NV) * NU + (u0 + i) % NU; if (q > por[j]) por[j] = q; } } }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
      const u = i / NU, v = j / NV, w = v * an + on * (n1(u, v) - 0.5) * 2 + on * 0.35 * (n2(u, v) - 0.5), fr = w - Math.floor(w), a = fr < 0.78 ? fr / 0.78 : 1 - (fr - 0.78) / 0.22, tardo = a * a * (3 - 2 * a), fib = n3(u, v) * 0.6 + n4(u, v) * 0.4, k = j * NU + i, p = por[k] * (rad ? 1 : 1.15 - 0.75 * tardo);
      const larg = 0.6 + 0.8 * n5(u, v);
      C[k] = ka * (0.42 - tardo) * larg + kf * (fib - 0.5) * 1.6; C[k] = C[k] * (1 - p) - p * 0.8;
      H[k] = Math.max(0, Math.min(1, 0.62 + pa * (tardo - 0.6) * 0.75 + 0.22 * (fib - 0.5) - 0.62 * p));
    }
    return pronti[eff] = { H, C, por };
  }
  // immagine del legno colorato (anche per i mobili della stanza): venatura lungo x
  function telaLegno(eff, col) {
    const { C } = campione(eff), [R, G, B] = rgb(col), cv = document.createElement('canvas'), sc = SPECIE[eff][6]; cv.width = NU; cv.height = NV; const x = cv.getContext('2d'), im = x.createImageData(NU, NV), d = im.data;
    for (let k = 0; k < C.length; k++) { const c = Math.max(-1, C[k]), q = k * 4, f = c < 0 ? 1 + c * (1 - sc * 0.7) : 1, l = c > 0 ? c * 0.55 : 0; d[q] = (R + (255 - R) * l) * f; d[q + 1] = (G + (255 - G) * l) * f * (c < 0 ? 1 + c * 0.13 : 1); d[q + 2] = (B + (255 - B) * l) * f * (c < 0 ? 1 + c * 0.3 : 1); d[q + 3] = 255; }
    x.putImageData(im, 0, 0); return cv;
  }
  const legnoVero = eff => !!SPECIE[eff];
  // rilievo in una texture: pendenze (rosso, verde), altezza (blu)
  function rilievo(H, nu, nv, mu, mv, prof) {
    const d = new Uint8Array(nu * nv * 4), pu = prof / (mu / nu) / 2, pv = prof / (mv / nv) / 2, c = v => Math.max(0, Math.min(255, Math.round(127.5 + v * 85)));
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * nu + i, a = H[j * nu + (i + 1) % nu] - H[j * nu + (i + nu - 1) % nu], b = H[((j + 1) % nv) * nu + i] - H[((j + nv - 1) % nv) * nu + i]; d[k * 4] = c(a * pu); d[k * 4 + 1] = c(b * pv); d[k * 4 + 2] = Math.round(H[k] * 255); d[k * 4 + 3] = 255; }
    const t = new T.DataTexture(d, nu, nv, T.RGBAFormat, T.UnsignedByteType); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  }
  const ril = {};
  function rilievoDi(eff, tela) { // legno: solchi veri; pittura: buccia finissima; altre finiture: dalla loro immagine
    if (ril[eff]) return ril[eff];
    if (SPECIE[eff]) { const p = SPECIE[eff][8]; return ril[eff] = { t: rilievo(campione(eff).H, NU, NV, MMU, MMV, p), mu: MMU, mv: MMV, p, f: 0.85 }; }
    const N = 256, H = new Float32Array(N * N); let p = 0.03, mu = 60, f = 0.12;
    if (tela && eff !== 'tinta') { const q = document.createElement('canvas'); q.width = q.height = N; const x = q.getContext('2d'); x.drawImage(tela, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data; let a = 255, b = 0; for (let i = 0; i < H.length; i++) { const v = (d[i * 4] + d[i * 4 + 1] + d[i * 4 + 2]) / 3; H[i] = v; a = Math.min(a, v); b = Math.max(b, v); } for (let i = 0; i < H.length; i++) H[i] = (H[i] - a) / Math.max(1, b - a); mu = /^imb/.test(eff) ? 150 : eff === 'carbonio' ? 150 : 600; p = /^imb/.test(eff) ? 2.6 : eff === 'martellato' ? 2.2 : eff === 'pietra' ? 1.4 : 0.25; f = 0.8; }
    else { const r = seme(5), a = new Float32Array(N * N); for (let i = 0; i < a.length; i++) a[i] = r(); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) s += a[((j + y + N) % N) * N + (i + x + N) % N]; H[j * N + i] = Math.max(0, Math.min(1, 0.5 + (s / 25 - 0.5) * 3)); } }
    return ril[eff] = { t: rilievo(H, N, N, mu, mu, p), mu, mv: mu, p, f };
  }
  const sole = { value: null }; // direzione della luce principale, vista dalla camera
  // aggiunge a un materiale il rilievo: lo sguardo entra nel solco, il bordo fa ombra sul fondo, il fondo è più opaco
  function scava(m) {
    if (!sole.value) sole.value = new T.Vector3(-0.4, 0.7, 0.6);
    const u = m.userData.ril = { tR: { value: null }, dR: { value: new T.Vector4(1, 1, 1, 1) }, dSole: sole };
    m.extensions = { derivatives: true, shaderTextureLOD: true };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMM;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMM = uv;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMM; uniform sampler2D tR; uniform vec4 dR; uniform vec3 dSole; float hR = 1.0; vec2 pR; vec3 tgR, btR; float mmPx;')
        .replace('#include <map_fragment>', `
        { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vMM), s1 = dFdy(vMM); float dt = s0.x * s1.y - s0.y * s1.x, sg = dt < 0.0 ? -1.0 : 1.0;
          tgR = normalize((q0 * s1.y - q1 * s0.y) * sg + vec3(1e-9)); btR = normalize((q1 * s0.x - q0 * s1.x) * sg + vec3(1e-9)); vec3 nR = normalize(vNormal), V = normalize(vViewPosition); if (dot(nR, V) < 0.0) nR = -nR;
          mmPx = max(length(s0), length(s1)); vec2 sc = 1.0 / dR.xy, gx = s0 * sc, gy = s1 * sc; pR = vMM * sc;
          float vicino = smoothstep(1.6, 0.5, mmPx);
          #if __VERSION__ >= 300
          if (vicino > 0.01) { vec2 dir = vec2(dot(V, tgR), dot(V, btR)) / max(dot(V, nR), 0.3) * dR.z * sc * vicino; float h = 1.0, pH = 1.0, z = 1.0; vec2 q = pR, pq = pR; // entra a passi nel solco
            for (int i = 0; i < 10; i++) { h = textureGrad(tR, q, gx, gy).b; if (h >= z) break; pq = q; pH = z - h; z -= 0.1; q -= dir * 0.1; }
            float k = pH / max(pH + h - z, 1e-3); pR = mix(pq, q, clamp(k, 0.0, 1.0)); }
          vec4 rr = textureGrad(tR, pR, gx, gy); hR = rr.b;
          vec2 ls = vec2(dot(dSole, tgR), dot(dSole, btR)) / max(dot(dSole, nR), 0.25) * dR.z * sc * vicino; float om = 0.0; for (int i = 1; i <= 4; i++) { float k = float(i) * 0.14; om = max(om, textureGrad(tR, pR + ls * k, gx, gy).b - hR - k); }
          #else
          vec4 rr = texture2D(tR, pR); hR = rr.b; float om = 0.0;
          #endif
          #ifdef USE_MAP
          diffuseColor.rgb *= texture2D(map, pR).rgb;
          #endif
          diffuseColor.rgb *= mix(1.0, (1.0 - 0.75 * clamp(om * 2.2, 0.0, 1.0)) * mix(0.62, 1.04, smoothstep(0.1, 0.75, hR)), min(1.0, dR.w * 1.1)); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (0.62 - hR) * 0.35 * dR.w, 0.05, 1.0);')
        .replace('#include <normal_fragment_maps>', `{ vec2 g = (texture2D(tR, pR).rg - 0.498) * 3.0 * dR.w * (1.0 + 0.8 * smoothstep(0.4, 2.5, mmPx)); normal = normalize(normal - tgR * g.x - btR * g.y); }`);
    };
    m.customProgramCacheKey = () => 'scavato' + (m.map ? 1 : 0);
    return m;
  }
  function mettiRilievo(m, eff, tela) { const r = rilievoDi(eff, tela); m.userData.ril.tR.value = r.t; m.userData.ril.dR.value.set(r.mu, r.mv, r.p, r.f); }

  // ---------- altoparlanti ----------
  let trama = null;
  function tramaCarta() { // carta pressata: fibre corte in ogni verso
    if (trama) return trama; const N = 256, cv = document.createElement('canvas'), r = seme(19); cv.width = cv.height = N; const x = cv.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, N, N);
    for (let i = 0; i < 5200; i++) { const a = r() * 6.283, l = 3 + r() * 9, X = r() * N, Y = r() * N; x.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'; x.lineWidth = 0.6 + r(); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); x.stroke(); }
    trama = new T.CanvasTexture(cv); trama.wrapS = trama.wrapT = T.RepeatWrapping; trama.repeat.set(10, 2); trama.anisotropy = 4; return trama;
  }
  const V = (x, y) => new T.Vector2(x, y), arco = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  function vite(R, mat, matB) { const q = new T.Group(), a = new T.Mesh(new T.LatheGeometry([V(R, 0), V(R, R * 0.55), V(R * 0.8, R * 0.85), V(R * 0.52, R * 0.85), V(R * 0.5, R * 0.3), V(0.00001, R * 0.3)], 18), mat); a.rotation.x = Math.PI / 2; const b = new T.Mesh(new T.CircleGeometry(R * 0.5, 6), matB); b.position.z = R * 0.32; q.add(a, b); return q; }
  // corona di viti a brugola sulla flangia
  function viti(n, rv, z, R, mat, matB) { const q = new T.Group(); for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i + 0.5) * 2 * Math.PI / n, v = vite(R, mat, matB); v.position.set(Math.cos(a) * rv, Math.sin(a) * rv, z); v.rotation.z = i; q.add(v); } return q; }

  // ---------- imbottitura ----------
  // [forma, tinta delle fibre: quante, lunghezza, spessore, contrasto], pelo in mm
  const ISO = { poliestere: { n: 2600, l: 46, s: 0.8, k: 0.12, f: 0.95, ril: 0.28, pelo: 6, onda: 0.2 }, lana: { n: 2200, l: 26, s: 1.1, k: 0.3, f: 0.93, ril: 0.4, pelo: 5, onda: 0.26, ricci: 1 }, roccia: { n: 5200, l: 16, s: 0.9, k: 0.45, f: 0.98, ril: 0.45, pelo: 0, onda: 0.09 }, bugnato: { n: 0, k: 0.5, f: 1.45, ril: 0.35, pelo: 0, onda: 0 }, feltro: { n: 6500, l: 11, s: 1, k: 0.4, f: 1, ril: 0.4, pelo: 0, onda: 0.03 } }, matIso = {};
  function materiali(k, col) {
    if (matIso[k + col]) return matIso[k + col]; const o = ISO[k] || ISO.poliestere, N = 512, fibre = (velo) => { const cv = document.createElement('canvas'), x = cv.getContext('2d'), R = seme(k.length * 31 + (velo || 0) * 7 + 3), [a, b, c] = rgb(col); cv.width = cv.height = N;
      if (!velo) { x.fillStyle = `rgb(${a * o.f | 0},${b * o.f | 0},${c * o.f | 0})`; x.fillRect(0, 0, N, N); }
      if (k === 'bugnato') for (let i = 0; i < 9000; i++) { const v = R(), q = 0.4 + R() * 1.7; x.fillStyle = v < 0.6 ? `rgba(0,0,0,${0.25 + R() * 0.4})` : `rgba(${a + 60},${b + 60},${c + 62},.3)`; x.beginPath(); x.arc(R() * N, R() * N, q, 0, 7); x.fill(); }
      const n = velo ? o.n * 0.35 : o.n; for (let i = 0; i < n; i++) { const t = 1.02 + (R() - 0.62) * o.k * 1.4, w = o.l * (0.4 + R() * 1.2); let X = R() * N, Y = R() * N, an = R() * 6.283; const cu = (R() - 0.5) * (o.ricci ? 1.5 : 0.55), P = [[X, Y]]; for (let j = 0; j < 6; j++) { an += cu; X += Math.cos(an) * w / 6; Y += Math.sin(an) * w / 6; P.push([X, Y]); }
        x.strokeStyle = `rgba(${Math.min(255, a * t) | 0},${Math.min(255, b * t) | 0},${Math.min(255, c * t) | 0},${velo ? 1 : 0.75})`; x.lineWidth = o.s * (0.6 + R()) * (velo ? 1.3 : 1);
        [[0, 0], [N, 0], [-N, 0], [0, N], [0, -N]].forEach(([dx, dy]) => { if (P.every(q => q[0] + dx < 0 || q[0] + dx > N || q[1] + dy < 0 || q[1] + dy > N)) return; x.beginPath(); P.forEach((q, j) => j ? x.lineTo(q[0] + dx, q[1] + dy) : x.moveTo(q[0] + dx, q[1] + dy)); x.stroke(); }); }
      const t = new T.CanvasTexture(cv); t.flipY = false; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t; };
    const base = scava(new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, map: fibre(0) })); base.envMapIntensity = 1.15; mettiRilievo(base, 'imb-' + k, base.map.image); base.userData.ril.dR.value.w = o.ril;
    const pelo = o.pelo || k === 'feltro' || k === 'roccia' || k === 'bugnato' ? [1, 2].map(i => { const t = fibre(i); t.repeat.set(1 / 150, 1 / 150); return new T.MeshStandardMaterial({ color: 0xffffff, roughness: 1, map: t, transparent: true, alphaTest: 0.35, side: T.DoubleSide }); }) : [];
    return matIso[k + col] = { base, pelo, o };
  }
  const onda2 = (x, y) => Math.sin(x * 0.043 + 1.3 * Math.sin(y * 0.021)) * Math.sin(y * 0.037 + 1.1 * Math.sin(x * 0.027 + 2)) * 0.5 + 0.5;
  // lastra di isolante (mm): la faccia verso l'interno ha la forma vera del materiale e resta dentro lo spessore; dir = verso la parete
  function isolante(k, col, w, h, d, dir) {
    const M = materiali(k, col), o = M.o, ax = Math.abs(dir[0]) > 0.5 ? 0 : Math.abs(dir[1]) > 0.5 ? 1 : 2, sg = -Math.sign(dir[ax]) || 1, [a, b, s] = ax === 0 ? [d, h, w] : ax === 1 ? [w, d, h] : [w, h, d], bug = k === 'bugnato';
    const ps = bug ? 5 : 14, na = Math.max(2, Math.min(bug ? 130 : 60, Math.round(a / ps))), nb = Math.max(2, Math.min(bug ? 130 : 60, Math.round(b / ps))), pelo = Math.min(o.pelo, s * 0.16), rg = Math.min(s * 0.45, bug ? 2 : k === 'feltro' ? 2 : 14);
    const giu = (x, y) => { const e = Math.min(a / 2 - Math.abs(x), b / 2 - Math.abs(y)), q = Math.max(0, 1 - e / rg), bordo = rg * (1 - Math.sqrt(Math.max(0, 1 - q * q))); // spigolo tondo
      return bug ? s * 0.55 * (0.5 - 0.5 * Math.sin(x * 0.157) * Math.sin(y * 0.157)) + bordo : s * o.onda * onda2(x + w, y + h * 0.7) + bordo; };
    const finisci = (g, up) => { const p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), l = n.getZ(i) > 0.5; uv.setXY(i, Math.abs(n.getX(i)) > 0.5 ? z + s : x + w, Math.abs(n.getY(i)) > 0.5 ? z + s : y + h * 1.3); if (z > 0) p.setZ(i, s / 2 - Math.min(s * 0.92, giu(x, y) + pelo * (1 - up))); }
      g.computeVertexNormals(); if (ax === 0) g.rotateY(sg * Math.PI / 2); else if (ax === 1) g.rotateX(-sg * Math.PI / 2); else if (sg < 0) g.rotateY(Math.PI); g.scale(0.001, 0.001, 0.001); return g; };
    const m = new T.Mesh(finisci(new T.BoxGeometry(a, b, s, na, nb, 1), 0), M.base);
    if (pelo > 1) for (let i = 1; i <= 3; i++) { const g = new T.PlaneGeometry(a - 2, b - 2, na, nb); g.translate(0, 0, 0.001); const q = new T.Mesh(finisci(g, i / 3), M.pelo[i % 2]); q.receiveShadow = true; m.add(q); }
    return m;
  }
  // fiocchi sciolti: gusci di fibre uno dentro l'altro, tra cui si vede attraverso
  function ovatta(k, col, w, h, d) {
    const M = materiali(k, col), gr = new T.Group(), sd = seme(Math.round(w + h * 3 + d * 7) + 1), f1 = sd() * 6, f2 = sd() * 6;
    for (let i = 0; i < 6; i++) { const q = 0.5 + i * 0.1, g = new T.SphereGeometry(1, 36, 24), p = g.attributes.position, uv = g.attributes.uv; for (let j = 0; j < p.count; j++) { let x = p.getX(j), y = p.getY(j), z = p.getZ(j); const e = Math.pow(Math.pow(Math.abs(x), 4) + Math.pow(Math.abs(y), 4) + Math.pow(Math.abs(z), 4), -0.25), o = 0.9 + 0.1 * Math.sin(x * 5 + f1 + i) * Math.sin(y * 6 + f2) * Math.sin(z * 5 + f1); x *= e; y *= e; z *= e; p.setXYZ(j, x * w / 2 * q * o, y * h / 2 * q * o, z * d / 2 * q * o); uv.setXY(j, uv.getX(j) * Math.max(300, Math.round((w + d) * 2 / 150) * 150) + i * 37, uv.getY(j) * h + i * 53); } g.computeVertexNormals(); g.scale(0.001, 0.001, 0.001); const m = new T.Mesh(g, M.pelo[i % 2]); m.receiveShadow = true; gr.add(m); }
    return gr;
  }

  // ombra di contatto: scurisce il piano proprio attorno all'appoggio
  function contatto(col, forza) {
    const o = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { m: { value: new T.Vector4(1, 1, 1, 1) }, c: { value: new T.Color(col) }, f: { value: forza } }, vertexShader: 'varying vec2 q; uniform vec4 m; void main(){ q = position.xy * m.zw; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 q; uniform vec4 m; uniform vec3 c; uniform float f; void main(){ vec2 d = abs(q) - m.xy; float e = length(max(d, 0.0)) / max(0.01, (m.z * 0.5 - m.x)); gl_FragColor = vec4(c, f * pow(1.0 - clamp(e, 0.0, 1.0), 2.6)); }' }));
    o.rotation.order = 'YXZ'; o.rotation.x = -Math.PI / 2; o.raycast = () => {}; o.renderOrder = 1;
    o.userData.misura = (L, P, b) => { o.scale.set(L + 2 * b, P + 2 * b, 1); o.material.uniforms.m.value.set(L / 2 * 0.97, P / 2 * 0.97, L + 2 * b, P + 2 * b); }; return o;
  }

  // ---------- onde ----------
  // quanto torna indietro da ogni superficie, ai bassi e agli acuti (valori medi dei materiali)
  const RIFL = { intonaco: [0.96, 0.96], cemento: [0.99, 0.98], mattoni: [0.98, 0.97], assi: [0.92, 0.95], spina: [0.92, 0.95], moquette: [0.98, 0.72], lana: [0.96, 0.6], juta: [0.95, 0.8], tatami: [0.94, 0.75], doghe: [0.85, 0.7], boiserie: [0.88, 0.95], pannelli: [0.85, 0.93] };
  const riflette = (tipo, f) => { const [a, b] = RIFL[tipo] || [0.95, 0.95], k = Math.max(0, Math.min(1, Math.log10(f / 125) / Math.log10(16))); return a + (b - a) * k; };
  const cicli = f => f < 150 ? 1 : 2;
  // sorgenti immagine. st: { f, sorg: [{ p, n, a, g, fase, w }], x0, z0, A, B, C, R: [sx, dx, giù, su, fondo, davanti] }
  function immagini(st, max) {
    const out = [], asse = (v, o, L, r0, r1) => { const q = []; for (let n = -1; n <= 1; n++) for (let s = 0; s < 2; s++) { const a = Math.abs(n - s), b = Math.abs(n); q.push([o + (1 - 2 * s) * (v - o) + 2 * n * L, 1 - 2 * s, Math.pow(r0, a) * Math.pow(r1, b), a + b]); } return q; }, R = st.R;
    st.sorg.forEach((s, is) => { if (s.g < 0.03) return; const X = asse(s.p[0], st.x0, st.A, R[0], R[1]), Z = asse(s.p[2], st.z0, st.B, R[4], R[5]), Y = asse(s.p[1], 0, st.C, R[2], R[3]).filter(q => q[3] < 2);
      X.forEach(x => Z.forEach(z => Y.forEach(y => { const o = x[3] + y[3] + z[3]; if (o > 3) return; out.push({ is, o, x: x[0], y: y[0], z: z[0], g: s.g * x[2] * y[2] * z[2] * Math.pow(0.86, o), n: [s.n[0] * x[1], s.n[1] * y[1], s.n[2] * z[1]], a: s.a, fase: s.fase || 0, w: s.w }); }))); });
    return out.sort((a, b) => a.o - b.o || b.g - a.g).slice(0, max);
  }
  const CAMPO = `uniform sampler2D tIm; uniform float nIm, fr, t, tipo; const float C0 = 343.0;
    float segnale(float s) { float x = s * fr; if (x < 0.0) return 0.0; if (tipo > 0.5) return sin(6.283185 * x) * smoothstep(0.0, 1.0, x); float n = fr < 150.0 ? 1.0 : 2.0; if (x > n) return 0.0; float w = sin(3.141593 * x / n); return sin(6.283185 * x) * w * w * 1.25; }
    // pressione e spinta dell'aria in un punto: ogni sorgente arriva in ritardo (distanza / 343 m/s), cala con la distanza e verso il lato o il dietro della cassa
    vec4 campo(vec3 p) { vec4 r = vec4(0.0); for (int i = 0; i < NIM; i++) { if (float(i) >= nIm) break; float v = (float(i) + 0.5) / float(NIM); vec4 a = texture2D(tIm, vec2(0.16666, v)), b = texture2D(tIm, vec2(0.5, v)), c = texture2D(tIm, vec2(0.83333, v));
        vec3 d = p - a.xyz; float l = length(d), rit = t - l / C0 + c.x; if (rit <= 0.0) continue; float co = dot(d, b.xyz) / max(l, 0.001), x = 6.283185 * fr / C0 * b.w * sqrt(max(0.0, 1.0 - co * co)), D = max(exp(-x * x * 0.125), 0.10), q = fr / c.y, die = mix(1.0 / sqrt(1.0 + q * q), 1.0, smoothstep(-0.5, 0.5, co)), s = a.w * D * die / max(l, 0.22) * segnale(rit); r += vec4(d / max(l, 0.001) * s, s); }
      return r; }
    float mostra(float v) { return 1.75 * v / (1.0 + 1.05 * abs(v)); }`;
  const TINTE = 'vec3 blu = vec3(0.05,0.36,0.98), aran = vec3(1.0,0.34,0.08), bi = vec3(0.97,0.99,1.0);';
  // stesso conto in JavaScript, a regime: serve per la mappa e per il livello sul divano
  function regime(im, f) { const k = 2 * Math.PI * f / C0; return (x, y, z) => { let re = 0, i2 = 0; for (const q of im) { const dx = x - q.x, dy = y - q.y, dz = z - q.z, l = Math.max(0.001, Math.sqrt(dx * dx + dy * dy + dz * dz)), co = (dx * q.n[0] + dy * q.n[1] + dz * q.n[2]) / l, e = k * q.a, X = e * e * Math.max(0, 1 - co * co), fd = f / (C0 / (Math.PI * q.w)); let s = Math.max(0, Math.min(1, co + 0.5)); s = s * s * (3 - 2 * s); const g = q.g * Math.max(Math.exp(-X / 8), 0.1) * (s + (1 - s) / Math.sqrt(1 + fd * fd)) / Math.max(l, 0.22), a = k * l - q.fase; re += g * Math.cos(a); i2 += g * Math.sin(a); } return Math.hypot(re, i2); }; }
  const LIV = [[200, 168, 9000, 26, 256], [150, 126, 6000, 18, 176], [104, 88, 3600, 12, 110], [72, 60, 2200, 7, 64]];
  function creaOnde(scena) {
    const gr = new T.Group(); gr.visible = false; scena.add(gr); let liv = 1, fermo = false, dim = '', piano = null, punti = null, muri = null, gusci = [], imT = null, im = [], lenti = 0, conta = 0, tPrima = 0;
    const NIM = 256, dati = new Float32Array(NIM * 3 * 4); imT = new T.DataTexture(dati, 3, NIM, T.RGBAFormat, T.FloatType); imT.magFilter = imT.minFilter = T.NearestFilter;
    const U = { tIm: { value: imT }, nIm: { value: 0 }, fr: { value: 100 }, t: { value: 0 }, tipo: { value: 0 }, vela: { value: 1 }, amp: { value: 0.08 }, px: { value: 600 }, mappa: { value: 0 }, rms: { value: 1 } }, def = { NIM };
    const butta = o => { if (!o) return; gr.remove(o); o.geometry.dispose(); o.material.dispose(); };
    const mat = (vs, fs, side) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: side || T.DoubleSide, defines: def, uniforms: U, extensions: { derivatives: true }, vertexShader: vs, fragmentShader: fs });
    function costruisci(st) {
      const k = [liv, st.A, st.B, st.C, st.x0, st.z0].join(); if (k === dim) return; dim = k; [piano, punti, muri].forEach(butta); gusci.forEach(o => gr.remove(o)); gusci.forEach(o => o.material.dispose()); if (gusci[0]) gusci[0].geometry.dispose();
      const [nx, nz, np, ng] = LIV[liv], { A, B, C } = st, cx = st.x0 + A / 2, cz = st.z0 + B / 2;
      let ge = new T.PlaneGeometry(A - 0.03, B - 0.03, nx, nz); ge.rotateX(-Math.PI / 2);
      piano = new T.Mesh(ge, mat(CAMPO + 'uniform float amp, mappa, rms, vela; varying float v; varying vec3 vp; void main(){ vec3 m = (modelMatrix * vec4(position, 1.0)).xyz; if (mappa > 0.5) { vec2 z = vec2(0.0); float k = 6.283185 * fr / C0; for (int i = 0; i < NIM; i++) { if (float(i) >= nIm) break; float w = (float(i) + 0.5) / float(NIM); vec4 a = texture2D(tIm, vec2(0.16666, w)), c = texture2D(tIm, vec2(0.83333, w)); float l = max(length(m - a.xyz), 0.22), f = k * l - 6.283185 * fr * c.x; z += a.w / l * vec2(cos(f), sin(f)); } v = length(z) / rms; } else { v = mostra(campo(m).w) * vela; m.y += v * amp; } vp = m; gl_Position = projectionMatrix * viewMatrix * vec4(m, 1.0); }',
        'uniform float mappa; varying float v; varying vec3 vp; void main(){ ' + TINTE + ' vec3 c; float a; if (mappa > 0.5) { float q = clamp(v / 1.6, 0.0, 1.0); c = q < 0.5 ? mix(blu, bi, q * 2.0) : mix(bi, aran, q * 2.0 - 1.0); float l = v * 5.0, li = abs(fract(l) - 0.5) / max(fwidth(l), 1e-4); c *= mix(0.72, 1.0, smoothstep(0.4, 1.4, li)); a = 0.74; } else { float q = clamp(abs(v), 0.0, 1.0); vec3 n = normalize(cross(dFdx(vp), dFdy(vp))); if (n.y < 0.0) n = -n; vec3 V = normalize(cameraPosition - vp), H = normalize(V + normalize(vec3(-0.5, 0.8, 0.45))); float sp = pow(max(dot(n, H), 0.0), 60.0) * smoothstep(0.75, 0.93, n.y), lu = 0.72 + 0.5 * dot(n, normalize(vec3(-0.6, 0.7, 0.4))); c = mix(bi, v > 0.0 ? aran : blu, smoothstep(0.02, 0.45, q)) * lu + sp * 0.7; a = 0.05 + 0.75 * smoothstep(0.02, 0.6, q) + sp * 0.3 * q; } gl_FragColor = vec4(c, min(a, 0.92)); }'));
      piano.position.set(cx, 1, cz); piano.renderOrder = 5;
      // molecole d'aria in tutta la stanza: si spostano davvero nel verso in cui l'onda le spinge
      const pos = new Float32Array(np * 3), r = seme(31), q = Math.cbrt(A * B * C / np), mx = Math.max(3, Math.round(A / q)), my = Math.max(3, Math.round(C / q)), mz = Math.max(3, Math.ceil(np / mx / my)); let i = 0;
      for (let x = 0; x < mx; x++) for (let y = 0; y < my; y++) for (let z = 0; z < mz && i < np; z++, i++) { pos[i * 3] = st.x0 + (x + 0.08 + r() * 0.84) * A / mx; pos[i * 3 + 1] = (y + 0.08 + r() * 0.84) * C / my; pos[i * 3 + 2] = st.z0 + (z + 0.08 + r() * 0.84) * B / mz; }
      ge = new T.BufferGeometry(); ge.setAttribute('position', new T.BufferAttribute(pos.subarray(0, i * 3), 3));
      punti = new T.Points(ge, mat(CAMPO + 'uniform float px, vela; varying float v; void main(){ vec4 c = campo(position); v = mostra(c.w) * vela; vec3 s = c.xyz * vela; s *= 0.10 / (1.0 + 1.2 * length(s)); vec4 q = viewMatrix * vec4(position + s, 1.0); gl_Position = projectionMatrix * q; gl_PointSize = clamp(px * (0.012 + 0.034 * min(1.0, abs(v))) / max(0.4, -q.z), 1.5, px * 0.03); }',
        'varying float v; void main(){ ' + TINTE + ' vec2 p = gl_PointCoord - 0.5; float r = length(p) * 2.0; if (r > 1.0) discard; float q = min(1.0, abs(v)); vec3 c = mix(bi, v > 0.0 ? aran : blu, smoothstep(0.03, 0.3, q)); float z = sqrt(1.0 - r * r), l = 0.62 + 0.5 * dot(vec3(p.x, -p.y, z * 0.5) * 2.0, normalize(vec3(-0.5, 0.7, 0.6))) * 0.7; gl_FragColor = vec4(c * l + pow(max(0.0, l - 0.55), 6.0) * 2.0, (0.10 + 0.88 * smoothstep(0.02, 0.35, q)) * smoothstep(1.0, 0.8, r)); }'));
      punti.renderOrder = 6;
      // pressione su pavimento, soffitto e pareti: si accendono dove l'onda batte
      const vs = [], ns = [], ix = [], e = 0.008, faccia = (o, a, b, n, na, nb) => { const k0 = vs.length / 3; for (let j = 0; j <= nb; j++) for (let k = 0; k <= na; k++) { vs.push(o[0] + a[0] * k / na + b[0] * j / nb, o[1] + a[1] * k / na + b[1] * j / nb, o[2] + a[2] * k / na + b[2] * j / nb); ns.push(...n); } for (let j = 0; j < nb; j++) for (let k = 0; k < na; k++) { const p = k0 + j * (na + 1) + k, s = p + na + 1; ix.push(p, p + 1, s, s, p + 1, s + 1); } }, d = v => Math.max(6, Math.round(v * nx / 4 / Math.max(A, B) * 1.4)), x0 = st.x0 + e, x1 = st.x0 + A - e, z0 = st.z0 + e, z1 = st.z0 + B - e;
      faccia([x0, e, z1], [A - 2 * e, 0, 0], [0, 0, -(B - 2 * e)], [0, 1, 0], d(A), d(B)); faccia([x0, C - e, z0], [A - 2 * e, 0, 0], [0, 0, B - 2 * e], [0, -1, 0], d(A), d(B)); faccia([x0, 0, z0], [A - 2 * e, 0, 0], [0, C, 0], [0, 0, 1], d(A), d(C)); faccia([x1, 0, z1], [-(A - 2 * e), 0, 0], [0, C, 0], [0, 0, -1], d(A), d(C)); faccia([x0, 0, z1], [0, 0, -(B - 2 * e)], [0, C, 0], [1, 0, 0], d(B), d(C)); faccia([x1, 0, z0], [0, 0, B - 2 * e], [0, C, 0], [-1, 0, 0], d(B), d(C));
      ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(vs, 3)); ge.setIndex(ix);
      muri = new T.Mesh(ge, mat(CAMPO + 'uniform float vela; varying float v; void main(){ v = mostra(campo(position).w) * vela; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0); }', 'varying float v; void main(){ ' + TINTE + ' float q = clamp(abs(v), 0.0, 1.0); gl_FragColor = vec4(v > 0.0 ? aran : blu, 0.62 * smoothstep(0.04, 0.8, q)); }', T.FrontSide)); muri.renderOrder = 4;
      // fronti: la sfera che parte dal cono e quelle riflesse, che sono sfere centrate oltre la parete
      const sf = new T.SphereGeometry(1, 72, 40); gusci = Array.from({ length: ng }, () => { const o = new T.Mesh(sf, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { a: { value: 0 }, c: { value: new T.Color() }, n: { value: new T.Vector3() }, k: { value: 0 }, lo: { value: new T.Vector3(st.x0, 0, st.z0) }, hi: { value: new T.Vector3(st.x0 + A, C, st.z0 + B) } }, vertexShader: 'uniform vec3 n; uniform float k; varying vec3 w; varying float f, d; void main(){ vec4 m = modelMatrix * vec4(position, 1.0); w = m.xyz; vec4 q = viewMatrix * m; f = 1.0 - abs(dot(normalize(normalMatrix * normal), normalize(-q.xyz))); float co = dot(normalize(position), n), x = k * sqrt(max(0.0, 1.0 - co * co)); d = max(exp(-x * x * 0.125), 0.1) * smoothstep(-1.4, 0.4, co); gl_Position = projectionMatrix * q; }', fragmentShader: 'uniform vec3 c, lo, hi; uniform float a; varying vec3 w; varying float f, d; void main(){ vec3 e = min(w - lo, hi - w); float m = min(e.x, min(e.y, e.z)); if (m < 0.0) discard; gl_FragColor = vec4(c, a * d * (0.05 + 0.5 * pow(f, 2.5) + 0.8 * smoothstep(0.045, 0.0, m))); }' })); o.renderOrder = 7; return o; });
      [piano, punti, muri, ...gusci].forEach(o => { o.frustumCulled = false; o.raycast = () => {}; gr.add(o); });
    }
    let chiave = '', stat = null;
    // st: stanza e sorgenti; q: { modo: onda|vol|mappa, tipo: 0 colpo | 1 continua, t: secondi veri, alt, amp, px, ora }
    function aggiorna(st, q) {
      if (q.ora && tPrima) { const dt = q.ora - tPrima; if (dt < 400) { conta++; lenti += dt; if (conta >= 24) { if (lenti / conta > 48 && liv < LIV.length - 1) liv++; else if (lenti / conta < 18 && liv > 0 && !fermo) liv--; if (lenti / conta > 48) fermo = true; conta = lenti = 0; } } } tPrima = q.ora || 0;
      costruisci(st); const max = Math.min(NIM, LIV[liv][4]), k = JSON.stringify([st, max]);
      if (k !== chiave) { chiave = k; stat = null; im = immagini(st, max); im.forEach((s, i) => { dati.set([s.x, s.y, s.z, s.g, s.n[0], s.n[1], s.n[2], s.a, s.fase / (2 * Math.PI * st.f), C0 / (Math.PI * s.w), 0, 0], i * 12); }); imT.needsUpdate = true; }
      const mp = q.modo === 'mappa', vol = q.modo === 'vol', dg = Math.hypot(st.A, st.B, st.C), per = periodo(st), t = q.tipo ? q.t : q.t % per;
      U.nIm.value = im.length; U.fr.value = st.f; U.t.value = t; U.tipo.value = q.tipo; U.vela.value = q.tipo ? 0.8 : Math.min(1, (per - t) / (per * 0.12)); U.amp.value = q.amp; U.px.value = q.px; U.mappa.value = mp ? 1 : 0;
      piano.visible = !vol; piano.position.y = q.alt; punti.visible = muri.visible = vol; if (mp) U.rms.value = livello(st).rms;
      let n = 0; if (vol) { const lam = C0 / st.f, metti = (s, r, col, f) => { if (n >= gusci.length || r < 0.03 || f < 0.02) return; const o = gusci[n++], u = o.material.uniforms; o.visible = true; o.position.set(s.x, s.y, s.z); o.scale.setScalar(r); u.c.value.setHex(col); u.n.value.fromArray(s.n); u.k.value = 2 * Math.PI * st.f / C0 * s.a; u.a.value = f * U.vela.value; };
        if (q.tipo) im.filter(s => !s.o).slice(0, 4).forEach(s => { const r0 = (C0 * t) % lam; for (let r = r0, j = 0; r < dg && j < 5; r += Math.max(lam, lam * Math.ceil(0.5 / lam)), j++) metti(s, r, 0xff7a33, Math.min(1, s.g) * 0.8 / (1 + r * 0.5)); });
        else for (const s of im) { const r = C0 * t; if (r > dg * 1.35) break; metti(s, r, s.o ? 0x9fd0ff : 0xffa060, Math.min(1, s.g) * 1.3 / (1 + r * 0.42)); } }
      for (; n < gusci.length; n++) gusci[n].visible = false;
    }
    function livello(st) { if (stat) return stat; const c = regime(im, st.f); let s = 0, n = 0; const y = st.sorg.length ? st.sorg.reduce((t, q) => t + q.p[1], 0) / st.sorg.length : 1; for (let i = 0; i < 15; i++) for (let j = 0; j < 13; j++) { const v = c(st.x0 + (i + 0.5) * st.A / 15, y, st.z0 + (j + 0.5) * st.B / 13); s += v * v; n++; } return stat = { rms: Math.sqrt(s / n) || 1, c }; }
    return { gr, aggiorna, livello, info: () => ({ liv, n: im.length }) };
  }
  // un colpo ogni volta che il suono ha attraversato la stanza circa due volte
  const periodo = st => (Math.hypot(st.A, st.B, st.C) * 2.1 + C0 * cicli(st.f) / st.f * 0.6) / C0;
  const segnale = (t, f, tipo) => { const x = t * f, n = cicli(f); if (x < 0) return 0; if (tipo) return Math.sin(6.283185 * x); if (x > n) return 0; const w = Math.sin(Math.PI * x / n); return Math.sin(6.283185 * x) * w * w * 1.25; };

  const api = { avvia, renderer, ambiente, telaLegno, legnoVero, MMU, MMV, scava, mettiRilievo, sole, tramaCarta, viti, arco, isolante, ovatta, contatto, creaOnde, periodo, segnale, riflette, immagini, regime };
  if (typeof module !== 'undefined') module.exports = api; g.Reale = api;
})(typeof window !== 'undefined' ? window : globalThis);
