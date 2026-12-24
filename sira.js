// Büyük Yemin çevrimiçi sıralama (liderlik tablosu).
// Bağımlılık yok. Veriler VERI_DIZINI/by-sira.json dosyasında tutulur.
//
// Uç noktalar (oyun içinden çağrılır, CORS açık, çerez yok):
//   POST /api/sira/gonder   { id, tok?, ad, nat, rs, r, s, g }  -> { tamam, tok?, sira, toplam, ulkeSira, ulkeToplam }
//   GET  /api/sira?ulke=TR&id=...                               -> { top:[...], ben, toplam }
//   POST /api/sira/sikayet  { id, hedef }                       -> { tamam }
//   POST /api/sira/sil      { id, tok }                         -> { tamam }
//   GET  /yonetim/sira.json  (BETA_SIFRE ile)                   -> şikâyet edilen kayıtlar
//
// Kimlik: oyun rastgele bir cihaz kimliği (id) üretir. İlk gönderimde sunucu bir anahtar (tok)
// verir; sonraki güncellemeler bu anahtar olmadan kabul edilmez (başkası kaydını ezemez).
// Herkese açık listede id değil, ondan türetilen kısa "pid" görünür.

"use strict";

const fsp = require("fs").promises;
const path = require("path");
const crypto = require("crypto");

// Rütbe başına en az gün (oyundaki RANKS[i].d ile aynı) ve giriş yollarının başlangıç rütbeleri
const RUTBE_GUN = [6, 6, 6, 7, 7, 7, 7, 7, 8, 8, 8, 9, 9, 9, 10, 10, 10, 10, 0];
const BASLANGIC = [0, 3, 8];
const EN_UST = 18;
const ULKELER = new Set(["TR", "ABD", "RUS", "CIN", "ALM", "IGB", "FRA", "JPN", "PAK", "ISR", "ITA", "SUR", "UZB", "AZE"]);
const AZAMI_KAYIT = 500000;
const LISTE_BOYU = 100;

// Bir rütbeye en hızlı kaç günde ulaşılabilir (en uygun giriş yolundan)
function enAzGun(r) {
  let en = Infinity;
  for (const b of BASLANGIC) {
    if (b > r) continue;
    let t = 1;
    for (let i = b; i < r; i++) t += RUTBE_GUN[i];
    en = Math.min(en, t);
  }
  return en === Infinity ? 1 : en;
}

// ── Uygunsuz ad süzgeci
const KUFUR_UZUN = [
  "orospu", "orosbu", "yarrak", "yarak", "amcik", "amcık", "amına", "aminak", "amınak", "pezevenk", "siktir", "sikerim", "sikeyim",
  "sikis", "sikiş", "kahpe", "puşt", "pust", "gavat", "sürtük", "surtuk", "fahişe", "fahise", "yavşak", "yavsak", "dalyarak", "taşak", "tasak",
  "ibne", "götveren", "gotveren", "kaltak", "şerefsiz", "serefsiz", "piçlik", "ananı", "bacını",
  "fuck", "shit", "bitch", "cunt", "dick", "pussy", "nigger", "nigga", "faggot", "whore", "slut", "asshole", "porn", "rape",
  "hitler", "daesh", "deaş", "fetö", "terrorist", "terörist", "terorist",
];
const KUFUR_KELIME = new Set(["amk", "aq", "awk", "mk", "oç", "oc", "piç", "pic", "sik", "sikik", "göt", "got", "am", "pkk", "kkk", "sex", "seks", "ass", "fag", "cum", "nazi", "isis", "feto", "fuk"]);

function normal(s) {
  return s
    .toLocaleLowerCase("tr")
    .replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t")
    .replace(/@/g, "a").replace(/\$/g, "s")
    .replace(/(.)\1{2,}/g, "$1$1");
}

function uygunsuz(ad) {
  const n = normal(ad);
  const bitisik = n.replace(/[^a-zçğıöşü]/g, "");
  for (const k of KUFUR_UZUN) if (bitisik.includes(k)) return true;
  for (const kelime of n.split(/[^a-zçğıöşü]+/)) if (KUFUR_KELIME.has(kelime)) return true;
  return false;
}

// Ad: harf, rakam, boşluk ve . ' - _ ; 2–20 karakter
const AD_RE = /^[\p{L}\p{N}][\p{L}\p{N} .'_-]{0,18}[\p{L}\p{N}.]$/u;
function adTemizle(ham) {
  return String(ham || "").normalize("NFC").replace(/\s+/g, " ").trim().slice(0, 20);
}

function kurSira({ VERI_DIZINI, json, govdeOku, istemciIp, sifreDogru }) {
  const DOSYA = path.join(VERI_DIZINI, "by-sira.json");
  /** @type {Map<string, any>} */
  const kayit = new Map();
  let kirli = false;
  let sirali = null; // önbellek: puana göre sıralı dizi
  let siraliZaman = 0;

  const pidOf = (id) => crypto.createHash("sha256").update("by-sira:" + id).digest("hex").slice(0, 12);
  const ozet = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");

  async function yukle() {
    try {
      const veri = JSON.parse(await fsp.readFile(DOSYA, "utf8"));
      for (const k of veri || []) if (k && k.id) kayit.set(k.id, k);
    } catch (e) {
      if (e.code !== "ENOENT") console.error("Sıralama dosyası okunamadı:", e.message);
    }
    console.log(`${kayit.size} sıralama kaydı yüklendi`);
  }

  let yaziyor = false;
  async function yaz() {
    if (!kirli || yaziyor) return;
    yaziyor = true;
    kirli = false;
    try {
      await fsp.mkdir(VERI_DIZINI, { recursive: true });
      const gecici = DOSYA + ".tmp";
      await fsp.writeFile(gecici, JSON.stringify([...kayit.values()]));
      await fsp.rename(gecici, DOSYA);
    } catch (e) {
      kirli = true;
      console.error("Sıralama yazılamadı:", e.message);
    } finally {
      yaziyor = false;
    }
  }
  setInterval(yaz, 10000).unref();

  // Yazmalar sıralı listeyi hemen bozmaz; liste en çok 30 saniyede bir yeniden sıralanır.
  function degisti(hemen) {
    kirli = true;
    if (hemen) sirali = null;
  }

  // Sıralama: puan yüksek önce; eşitse daha az günde ulaşan; o da eşitse daha önce ulaşan
  function siraliListe() {
    if (sirali && Date.now() - siraliZaman < 30000) return sirali;
    sirali = [...kayit.values()].sort(once);
    siraliZaman = Date.now();
    return sirali;
  }

  const once = (a, b) => b.s - a.s || a.g - b.g || a.t - b.t; // a, b'den önce mi? (<0 ise evet)
  // Sırayı sıralama yapmadan, kendinden iyi olanları sayarak bulur (her zaman güncel)
  function yerHesapla(k, ulke) {
    let n = 1, toplam = 0;
    for (const x of kayit.values()) {
      if (ulke && x.nat !== ulke) continue;
      toplam++;
      if (x !== k && once(x, k) < 0) n++;
    }
    return { sira: n, toplam };
  }

  function disGorunum(k, benimId) {
    return {
      p: k.pid,
      n: k.gizli ? "Asker #" + k.pid.slice(0, 4).toUpperCase() : k.ad,
      nat: k.nat,
      rs: k.rs,
      r: k.r,
      s: k.s,
      g: k.g,
      ...(k.id === benimId ? { ben: 1 } : {}),
    };
  }

  // ── Hız sınırı: IP başına 10 dakikada 60 yazma
  const istekler = new Map();
  function sinirli(ip, azami = 60) {
    const simdi = Date.now();
    const l = (istekler.get(ip) || []).filter((t) => simdi - t < 600000);
    l.push(simdi);
    istekler.set(ip, l);
    return l.length > azami;
  }
  setInterval(() => {
    const simdi = Date.now();
    for (const [ip, l] of istekler) if (!l.some((t) => simdi - t < 600000)) istekler.delete(ip);
  }, 600000).unref();

  function cors(res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400");
  }

  async function govdeJson(req) {
    try {
      return JSON.parse(await govdeOku(req, 2048));
    } catch {
      return null;
    }
  }

  const ID_RE = /^[a-z0-9-]{16,40}$/;

  async function gonder(req, res) {
    if (sinirli(istemciIp(req))) return json(res, 429, { hata: "cok" });
    const v = await govdeJson(req);
    if (!v) return json(res, 400, { hata: "okunamadi" });

    const id = String(v.id || "");
    const ad = adTemizle(v.ad);
    const nat = String(v.nat || "");
    const rs = String(v.rs || "land");
    const r = Number(v.r), s = Number(v.s), g = Number(v.g);

    if (!ID_RE.test(id)) return json(res, 400, { hata: "kimlik" });
    if (!AD_RE.test(ad)) return json(res, 400, { hata: "ad" });
    if (uygunsuz(ad)) return json(res, 400, { hata: "uygunsuz" });
    if (!ULKELER.has(nat)) return json(res, 400, { hata: "ulke" });
    if (!/^[a-z]{2,8}$/.test(rs)) return json(res, 400, { hata: "kuvvet" });
    if (!Number.isInteger(r) || r < 0 || r > EN_UST) return json(res, 400, { hata: "rutbe" });
    if (!Number.isInteger(s) || s < r * 1000 || s > r * 1000 + 999) return json(res, 400, { hata: "puan" });
    if (!Number.isInteger(g) || g < 1 || g > 1000000) return json(res, 400, { hata: "gun" });
    // Oyun kurallarına göre bu rütbeye bu kadar kısa sürede ulaşılamaz.
    // Terfi Emri bekleme süresini atlattığı için geniş pay bırakıldı (en az sürenin dörtte biri).
    if (g < Math.floor(enAzGun(r) / 4)) return json(res, 400, { hata: "hizli" });

    let k = kayit.get(id);
    let yeniTok = null;
    if (k) {
      if (!v.tok || ozet(v.tok) !== k.tokH) return json(res, 403, { hata: "anahtar" });
    } else {
      if (kayit.size >= AZAMI_KAYIT) return json(res, 503, { hata: "dolu" });
      yeniTok = crypto.randomBytes(24).toString("hex");
      k = { id, pid: pidOf(id), tokH: ozet(yeniTok), ad, nat, rs, r, s: -1, g, t: Date.now(), rep: [], gizli: false };
      kayit.set(id, k);
    }

    if (k.ad !== ad) {
      k.ad = ad;
      k.rep = [];
      k.gizli = false;
    }
    // En iyi kariyer tutulur (yeni oyuna başlayan oyuncu sıralamadan düşmez)
    if (s > k.s || (s === k.s && g < k.g)) {
      k.r = r; k.s = s; k.g = g; k.nat = nat; k.rs = rs; k.t = Date.now();
    }
    degisti();

    const dunya = yerHesapla(k), ulkede = yerHesapla(k, k.nat);
    return json(res, 200, {
      tamam: true,
      ...(yeniTok ? { tok: yeniTok } : {}),
      sira: dunya.sira,
      toplam: dunya.toplam,
      ulkeSira: ulkede.sira,
      ulkeToplam: ulkede.toplam,
      s: k.s,
    });
  }

  function listele(req, res, url) {
    const ulke = url.searchParams.get("ulke") || "";
    const id = url.searchParams.get("id") || "";
    let liste = siraliListe();
    if (ulke) {
      if (!ULKELER.has(ulke)) return json(res, 400, { hata: "ulke" });
      liste = liste.filter((x) => x.nat === ulke);
    }
    const ben = ID_RE.test(id) ? kayit.get(id) : null;
    const benYer = ben && (!ulke || ben.nat === ulke) ? yerHesapla(ben, ulke) : null;
    return json(res, 200, {
      top: liste.slice(0, LISTE_BOYU).map((k) => disGorunum(k, id)),
      ben: benYer ? { ...disGorunum(ben, id), sira: benYer.sira } : null,
      toplam: benYer ? benYer.toplam : liste.length,
    });
  }

  async function sikayet(req, res) {
    if (sinirli("sk:" + istemciIp(req), 20)) return json(res, 429, { hata: "cok" });
    const v = await govdeJson(req);
    if (!v) return json(res, 400, { hata: "okunamadi" });
    const id = String(v.id || "");
    const hedef = String(v.hedef || "");
    if (!ID_RE.test(id) || !/^[0-9a-f]{12}$/.test(hedef)) return json(res, 400, { hata: "gecersiz" });
    const k = [...kayit.values()].find((x) => x.pid === hedef);
    if (!k || k.id === id) return json(res, 200, { tamam: true });
    const sikayetci = pidOf(id);
    if (!k.rep.includes(sikayetci) && k.rep.length < 50) k.rep.push(sikayetci);
    // 3 farklı oyuncu bildirirse ad gizlenir ("Asker #XXXX" görünür); oyuncu adını değiştirirse geri açılır
    if (k.rep.length >= 3) k.gizli = true;
    degisti(true);
    return json(res, 200, { tamam: true });
  }

  async function sil(req, res) {
    if (sinirli(istemciIp(req))) return json(res, 429, { hata: "cok" });
    const v = await govdeJson(req);
    if (!v) return json(res, 400, { hata: "okunamadi" });
    const k = kayit.get(String(v.id || ""));
    if (k) {
      if (!v.tok || ozet(v.tok) !== k.tokH) return json(res, 403, { hata: "anahtar" });
      kayit.delete(k.id);
      degisti(true);
    }
    return json(res, 200, { tamam: true });
  }

  function yonetim(req, res) {
    if (!sifreDogru(req)) {
      res.writeHead(401, { "WWW-Authenticate": 'Basic realm="Guler Studio", charset="UTF-8"', "Cache-Control": "no-store" });
      return res.end("Şifre gerekli");
    }
    const liste = siraliListe();
    return json(res, 200, {
      toplam: liste.length,
      ilk20: liste.slice(0, 20).map((k) => ({ ad: k.ad, nat: k.nat, r: k.r, s: k.s, g: k.g, pid: k.pid })),
      sikayetli: liste.filter((k) => k.rep.length).map((k) => ({ ad: k.ad, pid: k.pid, sikayet: k.rep.length, gizli: k.gizli })),
    });
  }

  // Sunucunun ana yönlendiricisinden çağrılır; isteği üstlendiyse true döner
  async function yonlendir(req, res, url) {
    const yol = url.pathname;
    if (yol === "/yonetim/sira.json" && req.method === "GET") { yonetim(req, res); return true; }
    if (yol !== "/api/sira" && !yol.startsWith("/api/sira/")) return false;
    cors(res);
    if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return true; }
    if (yol === "/api/sira" && req.method === "GET") { listele(req, res, url); return true; }
    if (req.method === "POST") {
      if (yol === "/api/sira/gonder") { await gonder(req, res); return true; }
      if (yol === "/api/sira/sikayet") { await sikayet(req, res); return true; }
      if (yol === "/api/sira/sil") { await sil(req, res); return true; }
    }
    res.writeHead(404, { "Cache-Control": "no-store" });
    res.end();
    return true;
  }

  return { yukle, yaz, yonlendir };
}

module.exports = { kurSira, uygunsuz, enAzGun };
