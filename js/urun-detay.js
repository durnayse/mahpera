/* =========================================================
   MAHPERA - Ürün detay sayfası
   Adres çubuğundaki ?id=... değerine göre ürünü urunler.js
   listesinden bulur ve sayfaya yerleştirir.
   Örnek: product.html?id=italyan-desenli-ipek-sal
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
	"use strict";

	var alan = document.getElementById("urun-detay");
	var id = MH.urlParam("id") || MAHPERA_URUNLER[0].id;
	var u = MH.urunBul(id);

	if (!u) {
		alan.innerHTML = '<div class="mh-empty"><i class="fa fa-search" aria-hidden="true"></i>' +
			"<h2>Ürün bulunamadı</h2><p>Aradığın ürün kaldırılmış ya da adresi değişmiş olabilir.</p>" +
			'<a href="categories.html" class="btn-mahpera mt-3">Tüm ürünlere göz at</a></div>';
		return;
	}

	/* Sayfa başlığı ve üst bant */
	document.title = u.ad + " | Mahpera Atelier";
	document.getElementById("hero-baslik").textContent = u.ad;
	document.getElementById("hero-kategori").innerHTML =
		'<a href="categories.html?kat=' + u.kategori + '">' + u.kategoriAdi + "</a>";

	var eski = u.eskiFiyat ? '<span class="mh-old-price">' + MH.fiyat(u.eskiFiyat) + "</span>" : "";
	var indirim = u.eskiFiyat ? ' <span class="mh-card-badge sale" style="position:static;margin-left:8px">%' +
		Math.round((1 - u.fiyat / u.eskiFiyat) * 100) + " indirim</span>" : "";
	var stokSinifi = u.stok <= 5 ? "mh-stock low" : "mh-stock";
	var stokYazi = u.stok <= 5 ? "Son " + u.stok + " ürün, tükenmeden yakala" : "Stokta var, 1-2 iş gününde kargoda";

	var kucukGorseller = u.gorseller.map(function (g, i) {
		return '<button type="button" class="' + (i === 0 ? "active" : "") + '" data-gorsel="' + g + '" aria-label="' + (i + 1) + '. görseli göster">' +
			'<img src="' + g + '" alt=""></button>';
	}).join("");

	var ciplar = u.ozellikler.slice(0, 3).map(function (o) {
		return '<span class="mh-chip"><strong>' + o[0] + ":</strong> " + o[1] + "</span>";
	}).join("");

	var ozellikTablosu = u.ozellikler.map(function (o) {
		return "<tr><th>" + o[0] + "</th><td>" + o[1] + "</td></tr>";
	}).join("");

	alan.innerHTML = '' +
	'<div class="row">' +
		/* Sol: galeri */
		'<div class="col-lg-6 mb-5">' +
			'<div class="mh-gallery-main"><img id="ana-gorsel" src="' + u.gorseller[0] + '" alt="' + u.ad + '"></div>' +
			'<div class="mh-thumbs">' + kucukGorseller + "</div>" +
		"</div>" +
		/* Sağ: bilgiler */
		'<div class="col-lg-6 pl-lg-5">' +
			'<span class="mh-eyebrow">' + u.kategoriAdi + (u.rozet ? " · " + u.rozet : "") + "</span>" +
			'<h2 class="mh-detail-title">' + u.ad + "</h2>" +
			'<div class="mh-detail-rating">' + MH.yildiz(u.puan) + "<span>" + u.yorumSayisi + " değerlendirme</span></div>" +
			'<div class="mh-detail-price">' + MH.fiyat(u.fiyat) + eski + indirim + "</div>" +
			'<p class="mh-detail-short">' + u.kisaAciklama + "</p>" +
			'<div class="mh-chips">' + ciplar + "</div>" +
			'<div class="' + stokSinifi + '"><i class="fa fa-circle" aria-hidden="true"></i>' + stokYazi + "</div>" +
			'<div class="mh-buy">' +
				'<div class="mh-qty">' +
					'<button type="button" data-adet="-1" aria-label="Adedi azalt">−</button>' +
					'<input type="number" id="adet" value="1" min="1" max="' + u.stok + '" aria-label="Adet">' +
					'<button type="button" data-adet="1" aria-label="Adedi artır">+</button>' +
				"</div>" +
				'<button type="button" class="btn-mahpera" data-sepete-ekle="' + u.id + '" data-adet-kutusu="adet"><i class="fa fa-shopping-bag mr-2" aria-hidden="true"></i>Sepete Ekle</button>' +
				'<button type="button" class="mh-fav" id="fav" aria-label="Favorilere ekle"><i class="fa fa-heart-o" aria-hidden="true"></i></button>' +
			"</div>" +
			'<a href="stil-danismanligi.html?urun=' + u.id + '" class="mh-style-link"><i class="fa fa-magic" aria-hidden="true"></i> Bu ürünle ne giyilir? Stil asistanına sor</a>' +
			'<ul class="mh-perks">' +
				'<li><i class="fa fa-truck" aria-hidden="true"></i>500 TL ve üzeri siparişlerde ücretsiz kargo</li>' +
				'<li><i class="fa fa-gift" aria-hidden="true"></i>Mühürlü Mahpera kutusu ve el yazısı not hediye</li>' +
				'<li><i class="fa fa-refresh" aria-hidden="true"></i>14 gün içinde ücretsiz iade</li>' +
				'<li><i class="fa fa-lock" aria-hidden="true"></i>256-bit SSL ile güvenli ödeme</li>' +
			"</ul>" +
		"</div>" +
	"</div>" +

	/* Sekmeler */
	'<div class="mt-5">' +
		'<ul class="nav mh-tabs" role="tablist">' +
			'<li class="nav-item"><a class="nav-link active" data-toggle="tab" href="#tab-aciklama" role="tab">Açıklama</a></li>' +
			'<li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tab-ozellik" role="tab">Özellikler</a></li>' +
			'<li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tab-kargo" role="tab">Kargo &amp; İade</a></li>' +
			'<li class="nav-item"><a class="nav-link" data-toggle="tab" href="#tab-yorum" role="tab">Yorumlar (' + u.yorumSayisi + ")</a></li>" +
		"</ul>" +
		'<div class="tab-content">' +
			'<div class="tab-pane fade show active mh-tab-body" id="tab-aciklama" role="tabpanel"><p>' + u.aciklama + "</p></div>" +
			'<div class="tab-pane fade mh-tab-body" id="tab-ozellik" role="tabpanel"><table class="mh-spec">' + ozellikTablosu + "</table></div>" +
			'<div class="tab-pane fade mh-tab-body" id="tab-kargo" role="tabpanel">' +
				"<p>Siparişlerin hafta içi saat 14:00'e kadar verildiğinde aynı gün kargoya teslim edilir. Teslimat Türkiye'nin 81 iline 1-3 iş günü sürer.</p>" +
				"<p>500 TL ve üzeri siparişlerde kargo ücretsizdir; altındaki siparişlerde kargo ücreti 49,90 TL'dir. Ürünü teslim aldıktan sonra 14 gün içinde, kullanılmamış ve kutusunda olması şartıyla ücretsiz iade edebilirsin.</p>" +
			"</div>" +
			'<div class="tab-pane fade mh-tab-body" id="tab-yorum" role="tabpanel">' +
				'<div class="mh-review"><div class="mh-review-head"><strong>Zeynep K.</strong>' + MH.yildiz(5) + "</div><p class=\"m-0\">Fotoğraftakinden bile güzel geldi. Kutusu ve el yazısı not çok tatlı bir detay.</p></div>" +
				'<div class="mh-review"><div class="mh-review-head"><strong>Elif D.</strong>' + MH.yildiz(Math.max(4, u.puan)) + "</div><p class=\"m-0\">Kalitesi çok iyi, kargo da hızlıydı. Arkadaşıma da hediye olarak aldım.</p></div>" +
			"</div>" +
		"</div>" +
	"</div>";

	/* Galeri: küçük görsele tıklayınca büyük görsel değişsin */
	var ana = document.getElementById("ana-gorsel");
	alan.querySelectorAll(".mh-thumbs button").forEach(function (btn) {
		btn.addEventListener("click", function () {
			alan.querySelectorAll(".mh-thumbs button").forEach(function (b) { b.classList.remove("active"); });
			btn.classList.add("active");
			ana.style.opacity = 0;
			setTimeout(function () { ana.src = btn.getAttribute("data-gorsel"); ana.style.opacity = 1; }, 150);
		});
	});

	/* Büyük görselde fareyle gezince o noktaya yakınlaş */
	var kutu = alan.querySelector(".mh-gallery-main");
	kutu.addEventListener("mousemove", function (e) {
		var r = kutu.getBoundingClientRect();
		ana.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + "% " + ((e.clientY - r.top) / r.height * 100) + "%";
	});

	/* Adet artır / azalt */
	var adet = document.getElementById("adet");
	alan.querySelectorAll("[data-adet]").forEach(function (btn) {
		btn.addEventListener("click", function () {
			var yeni = (parseInt(adet.value, 10) || 1) + parseInt(btn.getAttribute("data-adet"), 10);
			adet.value = Math.min(u.stok, Math.max(1, yeni));
		});
	});

	/* Favori kalbi */
	var fav = document.getElementById("fav");
	fav.addEventListener("click", function () {
		fav.classList.toggle("active");
		fav.innerHTML = fav.classList.contains("active") ? '<i class="fa fa-heart" aria-hidden="true"></i>' : '<i class="fa fa-heart-o" aria-hidden="true"></i>';
		MH.bildir(fav.classList.contains("active") ? '<i class="fa fa-heart" aria-hidden="true"></i> Favorilerine eklendi.' : "Favorilerinden çıkarıldı.");
	});

	/* Benzer ürünler: aynı kategoriden en fazla 4 ürün */
	var benzer = MAHPERA_URUNLER.filter(function (x) { return x.kategori === u.kategori && x.id !== u.id; });
	if (benzer.length < 4) {
		benzer = benzer.concat(MAHPERA_URUNLER.filter(function (x) { return x.kategori !== u.kategori && x.vitrin; }));
	}
	document.getElementById("benzer-urunler").innerHTML = benzer.slice(0, 4).map(function (x) {
		return '<div class="col-lg-3 col-md-4 col-6 mb-4">' + MH.kartHTML(x) + "</div>";
	}).join("");
});
