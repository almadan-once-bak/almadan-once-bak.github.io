// Arama kuralları. Hem sayfa hem deneme betiği bunu kullanır.
const Arama = (() => {
  const MAP = {ı:'i',ş:'s',ğ:'g',ü:'u',ö:'o',ç:'c',â:'a',î:'i',û:'u'};
  const norm = s => (s || '').toLocaleLowerCase('tr').replace(/[ışğüöçâîû]/g, c => MAP[c])
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '').replace(/(?:[a-z]\.){2,}/g, m => m.replace(/\./g, '') + ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const words = s => { const n = norm(s); return n ? n.split(' ') : []; };

  // Şirket unvanlarının neredeyse hepsinde geçen, ayırt etmeyen kelimeler
  const UNVAN = new Set(words(`ve gıda sanayi san ticaret tic limited ltd şirketi şti anonim aş a ş ithalat ithal ihracat ihr pazarlama paz üretim
    imalat imalatı inşaat inş turizm tekstil nakliyat nakliye otomotiv hayvancılık tarım ürünleri ürünler ürn mamulleri mamülleri maddeleri taahhüt
    dağıtım petrol temizlik emlak iç dış toptan perakende işletmeleri işletmesi fabrikası marka firma company co com www tr tasf hal iflas since ile için
    markası markalı ürünü mi mı mu mü var yok güvenli zararlı listede nedir`));
  // Ürün türleri ve pek çok markada geçen yöre / övgü kelimeleri
  const GENEL = new Set(words(`süt et eti etli etleri yağ yağı yağlı yağlar peynir peyniri kaşar tereyağı tereyağ yoğurt yoğurdu ayran krema kaymak lor tulum beyaz taze eski tam yarım az
    eritme tost pizza pizzalık çeşnili olgunlaştırılmış sucuk sucukları sucuğu salam sosis pastırma kavurma kıyma kıymalı köfte döner kebap kebabı lahmacun pide
    harcı harç harci mantı börek böreği dana kuzu koyun keçi manda inek sığır deve piliç tavuk hindi kanatlı kangal parmak dilimli fermente ısıl işlem görmüş çiğ pişmiş dondurulmuş
    zeytinyağı zeytinyağ zeytin riviera sızma natürel naturel birinci soğuk sıkım taşbaskı baskı ayçiçek mısır bal balı ballı petek petekli süzme çiçek çam kestane ıhlamur kovan
    pekmez pekmezi üzüm sirke sirkesi salça salçası nar ekşisi baharat baharatları biber kekik sumak pul toz tatlı acı kırmızı kara siyah çay çayı kahve kahvesi yeşil
    çikolata kakao kakaolu baklava fıstık fıstıklı fıstığı antep macun macunu bitkisel karışımı karışım karışık takviye edici içecek içeceği aromalı kapsül ginseng epimedyumlu kombi tomurcuk
    tuzlu tuzsuz tuz sade doğal organik gurme premium ekstra gold lüks özel yöresel geleneksel köy köylü yayla çiftlik çiftliği mandıra mandırası kasap kasabı market
    ayvalık ege edremit trabzon afyon afyonkarahisar karahisar balıkesir kayseri konya bursa izmir aydın adana urfa erzincan kars istanbul ankara antalya hatay gaziantep van
    birlik kooperatifi koop lezzet lezzeti usta öz yeni salonu lokantası restaurant restoran gr g kg ml l lt litre adet paket kutu şişe teneke pet
    çekirdek çekirdeği ayçekirdek ayçekirdeği çörekotu fındık fındıklı cevizli hindistan kuşburnu cezerye çakşır bonbon bonbons tablet enfervesan ekstraktlı ginsengli demlik poşet
    ızgara izgara salçalı baharatlı emülsifiye etten etinden hazırlanmış yapılan pişmemiş etiketsiz ürün ürünü kullanılan üretiminde olduğu söylenen halde hamuru kazan yarı yayık pideli
    sucukluk karışımlı tereyağlı midye misket dilber dudağı cantık güveç özlü akasya haskovan tanzim çemen islim baharatı renkte colorant days kırmızıbiber safran tantuni ekmek parça karaciğer kuşbaşı iskender epimediumlu sadeyağ büfe kuru tea coffee chocolate herbal paste drink powder capsules energy supplement detox sachet`));

  // Ürünün ne olduğunu söyleyen kelimeler: "bu markanın bu ürünü listede mi" ayrımı için
  const TUR = new Set(words(`peynir peyniri kaşar tereyağı tereyağ yoğurt yoğurdu ayran krema kaymak lor tulum sucuk salam sosis pastırma kavurma kıyma köfte döner mantı
    zeytinyağı zeytinyağ bal balı pekmez pekmezi sirke sirkesi salça salçası sumak kekik biber çay çayı kahve kahvesi çikolata baklava macun macunu kapsül`));
  const BIRIM = new Set('gram gr g kg ml l lt litre adet'.split(' '));
  const MAGAZA = new Set(words('a101 bim şok migros carrefour carrefoursa file hakmar metro tarım kredi'));

  // Marketlerde çok satılan markalar. Listede bu adla kayıt yoksa uzaktan benzeyen adlar (Pınar / Ayşe Pınar, Tat / Tatlısöz) gösterilmez.
  // Listede aynı adla kayıt varsa bu küme hiçbir şeyi gizlemez.
  const BILINEN = new Set(`ülker eti torku sütaş pınar içim eker yörsan danone activia muratbey tahsildaroğlu bahçıvan ekici teksüt aynes mis sek dost birşah binvezir yörükoğlu altınkılıç
    kaanlar gündoğdu cebel doğruluk aytaç namet polonez maret cumhuriyet apikoğlu şahin banvit beypiliç şenpiliç gedik erpiliç lezita keskinoğlu cp yudum komili kristal kırlangıç tariş orkide
    biryağ luna becel sana teremyağ ona ravika balparmak anavarza sezen altıparmak eğriçayır fersan kemal_kükrer tat tukaş tamek penguen burcu öncü demko dimes cappy meysu juss knorr bağdat
    arifoğlu nestle nescafe nesquik milka nutella kinder ferrero çokokrem sarelle mahmood jacobs kurukahveci_mehmet_efendi çaykur lipton karali ofçay barilla nuhun_ankara arbella pastavilla duru
    hasata tadım peyman papağan doritos lays ruffles pringles coca_cola fanta uludağ beypazarı kızılay erikli damla superfresh dardanel golda golf algida hacı_şakir hacı_bekir selva söke sinangil
    dr_oetker pakmaya kenton bizim_mutfak calve heinz hellmanns zühre_ana seyidoğlu marmarabirlik fora simbat meray kahve_dünyası şölen biscolata nazar kervan haribo bifa anı çizmeci halley
    hanımeller albeni çokoprens probis tutku popkek dankek uno untad carte_dor magnum cornetto red_bull lavazza starbucks tchibo cafe_crown yedigün sprite schweppes pepsi didi fuse_tea
    sağra tadelle godiva lindt toblerone snickers twix bounty jelibon olips vivident falım tipitip mentos tic_tac çerezza cheetos patos master_nut züber president philadelphia aksüt besler beşler
    köfteci_yusuf kardelen çamlıca saka pürsu nestea buzdağı abant munzur sarıkız kınık freşa akmina aroma elite dilmah ahmad_tea twinings beta_tea tirebolu altınbaş evliya hafız_mustafa cafer_erol divan
    kafkas özsüt mado bolulu_hasan_usta savola evin salat ülfet yonca marsa eriş veronelli indomie maggi çağla kühne melis assan merko hero_baby aptamil bebelac milupa sma nutricia solgar ocean voonka supradyn`
    .split(/\s+/).map(x => words(x.replace(/_/g, ' ')).join('')));
  // Çok yaygın kişi adları ve sıfatlar: çok kelimeli aramada yalnızca bunlar tutuyorsa benzer sayılmaz (Hacı Bekir / Hacı Kemal)
  const YAYGIN = new Set(words(`hacı hoca dr efendi bey baba dede ana usta mehmet ahmet mustafa ali hasan hüseyin ibrahim ismail osman murat fatih kemal yusuf ömer fatma ayşe emine bekir cafe kafe su tea oğulları kardeşler aile`));

  const KISA = 3; // bundan kısa adlarda harf hatası aranmaz
  const AG = 'marka', FI = 'firma', PARCA = 'parca';
  // Marka adının yazım karşılaştırması için hâli: bitişik tamamı ve ayırt edici kelimeleri (0/o, 1/i, 5/s, 8/b karışıklığı giderilmiş)
  const adi = s => { const w = words(s); return {tam: w.map(duzelt).join(''), k: w.filter(t => !UNVAN.has(t) && !genelMi(t) && t.length > 2 && !/^\d+$/.test(t)).map(duzelt)}; };
  // Kaydın marka olabilecek adları: marka sütunu, tire ile ayrılmış parçaları ve ürün adının başına yazılmış marka (YILMAN NATUREL SIZMA...)
  function markaAdlari(r) {
    const m = r.marka && r.marka !== '-' ? r.marka : '', o = m ? [m, ...(m.includes('-') ? m.split('-') : [])].map(x => adi(x).k) : [];
    const u = adi(r.urun).k, ilk = words(r.urun).slice(0, 2).map(duzelt);
    // Ayrı bir markası varsa ürün adının başındaki kelime çeşit adıdır (Sordem Gold marka Filiz çay); marka sütununda firma yazıyorsa sayılır
    const f = new Set(words(r.firma).map(duzelt)), ayriMarka = m && !adi(m).k.every(w => f.has(w));
    if (!ayriMarka && u.length && ilk.includes(u[0])) o.push(u);
    return o.filter(k => k.length);
  }
  // Yazılan kelimeler marka adının kendisi mi, yoksa daha uzun bir adın küçük bir parçası mı (Filiz / Nurçay Filiz)
  function markaninKendisi(toks, r, q) {
    if (r.ad && r.ad.tam === words(q).map(duzelt).join('')) return true; // Al Süt gibi kısa adlar
    const t = new Set(toks.map(duzelt)), tam = toks.map(duzelt).join('');
    return r.adlar.some(k => {
      const b = k.join('');
      return b === tam || k.reduce((a, w) => a + (t.has(w) ? w.length : 0), 0) >= b.length * .6;
    });
  }
  function hazirla(rows) {
    return rows.map((r, i) => {
      const bos = x => !x || x === '-';
      const mk = words((bos(r.marka) ? '' : r.marka) + ' ' + r.urun), fw = words(r.firma);
      const cift = a => a.slice(1).map((w, j) => '~' + a[j] + w) /* bitişik yazım: Koca Sinan = Kocasinan */;
      return {...r, i, mk: new Set([...mk, ...cift(mk)]), fw: new Set([...fw, ...cift(fw)]),
        ad: bos(r.marka) ? null : adi(r.marka), adlar: markaAdlari(r), fkey: norm(r.firma), pn: norm(r.parti).replace(/ /g, '')};
    });
  }
  // Harf hatası sayısı (yan yana iki harfin yer değişmesi tek hata)
  function mesafe(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 99;
    let pp, p = Array.from({length: b.length + 1}, (_, j) => j), onceki = 0;
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) {
        c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1);
      }
      const en = Math.min(...c);
      if (en > max && onceki >= max) return 99; // artık sınırın altına inemez
      onceki = en; pp = p; p = c;
    }
    return p[b.length];
  }
  // Aynı kelimeler yüzlerce kayıtta geçiyor, sonucu sakla
  const HB = new Map();
  function yakinMi(t, w, m) {
    if (Math.abs(t.length - w.length) > m) return false;
    let b = HB.get(t);
    if (!b) { if (HB.size > 50) HB.clear(); HB.set(t, b = new Map()); }
    if (!b.has(w)) b.set(w, mesafe(t, w, 2));
    return b.get(w) <= m;
  }
  // 3 = aynı kelime, 2 = böyle başlıyor, 1 = yazımı benziyor
  function kelime(t, set) {
    if (set.has(t) || set.has('~' + t)) return 3;
    let best = 0;
    const max = t.length >= 8 ? 2 : t.length >= 5 ? 1 : 0;
    for (const w of set) {
      if (t.length >= 3 && w.startsWith(t) && (GENEL.has(t) || !GENEL.has(w))) return 2;
      // İlk harf farklıysa yalnızca tek hataya izin var
      if (max && !best && w.length >= 4 && w[0] !== '~' && !GENEL.has(w)) { if (yakinMi(t, w, w[0] === t[0] ? max : 1)) best = 1; }
    }
    return best;
  }
  function puan(toks, set) {
    if (!toks.length) return 0;
    if (toks.length > 1 && (set.has(toks.join('')) || set.has('~' + toks.join('')))) return 3;
    let m = 3;
    for (const t of toks) { m = Math.min(m, kelime(t, set)); if (!m) return 0; }
    return m;
  }
  const genelMi = t => GENEL.has(t) || /^\d+(g|gr|kg|ml|l|lt|litre|gram)$/.test(t);

  // Kısa adlarda ve ilk harfte de tek harf hatasını yakalar. Marka adına bakar, kısa firma adına bakmaz:
  // kısa adlar kişi soyadlarına rastgele benziyor (Ülker / Ülger).
  function yakin(data, q, oz) {
    const tam = words(q).map(duzelt).join(''), k = oz.map(duzelt), bellek = new Map();
    // Kısa kelime, çok kelimeli bir adın tek parçasına benziyorsa sayma (Dost / Dört Mevsim)
    const kelimeYakin = (t, w, ad) => t === w || (Math.min(t.length, w.length) >= (ad.k.length > k.length ? 5 : KISA) && mesafe(t, w, 1) <= 1);
    const bak = ad => {
      const m = tam.length >= 8 ? 2 : 1;
      if (tam === ad.tam || (Math.min(tam.length, ad.tam.length) >= KISA && mesafe(tam, ad.tam, m) <= m)) return 1;
      if (!k.length || !ad.k.length) return 0;
      if (k.every(t => ad.k.some(w => kelimeYakin(t, w, ad)))) return 1;
      return k.length > 1 && k.some(t => t.length >= 6 && ad.k.some(w => kelimeYakin(t, w, ad))) ? .5 : 0; // yalnızca bir kelimesi benziyor
    };
    // Firma unvanının başı en az üç kelimeyle yazıldıysa orada da tek harf hatasını yakala
    const fBellek = new Map(), firmaYakin = f => {
      if (words(q).length < 3 || tam.length < 10) return 0;
      if (!fBellek.has(f)) { const u = f.replace(/ /g, ''); fBellek.set(f, [-1, 0, 1].some(n => mesafe(tam, u.slice(0, tam.length + n), 1) <= 1) ? 1 : 0); }
      return fBellek.get(f);
    };
    return data.map(r => {
      if (r.ad && !bellek.has(r.ad.tam)) bellek.set(r.ad.tam, bak(r.ad));
      const s = r.ad ? bellek.get(r.ad.tam) : 0;
      return s === 1 ? {r, yer: AG, s} : firmaYakin(r.fkey) ? {r, yer: FI, s: 1} : {r, yer: AG, s};
    }).filter(x => x.s);
  }

  function ara(data, q) {
    const hepsi = words(q).filter(t => !UNVAN.has(t));
    const oz = hepsi.filter(t => !genelMi(t) && (t.length > 1) && !/^\d+$/.test(t));
    const genel = hepsi.filter(t => genelMi(t) && !/^\d/.test(t) && t.length > 1 && !BIRIM.has(t));
    const sayi = hepsi.filter(t => /^\d{3,}$/.test(t) || (/\d/.test(t) && /[a-z]/.test(t) && !genelMi(t)));
    let ozAd = oz.filter(t => !/\d/.test(t));
    if (!ozAd.length && !genel.length) ozAd = oz; // A101 gibi, içinde rakam olan adlar
    const cevap = {tur: 'bos', oz: ozAd, genel, sayi, gruplar: [], n: 0};
    cevap.magaza = hepsi.length === 1 && MAGAZA.has(hepsi[0]);
    if (!ozAd.length) {
      if (!genel.length && !sayi.length) return cevap;
      // Marka adı genel kelimelerden oluşuyorsa (ör. Tarım Birlik) ve aynen yazıldıysa marka say
      const nq = words(q).filter(t => !BIRIM.has(t) && !/^\d+(g|gr|kg|ml|l|lt|litre)?$/.test(t) && !['markasi', 'markali', 'marka'].includes(t)).join(' ');
      const ayni = nq.includes(' ') ? data.filter(r => norm(r.marka) === nq) : [];
      if (!ayni.length && hepsi.length === 1 && BILINEN.has(hepsi[0])) { cevap.tur = 'yok'; cevap.oz = hepsi; return cevap; } // Eti
      if (ayni.length && !data.some(r => norm(r.urun) === nq)) return bitir(cevap, 'marka', ayni.map(r => ({r, yer: AG, s: 3})), data);
      if (!genel.length) { cevap.tur = 'sadeceSayi'; return cevap; }
      // Yalnızca genel kelime: hüküm verme, geçen kayıtları göster
      const hit = data.filter(r => genel.every(t => kelime(t, r.mk) >= 2 || kelime(t, r.fw) === 3));
      return bitir(cevap, hit.length ? 'genel' : 'yok', hit.map(r => ({r, yer: AG, s: 2})), data);
    }
    // Firma unvanı aynen yazıldıysa yalnızca o firma
    const tamAd = norm(q);
    if (tamAd.length >= 8 && !data.some(r => norm(r.marka) === tamAd)) {
      const f = data.filter(r => r.fkey === tamAd || r.firma.split('-').some(p => norm(p) === tamAd));
      if (f.length) return bitir(cevap, 'firmaTam', f.map(r => ({r, yer: FI, s: 3})), data);
    }
    const adaylar = [];
    for (const r of data) {
      const a = puan(ozAd, r.mk); let f = puan(ozAd, r.fw);
      if (f === 1 && ozAd.some(t => t.length < 7)) f = 0; // kısa adlar kişi soyadlarına rastgele benziyor (Ülker / Ülger)
      let s = Math.max(a, f), yer = a >= f && a ? AG : FI;
      // Bir kısmı markada bir kısmı firmada geçebilir
      if (!s) { const k = puan(ozAd, new Set([...r.mk, ...r.fw])); if (k > 1) { s = k; yer = FI; } }
      if (s) adaylar.push({r, yer, s});
    }
    const kesin = adaylar.filter(x => x.s === 3);
    // Kırmızı yalnızca yazılan ad markanın kendisiyse: uzun bir adın parçası ya da ürün tanımındaki bir kelime ise ayrı gösterilir
    for (const x of kesin) if (x.yer === AG && !markaninKendisi(ozAd, x.r, q)) x.yer = PARCA;
    const bilinen = BILINEN.has(ozAd.filter(t => t.length > 2).join('')) || BILINEN.has(ozAd.join('')) || BILINEN.has(words(q).join(''));
    if (bilinen && !kesin.some(x => x.yer !== FI)) {
      // Tanınan marka: unvanın başındaki ad önemli, sondaki kişi soyadı (Ayşe Pınar) değil
      const bas = kesin.filter(x => (x.r.fkey + ' ').startsWith(ozAd.join(' ') + ' '));
      if (bas.length) return bitir(cevap, 'firma', bas, data);
      // Tek harfle ayrılan ad listede varsa (Keskinoğlu / Teskinoğlu) paketi yanlış okumuş olabilir, yine uyar
      const t = ozAd.join(''), ikiz = t.length < 5 ? [] : data.filter(r => r.ad && Math.min(r.ad.tam.length, r.ad.k.join('').length) >= 5 && Math.min(mesafe(t, r.ad.tam, 1), mesafe(t, r.ad.k.join(''), 1)) <= 1);
      if (ikiz.length) return bitir(cevap, 'benzer', ikiz.map(r => ({r, yer: AG, s: 1})), data);
      cevap.tur = 'yok'; return cevap;
    }
    if (kesin.length) return bitir(cevap, kesin.some(x => x.yer === AG) ? 'marka' : kesin.some(x => x.yer === PARCA) ? 'parca' : 'firma', kesin, data);
    let yk = cevap.magaza ? [] : yakin(data, q, ozAd);
    if (adaylar.length || yk.some(x => x.s === 1)) yk = yk.filter(x => x.s === 1);
    if (adaylar.length || yk.length) {
      const m = Math.max(0, ...adaylar.map(x => x.s)), ilk = adaylar.filter(x => x.s === m), var_ = new Set(ilk.map(x => x.r.i));
      return bitir(cevap, 'benzer', [...ilk, ...yk.filter(x => !var_.has(x.r.i))], data);
    }
    // Birden çok kelimeden yalnızca bir kısmı tutuyorsa benzer say
    if (ozAd.length > 1) {
      const k = data.map(r => ({r, yer: AG, s: 1, k: ozAd.filter(t => !YAYGIN.has(t) && (r.mk.has(t) || r.fw.has(t))).length})).filter(x => x.k);
      const m = Math.max(0, ...k.map(x => x.k));
      if (m) return bitir(cevap, 'kismi', k.filter(x => x.k === m), data);
    }
    // "Yıldız'ın", "Tatsanlar" gibi ek almış adlar
    const koksuz = ozAd.map(t => { const m = t.match(/^(.{4,}?)(n?[iu]n|l[ae]r[iu]?|[dt][ae]n?)$/); return m ? m[1] : t; });
    if (koksuz.some((t, i) => t !== ozAd[i])) {
      const k = data.filter(r => r.adlar.some(a => a.join('') === koksuz.join('')));
      if (k.length) return bitir(cevap, 'benzer', k.map(r => ({r, yer: AG, s: 1})), data);
    }
    cevap.tur = 'yok';
    // "teryağı" gibi: marka değil, yanlış yazılmış bir ürün kelimesi
    cevap.yazim = ozAd.every(t => t.length >= 5 && [...TUR].some(w => w.length >= 5 && mesafe(t, w, 1) <= 1));
    return cevap;
  }
  function bitir(c, tur, hit, data) {
    c.tur = tur;
    const g = new Map(), turler = c.genel.filter(t => TUR.has(t));
    for (const x of hit) {
      const turUyar = turler.some(t => kelime(t, x.r.mk) >= 2);
      const parti = c.sayi.some(t => x.r.pn && x.r.pn !== '-' && x.r.pn.includes(t) && t.length >= 3);
      const y = {...x, turUyar, parti};
      if (!g.has(x.r.fkey)) g.set(x.r.fkey, {firma: x.r.firma, il: x.r.il, ilce: x.r.ilce, kayit: [], diger: []});
      g.get(x.r.fkey).kayit.push(y);
    }
    for (const [k, v] of g) {
      const ids = new Set(v.kayit.map(x => x.r.i));
      v.diger = data.filter(r => r.fkey === k && !ids.has(r.i));
      v.kayit.sort((a, b) => b.parti - a.parti || b.turUyar - a.turUyar);
      v.yer = [AG, PARCA].find(y => v.kayit.some(x => x.yer === y)) || FI;
      v.parti = v.kayit.some(x => x.parti); v.turUyar = v.kayit.some(x => x.turUyar);
    }
    c.gruplar = [...g.values()].sort((a, b) => b.parti - a.parti || (b.yer === AG) - (a.yer === AG) || (b.yer === PARCA) - (a.yer === PARCA) || b.turUyar - a.turUyar);
    const sayilan = tur === 'marka' ? c.gruplar.filter(x => x.yer === AG) : c.gruplar;
    c.f = sayilan.length;
    c.n = sayilan.reduce((a, x) => a + x.kayit.length, 0);
    c.turYok = tur === 'marka' && turler.length > 0 && !c.gruplar.some(x => x.yer === AG && x.turUyar);
    c.partiVar = c.gruplar.some(x => x.parti);
    return c;
  }

  // ---- Fotoğraftan okunan satırları listedeki marka ve firma adlarıyla eşle ----
  const duzelt = w => w.replace(/\d/g, '').length >= 2 * w.replace(/\D/g, '').length && /\d/.test(w) && !genelMi(w) ? w.replace(/0/g, 'o').replace(/1/g, 'i').replace(/5/g, 's').replace(/8/g, 'b') : w;
  function adlar(data) {
    const m = new Map(), urunler = new Set(data.map(r => norm(r.urun)));
    const ekle = (ad, tur) => {
      const w = words(ad), oz = w.filter(t => !UNVAN.has(t) && !genelMi(t) && t.length > 1 && !/^\d+$/.test(t));
      if (!w.length || (!oz.length && w.length < 2)) return;
      if (!m.has(tur + w.join(' '))) m.set(tur + w.join(' '), {ad, tur, w, oz});
    };
    for (const r of data) {
      if (r.marka && r.marka !== '-' && !(urunler.has(norm(r.marka)) && words(r.marka).every(t => genelMi(t) || UNVAN.has(t)))) ekle(r.marka, AG);
      for (const p of r.firma.split('-')) if (p.trim().length > 3) ekle(p.trim(), FI);
    }
    return [...m.values()];
  }
  // Uzun metnin içinde, birkaç harf hatasına izin vererek ara
  function icinde(ad, metin, max) {
    if (metin.includes(ad)) return 0;
    if (!max || metin.length < ad.length - max) return 99;
    let p = new Array(ad.length + 1); for (let i = 0; i <= ad.length; i++) p[i] = i;
    let en = 99;
    for (const c of metin) {
      let k = p[0]; p[0] = 0;
      for (let i = 1; i <= ad.length; i++) { const e = p[i]; p[i] = Math.min(p[i] + 1, p[i - 1] + 1, k + (ad[i - 1] !== c)); k = e; }
      if (p[ad.length] < en) en = p[ad.length];
    }
    return en;
  }
  const izin = n => n >= 14 ? 2 : n >= 7 ? 1 : 0;
  function fotoEsle(data, satirlar) {
    const L = satirlar.map(s => { const w = words(s.t).map(duzelt); return {w, c: w.join(''), h: s.h}; }).filter(l => l.c);
    const iri = Math.max(0.001, ...L.map(l => l.h)), tum = L.map(l => l.c).join(''), hepsiW = new Set(L.flatMap(l => l.w));
    const out = [];
    for (const a of adlar(data)) {
      let s = 0;
      if (a.tur === AG) {
        const tam = a.w.map(duzelt).join(''), oz = a.oz.map(duzelt);
        // Adın tamamı bir satırda ya da art arda satırlarda
        const l = L.filter(x => tam.length >= 6 ? icinde(tam, x.c, izin(tam.length)) <= izin(tam.length) : x.w.includes(tam) || x.c === tam);
        if (l.length) s = (a.w.length > 1 && tam.length >= 8 ? 80 : 50) + (l.some(x => x.c.includes(tam)) ? 10 : 0);
        else if (a.w.length > 1 && tam.length >= 8 && tum.includes(tam)) s = 75;
        else if (oz.length) { // ayırt edici kelimelerin hepsi
          const k = oz.map(t => Math.max(0, ...L.map(x => x.w.includes(t) ? x.h : t.length >= 6 && icinde(t, x.c, t.length >= 7 ? 1 : 0) <= (t.length >= 7 ? 1 : 0) ? x.h : 0)));
          if (k.every(Boolean)) s = oz.length > 1 ? 60 : (oz[0].length >= 5 ? 45 : 25);
        }
        if (s && s < 70) { // tek kelimelik adda yazının iriliği önemli: marka genelde en iri yazıdır
          const h = Math.max(...L.filter(x => oz.concat(tam).some(t => x.w.includes(t) || (t.length >= 6 && icinde(t, x.c, izin(t.length)) <= izin(t.length)))).map(x => x.h), 0) / iri;
          if (h < .3) s -= 30; else if (h > .6) s += 8;
        }
      } else {
        // Firma: unvanın başı, ayırt edici kelimeyi içerecek ve en az 8 harf olacak kadar
        let k = '', o = a.oz.length ? 0 : 1;
        for (const w of a.w) { k += duzelt(w); if (a.oz.includes(w)) o = 1; if (o && k.length >= 8) break; }
        if (k.length < 8 || !o) continue;
        const hata = k.length >= 10 && a.oz.join('').length >= 7 ? 1 : 0, d = icinde(k, tum, hata);
        if (d <= hata) s = 85 + Math.min(10, k.length - 8) - d * 10;
      }
      if (s >= 40) out.push({ad: a.ad, tur: a.tur, s});
    }
    out.sort((x, y) => y.s - x.s || y.ad.length - x.ad.length);
    // Aynı kaydı gösteren adlardan bir tane yeter
    const son = [], gor = new Set();
    for (const x of out) { const k = norm(x.ad); if (![...gor].some(g => g.includes(k) || k.includes(g))) { gor.add(k); son.push(x); } }
    return son.slice(0, 4);
  }
  return {norm, words, hazirla, ara, fotoEsle};
})();
if (typeof module !== 'undefined') module.exports = Arama;
