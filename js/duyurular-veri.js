/* =========================================================
   MAHPERA - DUYURU LİSTESİ (içerik yönetimi verisi)
   Ana sayfa en yeni 5 duyuruyu, duyurular.html hepsini
   (yeniden eskiye) gösterir. Admin panelinden eklenen
   duyurular tarayıcıda saklanır ve bu listeye eklenir.

   Bir duyurunun alanları:
     baslik, etiket, ozet, icerik, tarih (YYYY-AA-GG),
     kapak (resim yolu, isteğe bağlı),
     ekler: [{ ad, tur: "pdf" | "word" | "resim", url }]
   ========================================================= */
var MAHPERA_DUYURULAR_VARSAYILAN = [
	{
		id: "ipek-sal-serisi-2026",
		baslik: "2026 İpek Şal Serisi Yayında",
		etiket: "Yeni Koleksiyon",
		ozet: "Sonbahar-Kış sezonuna özel %100 saf ipek şallarımız atölyeden çıktı.",
		icerik: "Doğal ipek kumaştan üretilen şallarımız nefes alabilen yapısıyla her mevsim konfor sunar. İtalyan çini motiflerinden ilham alan yeni desenler, el rulosu kenar dikişleri ve mühürlü özel kutusuyla seni bekliyor. Koleksiyonun tamamını Şallar sayfasında inceleyebilirsin.",
		tarih: "2026-12-02",
		kapak: "images/sal_ipek.jpg",
		ekler: [{ ad: "Koleksiyon görseli", tur: "resim", url: "images/sal_ipek.jpg" }],
		link: "categories.html?kat=sal"
	},
	{
		id: "gozluk-sal-kombin-indirimi",
		baslik: "Gözlük & Şal Kombin İndirimi",
		etiket: "Kampanya",
		ozet: "Seçili güneş gözlüğü ve şal alımlarında sepette anında %20 indirim.",
		icerik: "Sepetine ekleyeceğin 1 adet güneş gözlüğü ve 1 adet şal, ödeme adımında otomatik olarak %20 indirimli hesaplanır. Kampanya 31 Aralık 2026'ya kadar geçerlidir ve stoklarla sınırlıdır. Tüm koşulları ekteki PDF'te bulabilirsin.",
		tarih: "2026-11-28",
		kapak: "images/sunglasses.jpg",
		ekler: [{ ad: "Kampanya_Kosullari.pdf", tur: "pdf", url: "dosyalar/Kampanya_Kosullari.pdf" }],
		link: "categories.html?kat=gozluk"
	},
	{
		id: "incili-altin-kaplama-takilar",
		baslik: "İncili ve Altın Kaplama Takılar",
		etiket: "El Yapımı",
		ozet: "El işçiliğiyle sınırlı sayıda hazırlanan zarif inci kolyeler stokta.",
		icerik: "Antialerjik kaplama ve gerçek tatlı su incileriyle tasarlanan serimiz kararma yapmaz. Her inci doğal olduğu için her kolye birbirinden biraz farklıdır; atölyemizde tek tek dizilir ve kalite kontrolünden geçer.",
		tarih: "2026-11-20",
		kapak: "images/kolye_inci.jpg",
		ekler: [],
		link: "categories.html?kat=inci"
	},
	{
		id: "500-tl-ucretsiz-kargo",
		baslik: "500 TL Üzeri Ücretsiz Kargo",
		etiket: "Kargo Fırsatı",
		ozet: "Tüm takı ve şal siparişlerinde hızlı ve sigortalı teslimat kapında.",
		icerik: "Yurt içi tüm siparişlerinde 500 TL ve üzeri alışverişte kargo bizden. Hafta içi saat 14:00'e kadar verilen siparişler aynı gün kargoya teslim edilir.",
		tarih: "2026-11-12",
		kapak: "",
		ekler: [],
		link: "categories.html"
	},
	{
		id: "hediye-paketi-kisisel-not",
		baslik: "Hediye Paketi & Kişisel Not",
		etiket: "Özel Paketleme",
		ozet: "Sevdiklerine göndereceğin siparişlerde zarif kutu ve el yazısı not ücretsiz.",
		icerik: "Ödeme sayfasındaki Hediye Paketi alanına notunu yazman yeterli; ekibimiz notunu el yazısıyla karta yazar ve mühürlü kutuya ekler. Ne yazacağını bilemiyorsan ekteki Word şablonundaki örnek notlara göz atabilirsin.",
		tarih: "2026-11-03",
		kapak: "",
		ekler: [{ ad: "Hediye_Notu_Sablonu.docx", tur: "word", url: "dosyalar/Hediye_Notu_Sablonu.docx" }],
		link: "checkout.html"
	},
	{
		id: "stil-asistani-yayinda",
		baslik: "Akıllı Stil Asistanı Yayında",
		etiket: "Yenilik",
		ozet: "Aldığın parçayla neyi kombinleyeceğini artık stil asistanımıza sorabilirsin.",
		icerik: "Stil Danışmanlığı birimimizin hazırladığı akıllı asistan, seçtiğin ürünü, gideceğin ortamı ve tarzını değerlendirip sana görsellerle bir kombin panosu hazırlıyor.",
		tarih: "2026-10-24",
		kapak: "images/kupe_halka.jpg",
		ekler: [],
		link: "stil-danismanligi.html"
	},
	{
		id: "atolye-ziyaret-gunleri",
		baslik: "Atölye Ziyaret Günleri Başlıyor",
		etiket: "Etkinlik",
		ozet: "Her cumartesi atölyemizde ipek şal ve inci dizim atölyelerine katılabilirsin.",
		icerik: "Tasarım Atölyemizi her cumartesi ziyaretçilere açıyoruz. Seans tarihleri ve konuları ekteki programda yer alıyor; kontenjan her seans için 8 kişiyle sınırlı.",
		tarih: "2026-10-10",
		kapak: "images/sal2.jpg",
		ekler: [{ ad: "Atolye_Ziyaret_Programi.pdf", tur: "pdf", url: "dosyalar/Atolye_Ziyaret_Programi.pdf" }],
		link: "tasarim-atolyesi.html"
	}
];

/* Varsayılan liste + admin panelinden eklenenler - silinenler, yeniden eskiye */
function mahperaDuyurulari() {
	var ek = [], silinen = [];
	try {
		ek = JSON.parse(localStorage.getItem("mahpera_duyurular_ek")) || [];
		silinen = JSON.parse(localStorage.getItem("mahpera_duyurular_silinen")) || [];
	} catch (e) { /* saklama yoksa varsayılanlar */ }
	return MAHPERA_DUYURULAR_VARSAYILAN.concat(ek)
		.filter(function (d) { return silinen.indexOf(d.id) === -1; })
		.sort(function (a, b) { return b.tarih.localeCompare(a.tarih); });
}
