/* =========================================================
   MAHPERA - Sepet sayfası
   Sepetteki ürünleri listeler, adet değiştirme, silme,
   kupon (MAHPERA10 = %10 indirim) ve toplam hesaplama.
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
	"use strict";

	var UCRETSIZ_KARGO_SINIRI = 500;
	var KARGO_UCRETI = 49.90;
	var KUPONLAR = { "MAHPERA10": 0.10, "HOSGELDIN20": 0.20 };
	var kuponOrani = 0;

	var liste = document.getElementById("sepet-listesi");
	var ozet = document.getElementById("sepet-ozeti");

	function ciz() {
		var sepet = MH.sepetiOku().filter(function (s) { return MH.urunBul(s.id); });

		if (!sepet.length) {
			liste.innerHTML = '<div class="mh-empty"><i class="fa fa-shopping-bag" aria-hidden="true"></i>' +
				"<h3>Sepetin şimdilik boş</h3><p>Şallardan gözlüklere, sana yakışacak bir parça mutlaka vardır.</p>" +
				'<a href="categories.html" class="btn-mahpera mt-3">Alışverişe başla</a></div>';
			ozet.style.display = "none";
			return;
		}
		ozet.style.display = "";

		var araToplam = 0;
		liste.innerHTML = sepet.map(function (s) {
			var u = MH.urunBul(s.id);
			var satirToplam = u.fiyat * s.adet;
			araToplam += satirToplam;
			var link = "product.html?id=" + u.id;
			return '<div class="mh-cart-row">' +
				'<a href="' + link + '"><img src="' + u.gorsel + '" alt="' + u.ad + '"></a>' +
				'<div><span class="mh-card-cat">' + u.kategoriAdi + '</span><h3><a href="' + link + '">' + u.ad + '</a></h3><span class="mh-unit">Birim fiyat: ' + MH.fiyat(u.fiyat) + "</span></div>" +
				'<div class="mh-qty">' +
					'<button type="button" data-degis="' + u.id + '" data-yon="-1" aria-label="Adedi azalt">−</button>' +
					'<input type="number" value="' + s.adet + '" min="1" data-adet-gir="' + u.id + '" aria-label="' + u.ad + ' adedi">' +
					'<button type="button" data-degis="' + u.id + '" data-yon="1" aria-label="Adedi artır">+</button>' +
				"</div>" +
				'<div class="mh-line-total">' + MH.fiyat(satirToplam) + "</div>" +
				'<button type="button" class="mh-remove" data-sil="' + u.id + '" aria-label="' + u.ad + ' ürününü sepetten çıkar"><i class="fa fa-trash-o" aria-hidden="true"></i></button>' +
			"</div>";
		}).join("");

		var indirim = araToplam * kuponOrani;
		var kargo = (araToplam - indirim) >= UCRETSIZ_KARGO_SINIRI ? 0 : KARGO_UCRETI;
		var kalan = Math.max(0, UCRETSIZ_KARGO_SINIRI - (araToplam - indirim));
		var yuzde = Math.min(100, (araToplam - indirim) / UCRETSIZ_KARGO_SINIRI * 100);

		document.getElementById("ozet-ara").textContent = MH.fiyat(araToplam);
		document.getElementById("ozet-indirim-satiri").style.display = kuponOrani ? "" : "none";
		document.getElementById("ozet-indirim").textContent = "−" + MH.fiyat(indirim);
		document.getElementById("ozet-kargo").textContent = kargo ? MH.fiyat(kargo) : "Ücretsiz";
		document.getElementById("ozet-toplam").textContent = MH.fiyat(araToplam - indirim + kargo);
		document.getElementById("kargo-mesaji").innerHTML = kalan > 0 ?
			"Ücretsiz kargo için <strong>" + MH.fiyat(kalan) + "</strong> daha ekle" :
			'<i class="fa fa-check" aria-hidden="true"></i> Kargon ücretsiz!';
		document.getElementById("kargo-bar").style.width = yuzde + "%";
	}

	liste.addEventListener("click", function (e) {
		var deg = e.target.closest("[data-degis]");
		var sil = e.target.closest("[data-sil]");
		if (deg) {
			var id = deg.getAttribute("data-degis");
			var satir = MH.sepetiOku().filter(function (s) { return s.id === id; })[0];
			MH.adetDegistir(id, satir.adet + parseInt(deg.getAttribute("data-yon"), 10));
			ciz();
		}
		if (sil) {
			MH.sepettenCikar(sil.getAttribute("data-sil"));
			ciz();
		}
	});

	liste.addEventListener("change", function (e) {
		var kutu = e.target.closest("[data-adet-gir]");
		if (!kutu) return;
		MH.adetDegistir(kutu.getAttribute("data-adet-gir"), parseInt(kutu.value, 10) || 1);
		ciz();
	});

	document.getElementById("kupon-formu").addEventListener("submit", function (e) {
		e.preventDefault();
		var kod = document.getElementById("kupon").value.trim().toUpperCase();
		var mesaj = document.getElementById("kupon-mesaj");
		if (KUPONLAR[kod]) {
			kuponOrani = KUPONLAR[kod];
			try { localStorage.setItem("mahpera_kupon", kod); } catch (h) {}
			mesaj.style.color = "#6FA287";
			mesaj.textContent = kod + " uygulandı: %" + (kuponOrani * 100) + " indirim.";
		} else {
			kuponOrani = 0;
			try { localStorage.removeItem("mahpera_kupon"); } catch (h) {}
			mesaj.style.color = "#9C6B6E";
			mesaj.textContent = "Bu kupon kodu geçerli değil. MAHPERA10 kodunu deneyebilirsin.";
		}
		ciz();
	});

	/* Daha önce uygulanan kupon varsa hatırla */
	try {
		var kayitli = localStorage.getItem("mahpera_kupon");
		if (kayitli && KUPONLAR[kayitli]) {
			kuponOrani = KUPONLAR[kayitli];
			document.getElementById("kupon").value = kayitli;
			document.getElementById("kupon-mesaj").style.color = "#6FA287";
			document.getElementById("kupon-mesaj").textContent = kayitli + " uygulandı: %" + (kuponOrani * 100) + " indirim.";
		}
	} catch (h) {}

	ciz();
});
