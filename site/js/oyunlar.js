/*
  ───────────────────────────────────────────────────────────────
  GÜLER STUDIO · SİTE AYARLARI
  Sitedeki tüm oyunlar, linkler ve beta formları bu dosyadan gelir.
  Boş bırakılan ("") mağaza linkleri sitede görünmez.
  ───────────────────────────────────────────────────────────────

  Link örnekleri:
    App Store      https://apps.apple.com/tr/app/id1234567890
    Google Play    https://play.google.com/store/apps/details?id=com.gulergamestudios.buyukyemin
    TestFlight     https://testflight.apple.com/join/XXXXXXXX

  androidBeta: true  → oyunun altında "Android kapalı beta" kayıt formu çıkar.
  Gelen kayıtları indirmek için: https://gulerstudio.dev/yonetim/beta.csv
  (Coolify'da BETA_SIFRE ortam değişkenini ayarlaman gerekir, bkz. README)
*/

window.SITE = {
  studyo: "Güler Studio",
  slogan: "Telefon için hikâyesi olan oyunlar yapan bağımsız bir stüdyo. Kararlarının önemli olduğu, uzun soluklu oyunlar.",
  eposta: "furkan.glr1@outlook.com",
  instagram: "",          // ör. "gulerstudio" (boşsa görünmez)

  oyunlar: [
    {
      id: "gladius",
      ad: "GLADIUS",
      altBaslik: "Gladyatör Arena Ligi",
      etiket: "Yeni · Roma arenası",
      tema: "gladius",
      betaSayfa: "/gladius-beta/",
      ozet: "Bir gladyatör seç, ona adını ver; her gün besle, eğit, kuşan ve Kolezyum’daki 20 gladyatörlük ligin şampiyonu yap.",
      ozellikler: [
        ["⚔️", "20 efsane gladyatör: Murmillo, Thraex, Retiarius, Secutor ve daha fazlası"],
        ["✍️", "Gladyatörüne kendi adını ver"],
        ["🍖", "Gününü yönet: ne yiyeceğine, nasıl dinleneceğine sen karar ver"],
        ["🏋️", "Elle oynanan antrenmanlar: kılıç talimi, güreş, boks, taş kaldırma"],
        ["🏟️", "Arenada yüz yüze gel, kalabalığı kışkırt, canlı animasyonlarla dövüş"],
        ["🏆", "Puan tablosu, podyum ve fikstürle 19 günlük lig sezonu"]
      ],
      ikon: "img/gladius-ikon.webp",
      ekranlar: [
        { src: "img/gl-2612-1.webp", alt: "Kolezyum önünde miğferli gladyatör: GLADIUS giriş ekranı" },
        { src: "img/gl-2612-2.webp", alt: "Gladyatörünü seç" },
        { src: "img/gl-2612-3.webp", alt: "Gününü yönet: ludus ve günlük plan" },
        { src: "img/gl-2612-4.webp", alt: "Gladyatör Ligi puan tablosu ve podyum" },
        { src: "img/gl-2612-5.webp", alt: "Arena girişinde rakiple yüz yüze" },
        { src: "img/gl-2612-6.webp", alt: "Arenada dövüş" }
      ],
      linkler: {
        appStore: "",
        googlePlay: "",
        testflight: ""
      },
      androidBeta: true,
      gizlilik: "/gladius/gizlilik.html",
      destek: ""
    },
    {
      id: "estetik-cerrah",
      ad: "Estetik Cerrah",
      altBaslik: "Simülatörü",
      etiket: "Yeni · Cerrahi kariyer",
      tema: "estetik",
      ozet: "Şehrin en kötü hastanesinde asistan olarak başla, ameliyatları kendi ellerinle yap ve dünyanın en iyi estetik cerrahı ol.",
      ozellikler: [
        ["👩‍⚕️", "Kadın ya da erkek: kendi doktorunu tasarla, tipini ve tarzını seç"],
        ["🩺", "Ameliyatı kendin yap: anestezi, şekillendirme ve dikiş"],
        ["✨", "Gerçekçi önce / sonra sonuçları"],
        ["📸", "Sonuçlarını sosyal medyada paylaş, takipçilerin artsın"],
        ["🏡", "Ev, araba, aktiviteler ve aşk: hayatını kur"],
        ["🏥", "Kendi kliniğini aç, dünyanın en iyi hastanesine yüksel"]
      ],
      ikon: "img/estetik-cerrah-ikon.webp",
      ekranlar: [
        { src: "img/ec-2612-1.webp", alt: "Estetik cerrah ol, dünyanın zirvesine tırman" },
        { src: "img/ec-2612-2.webp", alt: "Ameliyatı kendi ellerinle yap" },
        { src: "img/ec-2612-3.webp", alt: "Gerçekçi önce ve sonra sonuçları" },
        { src: "img/ec-2612-4.webp", alt: "Aşk, ev, araba: lüks bir hayat" },
        { src: "img/ec-2612-5.webp", alt: "Anılarını sosyal medyada paylaş" },
        { src: "img/ec-2612-6.webp", alt: "Kendi kliniğini kur ve yönet" }
      ],
      linkler: {
        appStore: "https://apps.apple.com/tr/app/id6845079567",
        googlePlay: "",
        testflight: ""
      },
      androidBeta: true,
      gizlilik: "/estetik-cerrah/gizlilik.html",
      destek: ""
    },
    {
      id: "buyuk-yemin",
      ad: "Büyük Yemin",
      altBaslik: "Senin Hikâyen",
      etiket: "Askerî kariyer ve strateji",
      tema: "yemin",
      ozet: "Er olarak başla, 3D çatışmalarda timinle savaş, rütbe rütbe yüksel ve bir gün gerçek dünyada bütün bir ülkeyi yönet.",
      ozellikler: [
        ["🎯", "Elle oynanan 3D savaş: timinle omuz omuza çatışmaya gir"],
        ["🌍", "Gerçek dünya: gerçek ülkeler, bayraklar ve şehirler"],
        ["🪖", "Kendi askerini yarat: gerçekçi portrelerle yüzün, saçın, sakalın"],
        ["🎖️", "Er'den Mareşal'e 19 rütbe ve gerçek terfi törenleri"],
        ["🏛️", "Devlet yönetimi: krizleri çöz, savaş ilan et, ülkeni yönet"],
        ["📖", "4 sinematik hikâye ve 10 Özel Harekât görevi"]
      ],
      ikon: "img/buyuk-yemin-ikon.webp",
      ekranlar: [
        { src: "img/by-2612-1.webp", alt: "Elle oynanan 3D savaş" },
        { src: "img/by-2612-2.webp", alt: "Gerçekçi portrelerle kimlik oluşturma" },
        { src: "img/by-2612-3.webp", alt: "Mareşal terfi töreni" },
        { src: "img/by-2612-4.webp", alt: "Gerçek bayraklı strateji haritası" },
        { src: "img/by-2612-5.webp", alt: "Sinematik hikâye modu" },
        { src: "img/by-2612-6.webp", alt: "Özel Harekât görevleri" }
      ],
      linkler: {
        appStore: "https://apps.apple.com/tr/app/id6830630846?pt=129739411&ct=site&mt=8",
        googlePlay: "https://play.google.com/store/apps/details?id=com.gulergamestudios.buyukyemin&referrer=utm_source%3Dsite%26utm_medium%3Dsite",
        testflight: ""
      },
      androidBeta: false,
      gizlilik: "/gizlilik.html",
      destek: ""
    },
    {
      id: "gece-avcilari",
      ad: "Gece Avcıları",
      altBaslik: "Doğaüstü av ve gizem",
      etiket: "Gizem ve avcılık",
      tema: "gece",
      ozet: "Siyah klasik araban, sahte rozetlerin ve bagajındaki silahlarla dünyanın dört bir yanından gelen vakaları çöz.",
      ozellikler: [
        ["🗺️", "Dünyanın dört bir yanından mühürlü vakalar"],
        ["🔎", "İpuçlarını kanıt panosunda topla, yaratığı teşhis et"],
        ["🗡️", "Her hamlenin önemli olduğu taktik avlar"],
        ["📻", "Ortağınla telsizden konuş, birlikte karar ver"],
        ["📓", "32 yaratık, tek bir avcı günlüğü"]
      ],
      ikon: "img/gece-avcilari-ikon.webp",
      ekranlar: [
        { src: "img/gece-avcilari-1.webp", alt: "Dünya haritasında mühürlü vaka zarfları" },
        { src: "img/gece-avcilari-2.webp", alt: "Vaka dosyası ve kanıt panosu" },
        { src: "img/gece-avcilari-3.webp", alt: "Bir vampirle taktik av sahnesi" }
      ],
      linkler: {
        appStore: "https://apps.apple.com/tr/app/id6838212073",
        googlePlay: "https://play.google.com/store/apps/details?id=com.gulergamestudios.geceavcilari&referrer=utm_source%3Dsite%26utm_medium%3Dsite",
        testflight: ""
      },
      androidBeta: false,
      gizlilik: "/gece-avcilari/gizlilik.html",
      destek: "/gece-avcilari/"
    }
  ]
};
