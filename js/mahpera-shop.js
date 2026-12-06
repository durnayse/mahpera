/* =========================================================
   MAHPERA - Mağaza yardımcıları
   - Fiyat biçimlendirme (649,90 TL)
   - Sepet (tarayıcının localStorage alanında tutulur)
   - Ürün kartı oluşturma, yıldızlar, bildirim (toast)
   Tüm sayfalarda urunler.js'ten SONRA yüklenir.
   ========================================================= */
var MH = (function () {
	"use strict";

	var SEPET_ANAHTARI = "mahpera_sepet";

	function fiyat(n) {
		return Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
	}

	function urunBul(id) {
		for (var i = 0; i < MAHPERA_URUNLER.length; i++) {
			if (MAHPERA_URUNLER[i].id === id) return MAHPERA_URUNLER[i];
		}
		return null;
	}

	function urlParam(ad) {
		return new URLSearchParams(window.location.search).get(ad);
	}

	function yildiz(puan) {
		var s = "";
		for (var i = 1; i <= 5; i++) {
			s += '<i class="fa ' + (i <= puan ? "fa-star" : "fa-star-o") + '" aria-hidden="true"></i>';
		}
		return '<span class="mh-stars" aria-label="5 üzerinden ' + puan + ' puan">' + s + "</span>";
	}

	/* ---------- Sepet ---------- */
	function sepetiOku() {
		try {
			return JSON.parse(localStorage.getItem(SEPET_ANAHTARI)) || [];
		} catch (e) {
			return [];
		}
	}

	function sepetiYaz(sepet) {
		try {
			localStorage.setItem(SEPET_ANAHTARI, JSON.stringify(sepet));
		} catch (e) { /* tarayıcı izin vermezse sessizce geç */ }
		rozetGuncelle();
	}

	function sepeteEkle(id, adet) {
		adet = adet || 1;
		var sepet = sepetiOku();
		var satir = null;
		for (var i = 0; i < sepet.length; i++) {
			if (sepet[i].id === id) satir = sepet[i];
		}
		if (satir) {
			satir.adet += adet;
		} else {
			sepet.push({ id: id, adet: adet });
		}
		sepetiYaz(sepet);
		var u = urunBul(id);
		bildir('<i class="fa fa-check-circle" aria-hidden="true"></i> <strong>' + (u ? u.ad : "Ürün") + "</strong> sepetine eklendi. <a href=\"cart.html\">Sepete git</a>");
	}

	function adetDegistir(id, adet) {
		var sepet = sepetiOku().map(function (s) {
			if (s.id === id) s.adet = Math.max(1, adet);
			return s;
		});
		sepetiYaz(sepet);
	}

	function sepettenCikar(id) {
		sepetiYaz(sepetiOku().filter(function (s) { return s.id !== id; }));
	}

	function sepetAdedi() {
		return sepetiOku().reduce(function (t, s) { return t + s.adet; }, 0);
	}

	function rozetGuncelle() {
		var n = sepetAdedi();
		var rozetler = document.querySelectorAll("[data-cart-count]");
		for (var i = 0; i < rozetler.length; i++) {
			rozetler[i].textContent = n;
			rozetler[i].style.display = n > 0 ? "flex" : "none";
		}
	}

	/* ---------- Bildirim (toast) ---------- */
	function bildir(html) {
		var kutu = document.getElementById("mh-toast");
		if (!kutu) {
			kutu = document.createElement("div");
			kutu.id = "mh-toast";
			kutu.setAttribute("role", "status");
			kutu.setAttribute("aria-live", "polite");
			document.body.appendChild(kutu);
		}
		kutu.innerHTML = html;
		kutu.classList.add("show");
		clearTimeout(kutu._t);
		kutu._t = setTimeout(function () { kutu.classList.remove("show"); }, 3200);
	}

	/* ---------- Ürün kartı ---------- */
	function kartHTML(u) {
		var link = "product.html?id=" + encodeURIComponent(u.id);
		var rozet = u.rozet ? '<span class="mh-card-badge' + (u.rozet === "İndirim" ? " sale" : "") + '">' + u.rozet + "</span>" : "";
		var eski = u.eskiFiyat ? '<span class="mh-old-price">' + fiyat(u.eskiFiyat) + "</span>" : "";
		return '' +
			'<article class="mh-card">' +
				'<a href="' + link + '" class="mh-card-img" aria-label="' + u.ad + ' ürün detayı">' +
					rozet +
					'<img src="' + u.gorsel + '" alt="' + u.ad + '" loading="lazy">' +
					'<img src="' + u.gorseller[1] + '" alt="" class="mh-card-img-hover" loading="lazy" aria-hidden="true">' +
				'</a>' +
				'<div class="mh-card-body">' +
					'<span class="mh-card-cat">' + u.kategoriAdi + '</span>' +
					'<h3 class="mh-card-title"><a href="' + link + '">' + u.ad + '</a></h3>' +
					'<div class="mh-card-price">' + fiyat(u.fiyat) + eski + '</div>' +
					'<button type="button" class="mh-card-add" data-sepete-ekle="' + u.id + '"><i class="fa fa-shopping-bag" aria-hidden="true"></i> Sepete Ekle</button>' +
				'</div>' +
			'</article>';
	}

	/* "Sepete Ekle" butonları (sayfa sonradan çizse bile çalışır) */
	document.addEventListener("click", function (e) {
		var btn = e.target.closest ? e.target.closest("[data-sepete-ekle]") : null;
		if (!btn) return;
		e.preventDefault();
		var adetKutusu = document.getElementById(btn.getAttribute("data-adet-kutusu") || "");
		var adet = adetKutusu ? parseInt(adetKutusu.value, 10) || 1 : 1;
		sepeteEkle(btn.getAttribute("data-sepete-ekle"), adet);
	});

	document.addEventListener("DOMContentLoaded", function () {
		rozetGuncelle();

		/* Ana sayfa vitrini: data-vitrin alanına vitrin ürünlerini çiz */
		var vitrin = document.querySelector("[data-vitrin]");
		if (vitrin) {
			vitrin.innerHTML = MAHPERA_URUNLER.filter(function (u) { return u.vitrin; })
				.map(function (u) { return '<div class="col-lg-3 col-md-4 col-6 mb-4">' + kartHTML(u) + "</div>"; })
				.join("");
		}
	});

	return {
		fiyat: fiyat, urunBul: urunBul, urlParam: urlParam, yildiz: yildiz,
		sepetiOku: sepetiOku, sepeteEkle: sepeteEkle, adetDegistir: adetDegistir,
		sepettenCikar: sepettenCikar, sepetAdedi: sepetAdedi, kartHTML: kartHTML, bildir: bildir
	};
})();
