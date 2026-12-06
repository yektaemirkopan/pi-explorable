// =====================================================
// Language data (English and Turkish)
//   LOCALES       how numbers are written (1,000.5 vs 1.000,5)
//   MESSAGES      text that script.js builds while the page runs, in both languages.
//                 {name} is a blank that script.js fills in.
//   PAGE_TEXT_TR  Turkish version of every element marked data-i18n="key" in index.html.
//                 (The English version is the text already written in index.html.)
// =====================================================

const LOCALES = {
  en: "en-US",
  tr: "tr-TR"
};

const MESSAGES = {
  en: {
    pageTitle: "Finding Pi with Randomness",
    throwN: "Throw {n} dots",
    running: "Running {trials} trials...",
    result: "{percent}% of {trials} trials with {n} dots each landed within 0.01 of pi.",
    yourGuess: " (Your guess: {guess} dots.)",
    offChart: " {count} estimates were too far off to fit on the chart.",
    warnTrials: "Please enter a whole number of trials between 1 and {max}.",
    warnLimit: "That's {total} dots in total. The limit is {limit} so the page doesn't freeze. Try at most {maxTrials} trials with {n} dots.",
    realPi: "real pi",
    chartAxis: "Total dots (each step is 10x more)",
    chartEmpty: "Throw some dots to fill this chart",
    histAxis: "Pi estimate from one trial",
    histEmpty: "Run some trials to fill this chart",
    toDark: "Switch to dark mode",
    toLight: "Switch to light mode",
    thousand: "k",
    million: "M",
    billion: "B"
  },
  tr: {
    pageTitle: "Rastgelelikle Pi'yi Bulmak",
    throwN: "{n} nokta at",
    running: "{trials} deneme yapılıyor...",
    result: "{trials} denemeden {within} tanesi (%{percent}) pi'ye 0,01'den daha yakın çıktı. Her denemede {n} nokta atıldı.",
    yourGuess: " (Senin tahminin: {guess} nokta.)",
    offChart: " {count} tahmin grafiğe sığmayacak kadar uzaktı.",
    warnTrials: "Lütfen 1 ile {max} arasında tam sayı bir deneme sayısı gir.",
    warnLimit: "Bu toplamda {total} nokta eder. Sayfanın donmaması için sınır {limit}. {n} noktayla en fazla {maxTrials} deneme yapmayı dene.",
    realPi: "gerçek pi",
    chartAxis: "Toplam nokta (her adım 10 kat fazla)",
    chartEmpty: "Bu grafiği doldurmak için birkaç nokta at",
    histAxis: "Tek bir denemedeki pi tahmini",
    histEmpty: "Bu grafiği doldurmak için deneme yap",
    toDark: "Koyu moda geç",
    toLight: "Açık moda geç",
    thousand: " bin",
    million: " mn",
    billion: " mr"
  }
};

const PAGE_TEXT_TR = {
  heading: "Rastgele Nokta Atarak Pi'yi Bulabilir misin?",
  lead: `Pi (&pi; &asymp; 3,14159&hellip;), bir çemberin çevresini çapına böldüğünde
    elde ettiğin sayıdır. İnsanlar onu genellikle geometriyle bulur. Ama daha tuhaf bir
    fikir var: rastgele noktalar at, nereye düştüklerini say ve hesabı şansa bırak.
    Bu gerçekten işe yarar mı?`,

  s1Title: "Birkaç nokta at",
  s1Text: `Aşağıda, içinde dört kenarına da tam değen bir çember olan bir kare var.
    Her nokta karenin içinde tamamen rastgele bir yere düşer.
    Çemberin içindeki noktalar <span class="tag tag-in">mavi</span>,
    dışındakiler <span class="tag tag-out">turuncu</span>.
    Küçük başla: birkaç kez 10 nokta at ve pi tahmininin nasıl değiştiğini izle.`,
  throw10: "10 nokta at",
  dotsPerThrow: "Atış başına nokta:",
  statInside: "İçeride",
  statOutside: "Dışarıda",
  statTotal: "Toplam",
  statEstimate: "Pi tahmini",
  statReal: "Gerçek pi",
  statError: "Hata",
  reset: "Sıfırla",
  drawNote: "Her atışta yalnızca ilk 5.000 nokta çizilir, ama her nokta sayılır.",

  s2Title: "Nokta saymak neden pi'yi verir?",
  s2p1: `Karenin her kenarı 1 birim olsun. Alanı 1 &times; 1 = <strong>1</strong> olur.
    Çemberin yarıçapı kenarın yarısı, yani 1/2'dir; bu yüzden alanı
    &pi; &times; (1/2)&sup2; = <strong>&pi;/4</strong> olur.`,
  s2p2: `Rastgele bir nokta her yere eşit olasılıkla düşer. Bu yüzden çemberin içine
    düşme olasılığı, çemberin karedeki payına eşittir:`,
  s2formula: `içeride &divide; toplam &nbsp;&asymp;&nbsp; &pi;/4
    &nbsp;&nbsp;&rArr;&nbsp;&nbsp;
    <strong>&pi; &nbsp;&asymp;&nbsp; 4 &times; içeride &divide; toplam</strong>`,
  s2p3: `Bütün numara bu, ve bir adı var: <strong>Monte Carlo yöntemi</strong>.
    İngilizce Wikipedia'nın ifadesiyle (çeviri): <q>Temel fikir, deterministik
    problemleri çözmek için rastgeleliği kullanmaktır.</q> Adı Monako'daki Monte Carlo
    Kumarhanesi'nden gelir: yöntemi geliştiren matematikçi Stanis&lstrok;aw Ulam, amcasının
    kumar alışkanlığından ilham almıştı. Bilim insanları bu yöntemi hava durumu
    modellerinden nükleer fiziğe kadar, kesin formüllerle çözülemeyecek kadar karmaşık
    problemlerde kullanır.`,
  source: `Kaynak: <a href="https://en.wikipedia.org/wiki/Monte_Carlo_method" target="_blank" rel="noopener">"Monte Carlo method", Wikipedia</a>
    (metin <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> lisansıyla kullanılabilir).`,

  s3Title: "Daha çok nokta neden işe yarar?",
  s3p1: `Her atış bu grafiğe bir nokta ekler: o ana kadar kaç nokta attığın ve bunların
    verdiği pi tahmini. Kesikli çizgi gerçek pi'dir. Yukarıdaki kaydırıcıyla daha büyük
    gruplar at ve noktaların nasıl yaklaştığını izle.`,
  s3p2: `Buna <strong>Büyük Sayılar Yasası</strong> denir: ne kadar çok rastgele örnek
    alırsan, ortalamaları gerçek değere o kadar yaklaşır. Her nokta, &pi;/4 &asymp; 0,785
    olasılıkla "içeride" gelen hileli bir yazı tura gibidir. İçeride kalanların oranı bir
    <em>örneklem oranıdır</em> ve istatistikte yayılımı şöyle hesaplanır:`,
  s3p3: `Burada <em>n</em> bir karekökün içinde. Yani hata 1/&radic;n gibi küçülür:
    tahmini <strong>10 kat</strong> daha doğru yapmak için <strong>100 kat</strong> daha
    fazla nokta gerekir. Grafikteki gölgeli bant, her nokta sayısı için tahminlerin
    %95'inin düşmesi beklenen bölgeyi gösterir. Ne kadar yavaş daraldığına dikkat et.`,

  s4Title: "Meydan okuma: iki ondalık için kaç nokta?",
  s4p1: `Pi'yi iki ondalık basamağa kadar doğru bulmak, 3,14159'a <strong>0,01</strong>'den
    daha yakın bir sonuç bulmak demektir. Sence bir kişinin bunu <em>çoğu zaman</em>
    başarması için kaç nokta gerekir? Önce bir tahmin yap.`,
  labelGuess: "Tahminim (nokta)",
  labelTrialDots: "Deneme başına nokta",
  labelTrials: "Deneme sayısı",
  runTrials: "Denemeleri başlat",
  hint: `Bir "deneme", bir kişinin o kadar nokta atıp tahminini not etmesidir. Grafik,
    bütün tahminlerin nereye düştüğünü gösterir. Yeşil bölge, pi'ye 0,01'den daha yakın
    olan alandır.`,
  mathSummary: "Cevabın arkasındaki matematiği göster",
  math1: `Tek bir tahminin yayılımı 4 &times; &radic;( p(1 &minus; p) / n ) formülüyle
    bulunur (p = &pi;/4). Bu da yaklaşık <strong>1,64 / &radic;n</strong> eder.`,
  math2: `Denemelerin yaklaşık yarısının 0,01 içinde kalması için kabaca
    <strong>12.000 nokta</strong> gerekir. %95'i için ise yaklaşık
    (1,96 &times; 1,64 / 0,01)&sup2; &asymp; <strong>100.000 nokta</strong> gerekir.
    Hem de sadece iki ondalık basamak için! Her yeni doğru basamak yaklaşık 100 kat daha
    fazla nokta ister.`,
  math3: `Bu çubuk grafik, AP Statistics dersinde <em>örneklem dağılımı</em> denen şeydir:
    aynı büyüklükteki birçok örneklemden hesaplanan bir istatistiğin dağılımı. Büyük
    örneklemler, gerçek değer etrafında daha dar bir dağılım verir.`,
  footer: "Hack Club Explorables Challenge için yapıldı.",

  // Placeholders and screen-reader labels
  guessPlaceholder: "ör. 1000",
  boardAria: "İçinde bir çember olan ve rastgele noktalarla dolu bir kare",
  chartAria: "Pi tahmininin nokta sayısına göre grafiği",
  histAria: "Birçok denemeden gelen pi tahminlerinin çubuk grafiği"
};
