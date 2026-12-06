/* =========================================================
   MAHPERA - Ödeme sayfası
   - Sepetteki ürünlerden sipariş özetini çıkarır
   - Kargo, ödeme yöntemi ve kupona göre toplamı hesaplar
   - Formu kontrol eder, siparişi onaylar ve teşekkür ekranı gösterir
   - Sipariş, admin paneli için tarayıcıda saklanır
   Kart bilgileri hiçbir yere gönderilmez ve kaydedilmez.
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
	"use strict";

	var KUPONLAR = { "MAHPERA10": 0.10, "HOSGELDIN20": 0.20 };
	var UCRETSIZ_SINIR = 500, STANDART = 49.90, HIZLI = 79.90, KAPIDA = 19.90;

	var form = document.getElementById("odeme-formu");
	var alan = document.getElementById("odeme-alani");

	function sepet() {
		return MH.sepetiOku().filter(function (s) { return MH.urunBul(s.id); });
	}

	if (!sepet().length) {
		alan.innerHTML = '<div class="mh-empty"><i class="fa fa-shopping-bag" aria-hidden="true"></i>' +
			"<h3>Sepetin boş görünüyor</h3><p>Ödeme yapabilmek için önce sepetine ürün eklemelisin.</p>" +
			'<a href="categories.html" class="btn-mahpera mt-3">Alışverişe başla</a></div>';
		return;
	}

	var kupon = "";
	try { kupon = localStorage.getItem("mahpera_kupon") || ""; } catch (h) {}
	if (!KUPONLAR[kupon]) kupon = "";

	function hesapla() {
		var araToplam = sepet().reduce(function (t, s) { return t + MH.urunBul(s.id).fiyat * s.adet; }, 0);
		var kuponIndirim = kupon ? araToplam * KUPONLAR[kupon] : 0;
		var indirimli = araToplam - kuponIndirim;
		var kargoTuru = form.kargo.value;
		var odeme = form.odeme.value;
		var kargo = kargoTuru === "hizli" ? HIZLI : kargoTuru === "magaza" ? 0 : (indirimli >= UCRETSIZ_SINIR ? 0 : STANDART);
		var havale = odeme === "havale" ? indirimli * 0.03 : 0;
		var kapida = odeme === "kapida" ? KAPIDA : 0;
		return { ara: araToplam, kupon: kuponIndirim, kargo: kargo, havale: havale, kapida: kapida,
			toplam: indirimli - havale + kargo + kapida, standartUcretsiz: indirimli >= UCRETSIZ_SINIR };
	}

	function ozetCiz() {
		var h = hesapla();
		document.getElementById("ozet-urunler").innerHTML = sepet().map(function (s) {
			var u = MH.urunBul(s.id);
			return '<div class="mh-mini-row"><span class="mh-mini-img"><img src="' + u.gorsel + '" alt=""><b>' + s.adet + "</b></span>" +
				"<span>" + u.ad + "<small>" + u.kategoriAdi + "</small></span><strong>" + MH.fiyat(u.fiyat * s.adet) + "</strong></div>";
		}).join("");
		document.getElementById("o-ara").textContent = MH.fiyat(h.ara);
		document.getElementById("o-kupon-satiri").style.display = kupon ? "" : "none";
		document.getElementById("o-kupon-ad").textContent = "Kupon (" + kupon + ")";
		document.getElementById("o-kupon").textContent = "−" + MH.fiyat(h.kupon);
		document.getElementById("o-havale-satiri").style.display = h.havale ? "" : "none";
		document.getElementById("o-havale").textContent = "−" + MH.fiyat(h.havale);
		document.getElementById("o-kargo").textContent = h.kargo ? MH.fiyat(h.kargo) : "Ücretsiz";
		document.getElementById("o-kapida-satiri").style.display = h.kapida ? "" : "none";
		document.getElementById("o-toplam").textContent = MH.fiyat(h.toplam);
		document.getElementById("kargo-standart-ucret").textContent = h.standartUcretsiz ? "Ücretsiz" : MH.fiyat(STANDART);
		document.getElementById("kart-alani").style.display = form.odeme.value === "kart" ? "" : "none";
	}

	form.addEventListener("change", ozetCiz);

	/* Hediye notu */
	var hediye = document.getElementById("hediye");
	var not = document.getElementById("o-not");
	hediye.addEventListener("change", function () {
		document.getElementById("hediye-alani").style.display = hediye.checked ? "" : "none";
	});
	not.addEventListener("input", function () {
		document.getElementById("not-sayac").textContent = not.value.length + " / 160";
	});

	/* Kart alanlarını otomatik biçimlendir */
	var kNo = document.getElementById("k-no"), kSkt = document.getElementById("k-skt"), kCvv = document.getElementById("k-cvv");
	kNo.addEventListener("input", function () {
		kNo.value = kNo.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
	});
	kSkt.addEventListener("input", function () {
		var v = kSkt.value.replace(/\D/g, "").slice(0, 4);
		kSkt.value = v.length > 2 ? v.slice(0, 2) + "/" + v.slice(2) : v;
	});
	kCvv.addEventListener("input", function () { kCvv.value = kCvv.value.replace(/\D/g, "").slice(0, 3); });

	function kartHatasi() {
		if (form.odeme.value !== "kart") return "";
		if (document.getElementById("k-ad").value.trim().length < 3) return "Kart üzerindeki ismi yaz.";
		if (kNo.value.replace(/\s/g, "").length !== 16) return "Kart numarası 16 haneli olmalı.";
		var p = kSkt.value.split("/");
		var ay = parseInt(p[0], 10), yil = parseInt(p[1], 10);
		if (!(ay >= 1 && ay <= 12) || !(yil >= 26)) return "Son kullanma tarihini AA/YY biçiminde ve geçerli bir tarih olarak yaz.";
		if (kCvv.value.length !== 3) return "CVV 3 haneli olmalı.";
		return "";
	}

	form.addEventListener("submit", function (e) {
		e.preventDefault();
		var hataKutusu = document.getElementById("odeme-hata");
		hataKutusu.innerHTML = "";

		if (!form.checkValidity()) {
			form.reportValidity();
			return;
		}
		var kh = kartHatasi();
		if (kh) {
			hataKutusu.innerHTML = '<p style="color:#9C6B6E;font-size:14px;margin:0"><i class="fa fa-exclamation-circle mr-1" aria-hidden="true"></i>' + kh + "</p>";
			return;
		}

		var h = hesapla();
		var siparis = {
			no: "MHP-" + Math.floor(10000 + Math.random() * 90000),
			tarih: new Date().toLocaleString("tr-TR"),
			musteri: form.ad.value.trim() + " " + form.soyad.value.trim(),
			eposta: form.eposta.value.trim(),
			il: form.il.value,
			urunler: sepet(),
			toplam: Math.round(h.toplam * 100) / 100,
			odeme: form.odeme.value,
			kargo: form.kargo.value,
			hediyeNotu: hediye.checked ? not.value.trim() : "",
			durum: "Hazırlanıyor"
		};
		try {
			var liste = JSON.parse(localStorage.getItem("mahpera_siparisler")) || [];
			liste.unshift(siparis);
			localStorage.setItem("mahpera_siparisler", JSON.stringify(liste));
			localStorage.removeItem("mahpera_sepet");
			localStorage.removeItem("mahpera_kupon");
		} catch (hata) {}
		MH.sepetAdedi && document.querySelectorAll("[data-cart-count]").forEach(function (r) { r.style.display = "none"; });

		var teslim = siparis.kargo === "magaza" ? "Umuttepe atölyemizden bugün teslim alabilirsin." :
			siparis.kargo === "hizli" ? "Siparişin yarın kapında olacak." : "Siparişin 1-3 iş günü içinde kapında olacak.";
		var havaleNotu = siparis.odeme === "havale" ? "<p>IBAN bilgisi <strong>" + siparis.eposta + "</strong> adresine gönderildi. Ödemen ulaştığında siparişin kargoya verilecek.</p>" : "";

		document.getElementById("adim-onay").className = "current";
		alan.innerHTML = '<div class="mh-thanks">' +
			'<span class="mh-thanks-icon"><i class="fa fa-check" aria-hidden="true"></i></span>' +
			'<span class="mh-eyebrow">siparişin alındı</span>' +
			"<h2>Teşekkürler " + form.ad.value.trim() + "!</h2>" +
			"<p>Sipariş numaran <strong>" + siparis.no + "</strong>. Sipariş özeti <strong>" + siparis.eposta + "</strong> adresine gönderildi. " + teslim + "</p>" +
			havaleNotu +
			'<div class="mh-thanks-items">' + siparis.urunler.map(function (s) {
				var u = MH.urunBul(s.id);
				return '<img src="' + u.gorsel + '" alt="' + u.ad + '" title="' + u.ad + '">';
			}).join("") + "</div>" +
			'<p class="mh-thanks-total">Ödenen tutar: <strong>' + MH.fiyat(siparis.toplam) + "</strong></p>" +
			'<div class="d-flex flex-wrap justify-content-center" style="gap:10px">' +
				'<a href="musteri-hizmetleri.html" class="btn-mahpera-outline">Siparişimi takip et</a>' +
				'<a href="stil-danismanligi.html?urun=' + siparis.urunler[0].id + '" class="btn-mahpera"><i class="fa fa-magic mr-2" aria-hidden="true"></i>Aldıklarımla kombin öner</a>' +
			"</div></div>";
		window.scrollTo({ top: 0, behavior: "smooth" });
	});

	ozetCiz();
});
