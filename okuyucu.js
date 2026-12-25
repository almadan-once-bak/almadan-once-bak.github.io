// Paket fotoğrafındaki yazıyı telefonun içinde okur. Fotoğraf hiçbir yere gönderilmez.
// Modeller: PaddleOCR PP-OCRv3 (Apache 2.0), çalıştırıcı: ONNX Runtime Web (MIT).
const Okuyucu = (() => {
  const KOK = new URL('okuyucu/', document.baseURI).href;
  const PARCA = [['bul.onnx', 2432880], ['oku.onnx', 10690752], ['ort-wasm-simd-threaded.wasm', 11246032]];
  let hazir;

  async function indir(ad, ilerle) {
    const r = await fetch(KOK + ad);
    if (!r.ok) throw Error('indirilemedi: ' + ad);
    if (!r.body) return new Uint8Array(await r.arrayBuffer());
    const p = [], o = r.body.getReader(); let n = 0;
    for (;;) { const {done, value} = await o.read(); if (done) break; p.push(value); n += value.length; ilerle(value.length); }
    const b = new Uint8Array(n); let k = 0; for (const x of p) { b.set(x, k); k += x.length; }
    return b;
  }
  const betik = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = () => { s.remove(); no(Error('indirilemedi: ' + u)); }; document.head.append(s); });

  function hazirla(durum) {
    if (hazir) return hazir;
    hazir = (async () => {
      let n = 0; const top = PARCA.reduce((a, x) => a + x[1], 0);
      const il = k => { n += k; durum?.(Math.min(99, Math.round(n / top * 100))); };
      const [, bul, oku, wasm, harf] = await Promise.all([betik(KOK + 'ort.wasm.min.js'), ...PARCA.map(x => indir(x[0], il)), fetch(KOK + 'harfler.json').then(r => r.json())]);
      ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm; ort.env.wasm.wasmPaths = KOK;
      const a = {executionProviders: ['wasm']};
      const h = ['', ...harf, ' '], izin = [0];
      h.forEach((c, i) => { if (i && /^[\u0020-\u024f\u1e00-\u1eff€’‘“”–—‰]$/.test(c)) izin.push(i); });
      return {bul: await ort.InferenceSession.create(bul, a), oku: await ort.InferenceSession.create(oku, a), h, izin};
    })();
    hazir.catch(() => { hazir = null; });
    return hazir;
  }
  const tuval = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const kalem = c => c.getContext('2d', {willReadFrequently: true});

  // Pikselleri modelin beklediği B, G, R düzlemlerine çevir
  function tensor(cv, W, ort_, sap) {
    const {width: w, height: h} = cv, d = kalem(cv).getImageData(0, 0, w, h).data, f = new Float32Array(3 * h * W);
    for (let k = 0; k < 3; k++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      f[k * h * W + y * W + x] = (d[(y * w + x) * 4 + 2 - k] / 255 - ort_[k]) / sap[k];
    return new ort.Tensor('float32', f, [1, 3, h, W]);
  }

  // Yazı olasılık haritasındaki her lekeyi eğik bir dikdörtgene çevir
  function kutular(m, w, h) {
    const git = new Uint8Array(w * h), out = [], yig = new Int32Array(w * h);
    const ac = i => m[i] > .3 || (i % w && m[i - 1] > .3) || (i >= w && m[i - w] > .3);
    for (let s = 0; s < w * h; s++) {
      if (git[s] || !ac(s)) continue;
      let n = 0, bas = 0, top = 0; yig[n++] = s; git[s] = 1;
      const kenar = [];
      while (bas < n) {
        const i = yig[bas++], x = i % w, y = (i - x) / w; top += m[i];
        let ic = 1;
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
          const X = x + a, Y = y + b;
          if (X < 0 || Y < 0 || X >= w || Y >= h) { ic = 0; continue; }
          const j = Y * w + X;
          if (!ac(j)) { ic = 0; continue; }
          if (!git[j]) { git[j] = 1; yig[n++] = j; }
        }
        if (!ic) kenar.push([x, y]);
      }
      if (n < 12 || top / n < .45 || kenar.length < 4) continue;
      let en = null;
      const dene = a => { // en küçük alanlı dikdörtgen
        const c = Math.cos(a * Math.PI / 180), q = Math.sin(a * Math.PI / 180);
        let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
        for (const [x, y] of kenar) { const u = x * c + y * q, v = y * c - x * q; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
        const A = (u1 - u0 + 1) * (v1 - v0 + 1);
        if (!en || A < en.A) en = {A, a, u0, u1: u1 + 1, v0, v1: v1 + 1, c, q};
      };
      for (let a = -90; a < 90; a += 3) dene(a);
      for (let a = en.a, i = -11; i < 12; i++) dene(a + i / 4); // uzun satırda küçük açı farkı bile önemli
      let {a, u0, u1, v0, v1, c, q} = en, W = u1 - u0, H = v1 - v0;
      const uu = (u0 + u1) / 2, vv = (v0 + v1) / 2, cx = uu * c - vv * q, cy = uu * q + vv * c;
      const pay = W * H * 1.6 / (2 * (W + H)); W += 2 * pay; H += 2 * pay;
      let aci = a; // yazı yönünü yatay say, dik yazıyı çevir
      if (H > W * 1.5) { [W, H] = [H, W]; aci += 90; }
      while (aci > 90) aci -= 180; while (aci <= -90) aci += 180;
      if (Math.abs(aci) > 45 && W < H * 1.5) { [W, H] = [H, W]; aci += aci > 0 ? -90 : 90; }
      if (Math.min(W, H) < 5) continue;
      out.push({cx, cy, W, H, aci});
    }
    return out;
  }

  async function yaziyaCevir(M, src, k, b, ters) {
    const H = 48, w = Math.max(16, Math.min(2400, Math.round(b.W / b.H * H))), W = Math.ceil(Math.max(w, 160) / 32) * 32;
    const c = tuval(w, H), g = kalem(c);
    g.translate(w / 2, H / 2); g.rotate(-(b.aci + (ters ? 180 : 0)) * Math.PI / 180);
    const s = H / (b.H * k); g.scale(s, s); g.imageSmoothingQuality = 'high'; g.drawImage(src, -b.cx * k, -b.cy * k);
    const r = await M.oku.run({x: tensor(c, W, [.5, .5, .5], [.5, .5, .5])}), t = Object.values(r)[0], [, T, C] = t.dims, d = t.data;
    let once = 0, y = '', p = 0, n = 0;
    for (let i = 0; i < T; i++) {
      let e = 0, v = -1; for (const j of M.izin) if (d[i * C + j] > v) { v = d[i * C + j]; e = j; }
      if (e && e !== once) { y += M.h[e]; p += v; n++; }
      once = e;
    }
    return {t: y.trim(), g: n ? p / n : 0};
  }

  async function oku(dosya, durum) {
    const M = await hazirla(y => durum?.('indir', y));
    durum?.('oku', 0);
    const img = await resim(dosya), W0 = img.naturalWidth, H0 = img.naturalHeight;
    const o = Math.min(1, 2800 / Math.max(W0, H0)), src = tuval(Math.round(W0 * o), Math.round(H0 * o));
    const sg = kalem(src); sg.fillStyle = '#fff'; sg.fillRect(0, 0, src.width, src.height); sg.drawImage(img, 0, 0, src.width, src.height);
    const o2 = Math.min(2, 1280 / Math.max(src.width, src.height)), y32 = x => Math.max(32, Math.round(x * o2 / 32) * 32);
    const kc = tuval(y32(src.width), y32(src.height)); kalem(kc).drawImage(src, 0, 0, kc.width, kc.height);
    const kx = src.width / kc.width, r = await M.bul.run({x: tensor(kc, kc.width, [.485, .456, .406], [.229, .224, .225])});
    // Küçültme oranı yatay ve dikeyde çok az farklı olabilir; kırpma için yatay oran yeterli
    const kc2 = tuval(src.width, Math.round(kc.height * kx)); kalem(kc2).drawImage(src, 0, 0, kc2.width, kc2.height);
    let b = kutular(Object.values(r)[0].data, kc.width, kc.height);
    b.sort((x, y) => y.H * Math.min(6, y.W / y.H) - x.H * Math.min(6, x.W / x.H)); // önce iri yazılar
    b = b.slice(0, 70);
    const out = [];
    for (let i = 0; i < b.length; i++) {
      if (i % 3 === 0) { durum?.('oku', Math.round(i / b.length * 100)); await new Promise(r => setTimeout(r)); }
      let s = await yaziyaCevir(M, kc2, kx, b[i]);
      if (s.g < .75 && Math.abs(b[i].aci) > 60) { const t = await yaziyaCevir(M, kc2, kx, b[i], 1); if (t.g > s.g) s = t; }
      if (s.g > .5 && s.t.length > 1) out.push({t: s.t, g: s.g, h: b[i].H / kc.height, x: b[i].cx, y: b[i].cy, bh: b[i].H});
    }
    // Okuma sırası: yukarıdan aşağı, aynı hizadakiler soldan sağa
    out.sort((a, b) => Math.abs(a.y - b.y) < Math.min(a.bh, b.bh) * .5 ? a.x - b.x : a.y - b.y);
    return out;
  }
  function resim(f) {
    return new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 5000); }; i.onerror = () => no(Error('resim')); i.src = u; });
  }
  return {hazirla, oku};
})();
