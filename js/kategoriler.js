/* =========================================================
   MAHPERA - Kategoriler (ürün listesi) sayfası
   Adres örnekleri:
     categories.html              -> tüm ürünler
     categories.html?kat=gozluk   -> sadece gözlükler
     categories.html?ara=inci     -> içinde "inci" geçenler
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
	"use strict";

	var durum = {
		kat: MH.urlParam("kat") || "",
		ara: MH.urlParam("ara") || "",
		fiyat: "hepsi",
		sirala: "onerilen"
	};

	var izgara = document.getElementById("urun-izgarasi");
	var sayac = document.getElementById("sonuc-sayisi");
	var aramaKutusu = document.getElementById("arama");
	var siralama = document.getElementById("sirala");
	aramaKutusu.value = durum.ara;

	/* Sol menü: kategori listesi ve ürün sayıları */
	function kategoriListesi() {
		var html = '<li><a href="categories.html" data-kat="" class="' + (durum.kat === "" ? "active" : "") + '">Tüm Ürünler <span>' + MAHPERA_URUNLER.length + "</span></a></li>";
		Object.keys(MAHPERA_KATEGORILER).forEach(function (k) {
			var adet = MAHPERA_URUNLER.filter(function (u) { return u.kategori === k; }).length;
			html += '<li><a href="categories.html?kat=' + k + '" data-kat="' + k + '" class="' + (durum.kat === k ? "active" : "") + '">' +
				MAHPERA_KATEGORILER[k] + " <span>" + adet + "</span></a></li>";
		});
		document.getElementById("kategori-listesi").innerHTML = html;
	}

	/* Üst banttaki başlık */
	function baslikGuncelle() {
		var ad = durum.kat ? MAHPERA_KATEGORILER[durum.kat] : "Tüm Koleksiyon";
		document.getElementById("hero-baslik").textContent = ad;
		document.getElementById("hero-son").textContent = ad;
		document.title = ad + " | Mahpera Atelier";
	}

	function fiyatUygun(f) {
		switch (durum.fiyat) {
			case "0-300": return f < 300;
			case "300-500": return f >= 300 && f < 500;
			case "500-700": return f >= 500 && f < 700;
			case "700+": return f >= 700;
			default: return true;
		}
	}

	function ciz() {
		var aranan = durum.ara.toLocaleLowerCase("tr-TR");
		var liste = MAHPERA_URUNLER.filter(function (u) {
			return (!durum.kat || u.kategori === durum.kat) &&
				fiyatUygun(u.fiyat) &&
				(!aranan || (u.ad + " " + u.kategoriAdi + " " + u.kisaAciklama).toLocaleLowerCase("tr-TR").indexOf(aranan) > -1);
		});

		if (durum.sirala === "artan") liste.sort(function (a, b) { return a.fiyat - b.fiyat; });
		if (durum.sirala === "azalan") liste.sort(function (a, b) { return b.fiyat - a.fiyat; });
		if (durum.sirala === "populer") liste.sort(function (a, b) { return b.yorumSayisi - a.yorumSayisi; });

		sayac.textContent = liste.length + " ürün listeleniyor";

		if (!liste.length) {
			izgara.innerHTML = '<div class="col-12"><div class="mh-empty"><i class="fa fa-search" aria-hidden="true"></i>' +
				"<h3>Bu filtrelere uyan ürün bulamadık</h3><p>Fiyat aralığını genişletmeyi ya da farklı bir kelimeyle aramayı dene.</p></div></div>";
			return;
		}
		izgara.innerHTML = liste.map(function (u) {
			return '<div class="col-xl-4 col-6 mb-4">' + MH.kartHTML(u) + "</div>";
		}).join("");
	}

	/* Kategoriye tıklayınca sayfayı yenilemeden filtrele */
	document.getElementById("kategori-listesi").addEventListener("click", function (e) {
		var a = e.target.closest("a[data-kat]");
		if (!a) return;
		e.preventDefault();
		durum.kat = a.getAttribute("data-kat");
		history.replaceState(null, "", a.getAttribute("href"));
		kategoriListesi(); baslikGuncelle(); ciz();
	});

	document.querySelectorAll('input[name="fiyat"]').forEach(function (r) {
		r.addEventListener("change", function () { durum.fiyat = r.value; ciz(); });
	});
	siralama.addEventListener("change", function () { durum.sirala = siralama.value; ciz(); });
	aramaKutusu.addEventListener("input", function () { durum.ara = aramaKutusu.value.trim(); ciz(); });
	document.getElementById("arama-formu").addEventListener("submit", function (e) { e.preventDefault(); });

	kategoriListesi(); baslikGuncelle(); ciz();
});
