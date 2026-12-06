/* =========================================================
   MAHPERA - Akıllı Stil Asistanı (Stil Danışmanlığı birimi)

   Nasıl çalışır?
   1) Müşteri bir ürün seçer (ya da sepetindeki ürün otomatik gelir),
      ortamı ve tarzını seçer. İsterse kendi cümlesiyle de anlatabilir:
      "Cumartesi düğüne gideceğim, inci kolyem var" gibi.
   2) Asistan cümledeki anahtar kelimelerden ortamı, tarzı ve ürünü çıkarır.
   3) Diğer kategorilerdeki her ürüne bir "uyum puanı" verir:
        + tarz eşleşmesi, + ortam eşleşmesi, + renk tonu uyumu
   4) Her kategoriden en yüksek puanlı parçayı seçer, kombin panosunu
      görsellerle çizer ve bir stil danışmanı gibi açıklama yazar.
   Sunucu ya da API anahtarı gerektirmez, tamamen tarayıcıda çalışır.
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
	"use strict";

	var ORTAM = { gunluk: "Günlük", is: "İş / Ofis", davet: "Davet / Akşam", tatil: "Tatil" };
	var STIL = { klasik: "Klasik", romantik: "Romantik", minimal: "Minimal", retro: "Retro / Vintage", iddiali: "İddialı" };

	var GIRIS = {
		gunluk: "Gün boyu rahat ama özenli görünmen için",
		is: "Ofiste sade ve güven veren bir şıklık için",
		davet: "Akşam davetinde göz alıcı ama zarif bir görünüm için",
		tatil: "Tatilde ferah, güneşli ve fotoğraf dostu bir stil için"
	};
	var STIL_SIFAT = {
		klasik: "zamansız", romantik: "yumuşak ve feminen", minimal: "sade ve temiz çizgili",
		retro: "vintage esintili", iddiali: "dikkat çekici"
	};
	var KIYAFET = {
		gunluk: { sicak: "bej bir triko, açık mavi jean ve beyaz sneaker", notr: "beyaz bir tişört, düz kesim siyah pantolon ve loafer", soguk: "gri bir sweatshirt, koyu jean ve beyaz sneaker" },
		is: { sicak: "krem bir gömlek, camel kumaş pantolon ve nude stiletto", notr: "beyaz bir gömlek, siyah blazer ve kalem etek", soguk: "buz mavisi bir bluz, lacivert takım ve ince topuklu ayakkabı" },
		davet: { sicak: "şampanya rengi saten bir elbise ve gold sandalet", notr: "küçük siyah bir elbise ve ince bantlı topuklu ayakkabı", soguk: "lacivert kadife bir elbise ve gümüş tonlu stiletto" },
		tatil: { sicak: "keten bir gömlek elbise, hasır çanta ve kahve sandalet", notr: "beyaz keten bir set ve deri sandalet", soguk: "mavi çizgili bir elbise ve beyaz espadril" }
	};
	var ROL = {
		gozluk: function (u, s) { return "<strong>" + u.ad + "</strong> yüzünü çerçeveleyerek kombine " + STIL_SIFAT[s] + " bir karakter katıyor."; },
		sal: function (u) { return "<strong>" + u.ad + "</strong> parçasını omzuna atabilir ya da boynuna gevşek bir düğümle bağlayabilirsin; " + u.renk + " tonları bütünü yumuşatıyor."; },
		taki: function (u) { return "<strong>" + u.ad + "</strong> ışığı yakalayarak görünümü tamamlıyor."; },
		inci: function (u) { return "<strong>" + u.ad + "</strong> yaka çizgisine zarif bir ışıltı veriyor."; }
	};
	var IPUCU = {
		klasik: "Klasik kombinlerde tek bir odak parçası seç; diğerleri ona eşlik etsin.",
		romantik: "Romantik stilde yumuşak dokular ve pudra tonları en güzel sonucu verir; saçını gevşek bırakmayı dene.",
		minimal: "Minimal görünümde metal tonlarını tek renkte tutmak (hepsi gold ya da hepsi gümüş) bütünlük sağlar.",
		retro: "Retro bir kombinde gözlüğü saç bandı gibi kullanılan bir fularla eşleştirmek 60'lar havasını tamamlar.",
		iddiali: "İddialı parçalar kullanırken kıyafeti sade tut; ışık takılarda ve gözlükte olsun."
	};

	/* Cümleden anlam çıkarma için anahtar kelimeler */
	var KELIME = {
		ortam: {
			davet: ["düğün", "nişan", "davet", "akşam", "gece", "parti", "kına", "mezuniyet", "yemek"],
			is: ["ofis", "iş", "toplantı", "mülakat", "staj", "sunum"],
			tatil: ["tatil", "plaj", "deniz", "yaz", "bodrum", "havuz", "gezi"],
			gunluk: ["günlük", "kahve", "okul", "kampüs", "gezme", "alışveriş", "hafta sonu", "brunch"]
		},
		stil: {
			romantik: ["romantik", "sevgili", "date", "buluşma", "feminen", "pembe"],
			minimal: ["sade", "minimal", "basit", "abartısız"],
			retro: ["vintage", "retro", "90", "80", "eski usul", "nostaljik"],
			klasik: ["klasik", "şık", "zamansız", "zarif"],
			iddiali: ["iddialı", "dikkat", "parlak", "göz alıcı", "cesur"]
		},
		kategori: {
			inci: ["inci"],
			gozluk: ["gözlük", "güneş gözlüğü"],
			sal: ["şal", "fular", "eşarp"],
			taki: ["küpe", "yüzük", "bileklik", "zincir", "takı"]
		}
	};

	var secilenId = MH.urlParam("urun") || "";
	var denemeSayisi = 0;

	/* ---------- 1) Ürün seçici şeridi ---------- */
	function seciciCiz() {
		var sepettekiler = MH.sepetiOku().map(function (s) { return s.id; });
		var sirali = MAHPERA_URUNLER.slice().sort(function (a, b) {
			return (sepettekiler.indexOf(b.id) > -1) - (sepettekiler.indexOf(a.id) > -1);
		});
		if (!secilenId && sepettekiler.length) secilenId = sepettekiler[0];
		sirali.sort(function (a, b) { return (b.id === secilenId) - (a.id === secilenId); });
		document.getElementById("urun-secici").innerHTML = sirali.map(function (u) {
			var sepette = sepettekiler.indexOf(u.id) > -1 ? '<span class="mh-pick-tag">Sepetinde</span>' : "";
			return '<button type="button" class="mh-pick' + (u.id === secilenId ? " active" : "") + '" data-sec="' + u.id + '" aria-pressed="' + (u.id === secilenId) + '">' +
				sepette + '<img src="' + u.gorsel + '" alt=""><span>' + u.ad + "</span></button>";
		}).join("");
	}

	document.getElementById("urun-secici").addEventListener("click", function (e) {
		var b = e.target.closest("[data-sec]");
		if (!b) return;
		secilenId = secilenId === b.getAttribute("data-sec") ? "" : b.getAttribute("data-sec");
		seciciCiz();
	});

	/* ---------- 2) Serbest metni yorumla ---------- */
	function metniYorumla(metin) {
		metin = metin.toLocaleLowerCase("tr-TR");
		var sonuc = {};
		Object.keys(KELIME).forEach(function (tur) {
			Object.keys(KELIME[tur]).forEach(function (deger) {
				if (!sonuc[tur] && KELIME[tur][deger].some(function (k) { return metin.indexOf(k) > -1; })) sonuc[tur] = deger;
			});
		});
		return sonuc;
	}

	/* ---------- 3) Uyum puanı ve kombin seçimi ---------- */
	function tonUyumu(a, b) {
		if (a === b) return 2;
		if (a === "notr" || b === "notr") return 1;
		return -1;
	}

	function kombinBul(baz, ortam, stil, tohum) {
		var kategoriler = Object.keys(MAHPERA_KATEGORILER).filter(function (k) { return k !== baz.kategori; });
		var parcalar = kategoriler.map(function (kat) {
			var adaylar = MAHPERA_URUNLER.filter(function (u) { return u.kategori === kat; }).map(function (u) {
				var puan = (u.stil.indexOf(stil) > -1 ? 4 : 0) +
					u.stil.filter(function (s) { return baz.stil.indexOf(s) > -1; }).length * 1.5 +
					(u.ortam.indexOf(ortam) > -1 ? 3 : 0) +
					tonUyumu(u.ton, baz.ton) * 1.2 +
					0;
				return { urun: u, puan: puan };
			}).sort(function (a, b) { return b.puan - a.puan; });
			/* "Başka öneri"ye her basışta en uyumlu ilk 3 aday arasında sırayla geçer */
			return adaylar[tohum % Math.min(3, adaylar.length)];
		});
		return parcalar;
	}

	/* ---------- 4) Sonucu çiz ---------- */
	function sonucCiz(baz, ortam, stil, parcalar, anlasilan) {
		var hepsi = [baz].concat(parcalar.map(function (p) { return p.urun; }));
		var toplam = hepsi.reduce(function (t, u) { return t + u.fiyat; }, 0);
		var uyum = Math.min(98, Math.round(72 + parcalar.reduce(function (t, p) { return t + p.puan; }, 0) / parcalar.length * 2.2));

		var pano = '<div class="mh-board">' +
			'<a href="product.html?id=' + baz.id + '" class="mh-board-main"><img src="' + baz.gorsel + '" alt="' + baz.ad + '"><span>Senin seçimin · ' + baz.ad + "</span></a>" +
			'<div class="mh-board-side">' + parcalar.map(function (p) {
				return '<a href="product.html?id=' + p.urun.id + '" class="mh-board-item"><img src="' + p.urun.gorsel + '" alt="' + p.urun.ad + '"><span>' + p.urun.kategoriAdi + "</span></a>";
			}).join("") + "</div></div>";

		var tonCumlesi = baz.ton === "sicak" ? "Sıcak tonlu parçalar seçtim; gold ve karamel tonları birbirini tamamlıyor." :
			baz.ton === "soguk" ? "Seçtiğin parçanın soğuk tonunu dengelemek için nötr ve inci tonlu parçalar ekledim." :
			"Nötr tonlu seçimin sayesinde parçalar birbirini bastırmadan uyum içinde duruyor.";

		var metin = "<p>" + GIRIS[ortam] + ", <strong>" + baz.ad + "</strong> parçanı " + STIL_SIFAT[stil] + " bir kombinin merkezine koydum.</p>" +
			"<ul>" + parcalar.map(function (p) { return "<li>" + ROL[p.urun.kategori](p.urun, stil) + "</li>"; }).join("") + "</ul>" +
			"<p>" + tonCumlesi + "</p>" +
			'<p><i class="fa fa-female mr-2" aria-hidden="true"></i><strong>Kıyafet önerisi:</strong> ' + KIYAFET[ortam][baz.ton] + ".</p>" +
			'<p class="mh-tip"><i class="fa fa-lightbulb-o mr-2" aria-hidden="true"></i>' + IPUCU[stil] + "</p>";

		var anlasilanHTML = anlasilan.length ? '<div class="mh-understood"><span>Anladığım kadarıyla:</span>' + anlasilan.map(function (a) { return '<span class="mh-chip">' + a + "</span>"; }).join("") + "</div>" : "";

		document.getElementById("asistan-sonuc").innerHTML =
			'<div class="mh-ai-result">' +
				'<div class="mh-ai-head"><span class="mh-ai-avatar"><i class="fa fa-magic" aria-hidden="true"></i></span><div><strong>Mahpera Stil Asistanı</strong><small>' + ORTAM[ortam] + " · " + STIL[stil] + "</small></div>" +
				'<span class="mh-match">Uyum %' + uyum + "</span></div>" +
				anlasilanHTML +
				'<div class="row align-items-center">' +
					'<div class="col-lg-6 mb-4">' + pano + "</div>" +
					'<div class="col-lg-6 mb-4"><div class="mh-ai-text" id="ai-metin"></div>' +
						'<div class="mh-ai-total">Kombin toplamı: <strong>' + MH.fiyat(toplam) + "</strong></div>" +
						'<div class="d-flex flex-wrap" style="gap:10px">' +
							'<button type="button" class="btn-mahpera" id="kombin-sepete"><i class="fa fa-shopping-bag mr-2" aria-hidden="true"></i>Kombini sepete ekle</button>' +
							'<button type="button" class="btn-mahpera-outline" id="baska-oneri"><i class="fa fa-refresh mr-2" aria-hidden="true"></i>Başka öneri</button>' +
						"</div>" +
					"</div>" +
				"</div>" +
			"</div>";

		yaziyla(document.getElementById("ai-metin"), metin);

		document.getElementById("kombin-sepete").addEventListener("click", function () {
			parcalar.forEach(function (p) {
				var sepette = MH.sepetiOku().some(function (s) { return s.id === p.urun.id; });
				if (!sepette) MH.sepeteEkle(p.urun.id, 1);
			});
			if (!MH.sepetiOku().some(function (s) { return s.id === baz.id; })) MH.sepeteEkle(baz.id, 1);
			MH.bildir('<i class="fa fa-check-circle" aria-hidden="true"></i> Kombindeki parçalar sepetine eklendi. <a href="cart.html">Sepete git</a>');
		});
		document.getElementById("baska-oneri").addEventListener("click", function () {
			denemeSayisi++;
			oner(true);
		});
	}

	/* Metni daktilo gibi yazar (asistan "konuşuyormuş" hissi) */
	function yaziyla(kutu, html) {
		var gecici = document.createElement("div");
		gecici.innerHTML = html;
		var bloklar = Array.prototype.slice.call(gecici.children);
		kutu.innerHTML = "";
		var i = 0;
		(function sonraki() {
			if (i >= bloklar.length) return;
			var b = bloklar[i++];
			b.classList.add("mh-fade-in");
			kutu.appendChild(b);
			setTimeout(sonraki, 380);
		})();
	}

	/* ---------- 5) Öneri akışı ---------- */
	function oner(tekrar) {
		var metin = document.getElementById("asistan-metin").value.trim();
		var anlam = metin ? metniYorumla(metin) : {};
		var ortam = anlam.ortam || document.getElementById("ortam").value;
		var stil = anlam.stil || document.getElementById("stil").value;
		var anlasilan = [];
		if (anlam.ortam) anlasilan.push(ORTAM[anlam.ortam]);
		if (anlam.stil) anlasilan.push(STIL[anlam.stil]);

		var baz = MH.urunBul(secilenId);
		if (!baz && anlam.kategori) {
			baz = MAHPERA_URUNLER.filter(function (u) { return u.kategori === anlam.kategori; })
				.sort(function (a, b) { return (b.stil.indexOf(stil) > -1) - (a.stil.indexOf(stil) > -1); })[0];
			anlasilan.push(MAHPERA_KATEGORILER[anlam.kategori]);
		}
		if (!baz) {
			baz = MAHPERA_URUNLER.filter(function (u) { return u.stil.indexOf(stil) > -1 && u.ortam.indexOf(ortam) > -1; })[0] || MAHPERA_URUNLER[0];
		}

		var sonuc = document.getElementById("asistan-sonuc");
		var adimlar = ["Seçtiğin parçayı inceliyorum", ORTAM[ortam] + " ortamına uygun parçaları arıyorum", "Renk tonlarını eşleştiriyorum", "Kombin panosunu hazırlıyorum"];
		sonuc.innerHTML = '<div class="mh-ai-thinking" role="status"><span class="mh-ai-avatar"><i class="fa fa-magic" aria-hidden="true"></i></span><div id="dusunce"></div></div>';
		sonuc.scrollIntoView({ behavior: "smooth", block: "start" });

		var k = 0;
		var dusunce = document.getElementById("dusunce");
		var zaman = setInterval(function () {
			if (k < adimlar.length) {
				dusunce.innerHTML = adimlar[k] + '<span class="mh-dots"><i></i><i></i><i></i></span>';
				k++;
			} else {
				clearInterval(zaman);
				sonucCiz(baz, ortam, stil, kombinBul(baz, ortam, stil, tekrar ? denemeSayisi : 0), anlasilan);
			}
		}, tekrar ? 350 : 600);
	}

	document.getElementById("asistan-formu").addEventListener("submit", function (e) {
		e.preventDefault();
		denemeSayisi = 0;
		oner(false);
	});

	/* Örnek cümle düğmeleri */
	document.querySelectorAll("[data-ornek]").forEach(function (b) {
		b.addEventListener("click", function () {
			document.getElementById("asistan-metin").value = b.getAttribute("data-ornek");
			document.getElementById("asistan-metin").focus();
		});
	});

	/* ---------- Hazır kombinler (aynı motorla üretilir) ---------- */
	var hazir = [
		{ id: "tatli-su-incili-katli-kolye", ortam: "davet", stil: "klasik", ad: "Zamansız Akşam" },
		{ id: "botanik-twill-ipek-fular", ortam: "tatil", stil: "retro", ad: "Riviera Tatili" },
		{ id: "oval-noir-gold-gozluk", ortam: "is", stil: "minimal", ad: "Ofiste Sade Şıklık" }
	];
	document.getElementById("hazir-kombinler").innerHTML = hazir.map(function (h) {
		var baz = MH.urunBul(h.id);
		var p = kombinBul(baz, h.ortam, h.stil, 0);
		var hepsi = [baz].concat(p.map(function (x) { return x.urun; }));
		return '<div class="col-lg-4 mb-4"><div class="mh-look">' +
			'<div class="mh-look-grid">' + hepsi.map(function (u) { return '<a href="product.html?id=' + u.id + '"><img src="' + u.gorsel + '" alt="' + u.ad + '"></a>'; }).join("") + "</div>" +
			'<div class="mh-look-body"><span class="mh-eyebrow">' + ORTAM[h.ortam] + " · " + STIL[h.stil] + "</span><h3>" + h.ad + "</h3>" +
			"<p>" + hepsi.map(function (u) { return u.ad; }).join(", ") + "</p>" +
			'<strong>' + MH.fiyat(hepsi.reduce(function (t, u) { return t + u.fiyat; }, 0)) + "</strong></div></div></div>";
	}).join("");

	/* ---------- Randevu formu (sunucuya gönderilmez, örnek akış) ---------- */
	document.getElementById("randevu-formu").addEventListener("submit", function (e) {
		e.preventDefault();
		var f = e.target;
		if (!f.checkValidity()) { f.reportValidity(); return; }
		document.getElementById("randevu-mesaj").innerHTML = '<div class="mh-success"><i class="fa fa-check-circle" aria-hidden="true"></i> Teşekkürler ' +
			f.adsoyad.value.split(" ")[0] + "! Stil danışmanımız <strong>" + f.tarih.value.split("-").reverse().join(".") + "</strong> için seninle iletişime geçecek.</div>";
		f.reset();
	});

	seciciCiz();
	if (MH.urlParam("urun")) document.getElementById("asistan").scrollIntoView();
});
