/* =========================================================
   MAHPERA - YÖNETİM PANELİ (içerik yönetimi mantığı)

   Projede sunucu kodu istenmediği için panel, verileri
   tarayıcının localStorage alanında saklar. Site sayfaları
   (ana sayfa, kategoriler, ürün detayı, duyurular) açılırken
   bu kayıtları okur; böylece panelde yapılan her değişiklik
   sitede hemen görünür.

   Saklanan anahtarlar:
     mahpera_urunler_ek       -> panelden eklenen ürünler
     mahpera_urunler_degisen  -> fiyat / stok / vitrin değişiklikleri
     mahpera_urunler_silinen  -> silinen ürünlerin id'leri
     mahpera_duyurular_ek     -> panelden eklenen duyurular (ekleriyle)
     mahpera_duyurular_silinen-> silinen duyuruların id'leri
     mahpera_siparisler       -> ödeme sayfasından gelen siparişler
     mahpera_mesajlar         -> iletişim formundan gelen mesajlar
   Gerçek bir sitede bu kayıtlar bir veritabanında tutulur.
   ========================================================= */
(function () {
	"use strict";

	/* ---------- Yardımcılar ---------- */
	function oku(k, varsayilan) {
		try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? varsayilan : v; } catch (e) { return varsayilan; }
	}
	function yaz(k, v) {
		try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) {
			bildir('<i class="fa fa-exclamation-triangle" aria-hidden="true"></i> Tarayıcı hafızası doldu. Daha küçük dosyalar dene ya da "Demo verilerini sıfırla"yı kullan.');
			return false;
		}
	}
	function $(id) { return document.getElementById(id); }
	function guvenli(s) {
		return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
	}
	function fiyat(n) { return Number(n).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL"; }
	function yol(p) { return !p ? "" : (/^(data:|https?:)/.test(p) ? p : "../" + p); }
	function slug(s) {
		var tr = { "ç": "c", "ğ": "g", "ı": "i", "İ": "i", "ö": "o", "ş": "s", "ü": "u" };
		return s.toLocaleLowerCase("tr-TR").replace(/[çğıİöşü]/g, function (c) { return tr[c]; })
			.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
	}
	function bildir(html) {
		var t = $("mh-toast");
		t.innerHTML = html;
		t.classList.add("show");
		clearTimeout(t._z);
		t._z = setTimeout(function () { t.classList.remove("show"); }, 3200);
	}
	function dosyaOku(file) {
		return new Promise(function (ok, hata) {
			var r = new FileReader();
			r.onload = function () { ok(r.result); };
			r.onerror = hata;
			r.readAsDataURL(file);
		});
	}
	/* Yüklenen resmi en fazla 900 piksele küçültür (hafızayı korumak için) */
	function resimKucult(file, enFazla) {
		return dosyaOku(file).then(function (url) {
			return new Promise(function (ok) {
				var img = new Image();
				img.onload = function () {
					var o = Math.min(1, (enFazla || 900) / Math.max(img.width, img.height));
					var c = document.createElement("canvas");
					c.width = Math.round(img.width * o);
					c.height = Math.round(img.height * o);
					c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
					ok(c.toDataURL("image/jpeg", 0.82));
				};
				img.src = url;
			});
		});
	}

	/* ---------- İlk açılışta örnek sipariş ve mesajlar ---------- */
	function demoVeriYukle() {
		if (oku("mahpera_admin_init", false)) return;
		var siparisler = oku("mahpera_siparisler", []);
		var mesajlar = oku("mahpera_mesajlar", []);
		siparisler = siparisler.concat([
			{ no: "MHP-24815", tarih: "01.12.2026 11:42", musteri: "Zeynep Kaya", eposta: "zeynep@ornek.com", il: "İstanbul", urunler: [{ id: "italyan-desenli-ipek-sal", adet: 1 }, { id: "zirkon-tasli-halka-kupe", adet: 1 }], toplam: 969.80, odeme: "kart", kargo: "standart", hediyeNotu: "İyi ki doğdun canım annem!", durum: "Kargoda", demo: true },
			{ no: "MHP-24790", tarih: "29.11.2026 16:05", musteri: "Elif Demir", eposta: "elif@ornek.com", il: "Kocaeli", urunler: [{ id: "mini-dikdortgen-retro-gozluk", adet: 2 }], toplam: 979.80, odeme: "kapida", kargo: "magaza", hediyeNotu: "", durum: "Teslim edildi", demo: true },
			{ no: "MHP-24752", tarih: "26.11.2026 09:18", musteri: "Merve Yıldız", eposta: "merve@ornek.com", il: "İzmir", urunler: [{ id: "tatli-su-incili-katli-kolye", adet: 1 }], toplam: 479.80, odeme: "havale", kargo: "standart", hediyeNotu: "", durum: "Teslim edildi", demo: true }
		]);
		mesajlar = mesajlar.concat([
			{ no: "MHP-T-4182", tarih: "02.12.2026 14:20", ad: "Selin Arslan", eposta: "selin@ornek.com", tur: "Öneri", baslik: "Erkek gözlük modelleri", icerik: "Gözlük koleksiyonunuz çok güzel, eşime de almak isterdim. Unisex ya da erkek modelleri eklemeyi düşünür müsünüz?", durum: "Yeni", demo: true },
			{ no: "MHP-T-4177", tarih: "30.11.2026 10:02", ad: "Ayça Kılıç", eposta: "ayca@ornek.com", tur: "Şikayet", baslik: "Kargo gecikmesi", icerik: "Siparişim 3 gündür aynı aktarma merkezinde görünüyor. Yardımcı olabilir misiniz? Sipariş no: MHP-24701", durum: "Yeni", demo: true },
			{ no: "MHP-T-4160", tarih: "25.11.2026 19:47", ad: "Deniz Şahin", eposta: "deniz@ornek.com", tur: "Teşekkür", baslik: "Harika paketleme", icerik: "El yazısı not ve mühürlü kutu çok hoşuma gitti, hediye ettiğim arkadaşım bayıldı. Teşekkürler!", durum: "Okundu", demo: true }
		]);
		yaz("mahpera_siparisler", siparisler);
		yaz("mahpera_mesajlar", mesajlar);
		yaz("mahpera_admin_init", true);
	}

	/* ---------- Bölümler arası geçiş ---------- */
	var BASLIK = { panel: "Panel", urunler: "Ürünler", duyurular: "Duyurular", siparisler: "Siparişler", mesajlar: "Gelen Mesajlar" };
	function bolumGoster() {
		var b = (location.hash || "#panel").slice(1);
		if (!BASLIK[b]) b = "panel";
		document.querySelectorAll(".adm-section").forEach(function (s) { s.hidden = s.id !== b; });
		document.querySelectorAll("[data-bolum]").forEach(function (a) { a.classList.toggle("active", a.getAttribute("data-bolum") === b); });
		$("bolum-baslik").textContent = BASLIK[b];
		document.title = BASLIK[b] + " | Mahpera Yönetim Paneli";
		$("adm-side").classList.remove("open");
		if (b === "panel") panelCiz();
		window.scrollTo(0, 0);
	}

	/* ================= PANEL ================= */
	var grafikler = {};
	function grafik(id, ayar) {
		if (typeof Chart === "undefined") return;
		if (grafikler[id]) grafikler[id].destroy();
		grafikler[id] = new Chart($(id), ayar);
	}
	function panelCiz() {
		var siparisler = oku("mahpera_siparisler", []);
		var mesajlar = oku("mahpera_mesajlar", []);
		var duyurular = mahperaDuyurulari();
		var vitrin = MAHPERA_URUNLER.filter(function (u) { return u.vitrin; }).length;
		var azStok = MAHPERA_URUNLER.filter(function (u) { return u.stok <= 5; }).length;
		var ciro = siparisler.reduce(function (t, s) { return t + (s.durum === "İptal" ? 0 : s.toplam); }, 0);
		var okunmamis = mesajlar.filter(function (m) { return m.durum === "Yeni"; }).length;

		$("kpi-urun").textContent = MAHPERA_URUNLER.length;
		$("kpi-urun-alt").textContent = vitrin + " vitrinde · " + azStok + " az stoklu";
		$("kpi-duyuru").textContent = duyurular.length;
		$("kpi-duyuru-alt").textContent = "Son: " + duyurular[0].tarih.split("-").reverse().join(".");
		$("kpi-siparis").textContent = siparisler.length;
		$("kpi-siparis-alt").textContent = fiyat(ciro) + " ciro";
		$("kpi-mesaj").textContent = okunmamis;
		$("kpi-mesaj-alt").textContent = mesajlar.length + " mesajın " + mesajlar.filter(function (m) { return m.tur === "Şikayet"; }).length + "'i şikayet";

		/* Aylık satış: önceki aylar örnek veri, Aralık'a gerçek siparişler eklenir */
		var gercekAralik = siparisler.filter(function (s) { return !s.demo && s.durum !== "İptal"; }).reduce(function (t, s) { return t + s.toplam; }, 0);
		var aylar = ["Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
		var satis = [18450, 24300, 27900, 21600, 26800, 31200, 8400 + Math.round(gercekAralik)];
		grafik("grafik-satis", {
			type: "line",
			data: { labels: aylar, datasets: [{ label: "Satış (TL)", data: satis, borderColor: "#C9A36B", backgroundColor: "rgba(201,163,107,0.15)", fill: true, tension: 0.35, pointBackgroundColor: "#9C6B6E", pointRadius: 4 }] },
			options: { maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return fiyat(c.parsed.y); } } } },
				scales: { y: { ticks: { callback: function (v) { return (v / 1000) + " bin"; } }, grid: { color: "#F3ECE9" } }, x: { grid: { display: false } } } }
		});

		var kat = Object.keys(MAHPERA_KATEGORILER);
		grafik("grafik-kategori", {
			type: "doughnut",
			data: { labels: kat.map(function (k) { return MAHPERA_KATEGORILER[k]; }),
				datasets: [{ data: kat.map(function (k) { return MAHPERA_URUNLER.filter(function (u) { return u.kategori === k; }).length; }),
					backgroundColor: ["#C9A36B", "#D9A5A8", "#9C6B6E", "#E8D3B5"], borderWidth: 2, borderColor: "#fff" }] },
			options: { maintainAspectRatio: false, cutout: "62%", plugins: { legend: { position: "bottom" } } }
		});

		var populer = MAHPERA_URUNLER.slice().sort(function (a, b) { return b.yorumSayisi - a.yorumSayisi; }).slice(0, 6);
		grafik("grafik-populer", {
			type: "bar",
			data: { labels: populer.map(function (u) { return u.ad.length > 26 ? u.ad.slice(0, 24) + "…" : u.ad; }),
				datasets: [{ label: "Değerlendirme", data: populer.map(function (u) { return u.yorumSayisi; }), backgroundColor: "#D9A5A8", borderRadius: 6 }] },
			options: { indexAxis: "y", maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: "#F3ECE9" } }, y: { grid: { display: false } } } }
		});

		$("son-siparisler").innerHTML = "<thead><tr><th>No</th><th>Müşteri</th><th>Tutar</th><th>Durum</th></tr></thead><tbody>" +
			siparisler.slice(0, 5).map(function (s) {
				return "<tr><td>" + s.no + "</td><td>" + guvenli(s.musteri) + "<small>" + s.tarih + "</small></td><td>" + fiyat(s.toplam) + '</td><td><span class="adm-status ' + slug(s.durum) + '">' + s.durum + "</span></td></tr>";
			}).join("") + "</tbody>";
		sayaclar();
	}

	function sayaclar() {
		var bekleyen = oku("mahpera_siparisler", []).filter(function (s) { return s.durum === "Hazırlanıyor"; }).length;
		var yeni = oku("mahpera_mesajlar", []).filter(function (m) { return m.durum === "Yeni"; }).length;
		$("say-siparis").textContent = bekleyen || "";
		$("say-mesaj").textContent = yeni || "";
	}

	/* ================= ÜRÜNLER ================= */
	function urunDegistir(id, alanlar) {
		var degisen = oku("mahpera_urunler_degisen", {});
		degisen[id] = Object.assign(degisen[id] || {}, alanlar);
		yaz("mahpera_urunler_degisen", degisen);
		var u = MAHPERA_URUNLER.filter(function (x) { return x.id === id; })[0];
		if (u) Object.assign(u, alanlar);
	}

	function urunTablosu() {
		var ara = $("urun-ara").value.toLocaleLowerCase("tr-TR");
		var kat = $("urun-kat-filtre").value;
		var panelden = oku("mahpera_urunler_ek", []).map(function (u) { return u.id; });
		var liste = MAHPERA_URUNLER.filter(function (u) {
			return (!kat || u.kategori === kat) && (!ara || u.ad.toLocaleLowerCase("tr-TR").indexOf(ara) > -1);
		});
		$("urun-sayisi").textContent = liste.length + " / " + MAHPERA_URUNLER.length + " ürün";
		$("urun-tablosu").innerHTML = "<thead><tr><th>Ürün</th><th>Fiyat (TL)</th><th>Stok</th><th>Vitrin</th><th></th></tr></thead><tbody>" +
			liste.map(function (u) {
				return '<tr data-id="' + u.id + '">' +
					'<td><div class="adm-prod"><img src="' + yol(u.gorsel) + '" alt=""><div><strong>' + guvenli(u.ad) + "</strong><small>" + u.kategoriAdi +
						(panelden.indexOf(u.id) > -1 ? ' · <span class="adm-new">Panelden eklendi</span>' : "") + (u.eskiFiyat ? " · indirimli" : "") + "</small></div></div></td>" +
					'<td><input type="number" class="adm-inline" data-alan="fiyat" min="1" step="0.01" value="' + u.fiyat + '" aria-label="' + guvenli(u.ad) + ' fiyatı"></td>' +
					'<td><input type="number" class="adm-inline' + (u.stok <= 5 ? " low" : "") + '" data-alan="stok" min="0" step="1" value="' + u.stok + '" aria-label="' + guvenli(u.ad) + ' stoğu"></td>' +
					'<td><label class="adm-switch"><input type="checkbox" data-alan="vitrin"' + (u.vitrin ? " checked" : "") + '><span></span></label></td>' +
					'<td class="adm-actions"><a href="../product.html?id=' + u.id + '" target="_blank" rel="noopener" title="Sitede gör" aria-label="Sitede gör"><i class="fa fa-eye" aria-hidden="true"></i></a>' +
					'<button type="button" data-urun-sil title="Sil" aria-label="' + guvenli(u.ad) + ' ürününü sil"><i class="fa fa-trash-o" aria-hidden="true"></i></button></td></tr>';
			}).join("") + "</tbody>";
	}

	function urunleriHazirla() {
		var secenek = Object.keys(MAHPERA_KATEGORILER).map(function (k) { return '<option value="' + k + '">' + MAHPERA_KATEGORILER[k] + "</option>"; }).join("");
		$("urun-kat-filtre").innerHTML = '<option value="">Tüm kategoriler</option>' + secenek;
		$("u-kat").innerHTML = secenek;
		$("urun-ara").addEventListener("input", urunTablosu);
		$("urun-kat-filtre").addEventListener("change", urunTablosu);

		$("urun-tablosu").addEventListener("change", function (e) {
			var girdi = e.target.closest("[data-alan]");
			if (!girdi) return;
			var id = girdi.closest("tr").getAttribute("data-id");
			var alan = girdi.getAttribute("data-alan");
			var deger = alan === "vitrin" ? girdi.checked : (alan === "stok" ? parseInt(girdi.value, 10) : parseFloat(girdi.value));
			if (alan !== "vitrin" && !(deger >= (alan === "stok" ? 0 : 1))) { bildir("Geçerli bir değer gir."); urunTablosu(); return; }
			var o = {}; o[alan] = deger;
			urunDegistir(id, o);
			if (alan === "stok") girdi.classList.toggle("low", deger <= 5);
			bildir('<i class="fa fa-check-circle" aria-hidden="true"></i> Kaydedildi, sitede güncellendi.');
		});

		$("urun-tablosu").addEventListener("click", function (e) {
			if (!e.target.closest("[data-urun-sil]")) return;
			var id = e.target.closest("tr").getAttribute("data-id");
			var u = MAHPERA_URUNLER.filter(function (x) { return x.id === id; })[0];
			if (!confirm('"' + u.ad + '" ürünü silinsin mi? Sitedeki tüm sayfalardan kaldırılır.')) return;
			var silinen = oku("mahpera_urunler_silinen", []);
			silinen.push(id);
			yaz("mahpera_urunler_silinen", silinen);
			yaz("mahpera_urunler_ek", oku("mahpera_urunler_ek", []).filter(function (x) { return x.id !== id; }));
			MAHPERA_URUNLER = MAHPERA_URUNLER.filter(function (x) { return x.id !== id; });
			urunTablosu();
			bildir("Ürün silindi.");
		});

		/* Yeni ürün formu */
		var gorsel = "";
		$("yeni-urun-btn").addEventListener("click", function () { $("urun-formu").hidden = false; $("u-ad").focus(); });
		$("u-gorsel").addEventListener("change", function () {
			var f = this.files[0];
			if (!f) return;
			if (!/^image\//.test(f.type)) { $("urun-form-hata").textContent = "Lütfen bir resim dosyası seç."; return; }
			resimKucult(f, 900).then(function (url) {
				gorsel = url;
				$("u-onizleme").src = url;
				$("u-onizleme").hidden = false;
				$("u-drop-yazi").hidden = true;
			});
		});

		$("urun-formu").addEventListener("submit", function (e) {
			e.preventDefault();
			var hata = $("urun-form-hata");
			hata.textContent = "";
			if (!this.checkValidity()) { this.reportValidity(); return; }
			if (!gorsel) { hata.textContent = "Ürün görseli eklemelisin."; return; }
			var fiyatD = parseFloat($("u-fiyat").value);
			var eski = parseFloat($("u-eski").value) || null;
			if (eski && eski <= fiyatD) { hata.textContent = "Eski fiyat, satış fiyatından yüksek olmalı."; return; }

			var kat = $("u-kat").value;
			var ozellikler = $("u-ozellik").value.split("\n").map(function (s) { return s.split(":"); })
				.filter(function (p) { return p.length > 1 && p[0].trim(); })
				.map(function (p) { return [p[0].trim(), p.slice(1).join(":").trim()]; });
			var urun = {
				id: slug($("u-ad").value) + "-" + Date.now().toString(36),
				ad: $("u-ad").value.trim(), kategori: kat, kategoriAdi: MAHPERA_KATEGORILER[kat],
				fiyat: fiyatD, eskiFiyat: eski, rozet: $("u-rozet").value || (eski ? "İndirim" : null),
				gorsel: gorsel, gorseller: [gorsel, gorsel, gorsel],
				kisaAciklama: $("u-kisa").value.trim(), aciklama: $("u-aciklama").value.trim(),
				ozellikler: ozellikler.length ? ozellikler : [["Kategori", MAHPERA_KATEGORILER[kat]]],
				stok: parseInt($("u-stok").value, 10), puan: 5, yorumSayisi: 0, vitrin: $("u-vitrin").checked,
				stil: [$("u-stil").value], ortam: ["gunluk", "davet"], ton: $("u-ton").value, renk: "yumuşak"
			};
			var ek = oku("mahpera_urunler_ek", []);
			ek.unshift(urun);
			if (!yaz("mahpera_urunler_ek", ek)) return;
			MAHPERA_URUNLER.unshift(urun);
			this.reset();
			gorsel = "";
			$("u-onizleme").hidden = true;
			$("u-drop-yazi").hidden = false;
			$("urun-formu").hidden = true;
			urunTablosu();
			bildir('<i class="fa fa-check-circle" aria-hidden="true"></i> <strong>' + guvenli(urun.ad) + '</strong> eklendi. <a href="../product.html?id=' + urun.id + '" target="_blank">Sitede gör</a>');
		});
	}

	/* ================= DUYURULAR ================= */
	var IKON = { pdf: "fa-file-pdf-o", word: "fa-file-word-o", resim: "fa-file-image-o" };
	var bekleyenEkler = [];
	var kapak = "";

	function ekListesiCiz() {
		$("d-ek-listesi").innerHTML = bekleyenEkler.map(function (e, i) {
			return '<li class="adm-file-' + e.tur + '"><i class="fa ' + IKON[e.tur] + '" aria-hidden="true"></i><span>' + guvenli(e.ad) + "<small>" + e.boyut + '</small></span><button type="button" data-ek-sil="' + i + '" aria-label="' + guvenli(e.ad) + ' ekini kaldır">&times;</button></li>';
		}).join("");
	}

	function ekEkle(dosyalar, tur) {
		var hata = $("duyuru-form-hata");
		hata.textContent = "";
		Array.prototype.forEach.call(dosyalar, function (f) {
			if (f.size > 1.5 * 1024 * 1024) { hata.textContent = f.name + " 1,5 MB'tan büyük, eklenmedi."; return; }
			if (tur === "word" && !/\.(docx?|DOCX?)$/.test(f.name)) { hata.textContent = f.name + " bir Word belgesi değil."; return; }
			if (tur === "pdf" && !/\.pdf$/i.test(f.name)) { hata.textContent = f.name + " bir PDF değil."; return; }
			var oku2 = tur === "resim" ? resimKucult(f, 1200) : dosyaOku(f);
			oku2.then(function (url) {
				bekleyenEkler.push({ ad: f.name, tur: tur, url: url, boyut: (f.size / 1024).toFixed(0) + " KB" });
				ekListesiCiz();
			});
		});
	}

	function duyuruTablosu() {
		var panelden = oku("mahpera_duyurular_ek", []).map(function (d) { return d.id; });
		$("duyuru-tablosu").innerHTML = "<thead><tr><th>Tarih</th><th>Duyuru</th><th>Etiket</th><th>Ekler</th><th></th></tr></thead><tbody>" +
			mahperaDuyurulari().map(function (d, i) {
				return '<tr data-id="' + d.id + '"><td>' + d.tarih.split("-").reverse().join(".") + (i < 5 ? '<small class="adm-new">Ana sayfada</small>' : "") + "</td>" +
					'<td><div class="adm-prod">' + (d.kapak ? '<img src="' + yol(d.kapak) + '" alt="">' : '<span class="adm-noimg"><i class="fa fa-bullhorn" aria-hidden="true"></i></span>') +
					"<div><strong>" + guvenli(d.baslik) + "</strong><small>" + guvenli(d.ozet) + (panelden.indexOf(d.id) > -1 ? ' · <span class="adm-new">Panelden eklendi</span>' : "") + "</small></div></div></td>" +
					'<td><span class="mh-news-tag">' + guvenli(d.etiket) + "</span></td>" +
					'<td class="adm-file-icons">' + ((d.ekler || []).map(function (e) { return '<i class="fa ' + IKON[e.tur] + ' adm-file-' + e.tur + '" title="' + guvenli(e.ad) + '"></i>'; }).join(" ") || '<span class="adm-muted">—</span>') + "</td>" +
					'<td class="adm-actions"><button type="button" data-duyuru-sil title="Sil" aria-label="' + guvenli(d.baslik) + ' duyurusunu sil"><i class="fa fa-trash-o" aria-hidden="true"></i></button></td></tr>';
			}).join("") + "</tbody>";
	}

	function duyurulariHazirla() {
		var etiketler = [];
		mahperaDuyurulari().forEach(function (d) { if (etiketler.indexOf(d.etiket) === -1) etiketler.push(d.etiket); });
		$("etiket-listesi").innerHTML = etiketler.map(function (e) { return '<option value="' + guvenli(e) + '">'; }).join("");
		$("d-tarih").value = new Date().toISOString().slice(0, 10);

		$("yeni-duyuru-btn").addEventListener("click", function () { $("duyuru-formu").hidden = false; $("d-baslik").focus(); });
		$("d-pdf").addEventListener("change", function () { ekEkle(this.files, "pdf"); this.value = ""; });
		$("d-word").addEventListener("change", function () { ekEkle(this.files, "word"); this.value = ""; });
		$("d-resim").addEventListener("change", function () { ekEkle(this.files, "resim"); this.value = ""; });
		$("d-ek-listesi").addEventListener("click", function (e) {
			var b = e.target.closest("[data-ek-sil]");
			if (!b) return;
			bekleyenEkler.splice(parseInt(b.getAttribute("data-ek-sil"), 10), 1);
			ekListesiCiz();
		});
		$("d-kapak").addEventListener("change", function () {
			var f = this.files[0];
			if (!f) return;
			resimKucult(f, 1200).then(function (url) {
				kapak = url;
				$("d-kapak-onizleme").src = url;
				$("d-kapak-onizleme").hidden = false;
				$("d-kapak-yazi").hidden = true;
			});
		});

		$("duyuru-formu").addEventListener("submit", function (e) {
			e.preventDefault();
			$("duyuru-form-hata").textContent = "";
			if (!this.checkValidity()) { this.reportValidity(); return; }
			var d = {
				id: slug($("d-baslik").value) + "-" + Date.now().toString(36),
				baslik: $("d-baslik").value.trim(), etiket: $("d-etiket").value.trim(),
				ozet: $("d-ozet").value.trim(), icerik: $("d-icerik").value.trim(),
				tarih: $("d-tarih").value, kapak: kapak,
				ekler: bekleyenEkler.map(function (x) { return { ad: x.ad, tur: x.tur, url: x.url }; }),
				link: $("d-link").value
			};
			var ek = oku("mahpera_duyurular_ek", []);
			ek.push(d);
			if (!yaz("mahpera_duyurular_ek", ek)) return;
			this.reset();
			$("d-tarih").value = new Date().toISOString().slice(0, 10);
			bekleyenEkler = [];
			kapak = "";
			ekListesiCiz();
			$("d-kapak-onizleme").hidden = true;
			$("d-kapak-yazi").hidden = false;
			$("duyuru-formu").hidden = true;
			duyuruTablosu();
			bildir('<i class="fa fa-check-circle" aria-hidden="true"></i> Duyuru yayınlandı. <a href="../index.html" target="_blank">Ana sayfada gör</a>');
		});

		$("duyuru-tablosu").addEventListener("click", function (e) {
			if (!e.target.closest("[data-duyuru-sil]")) return;
			var id = e.target.closest("tr").getAttribute("data-id");
			if (!confirm("Bu duyuru siteden kaldırılsın mı?")) return;
			var silinen = oku("mahpera_duyurular_silinen", []);
			silinen.push(id);
			yaz("mahpera_duyurular_silinen", silinen);
			yaz("mahpera_duyurular_ek", oku("mahpera_duyurular_ek", []).filter(function (x) { return x.id !== id; }));
			duyuruTablosu();
			bildir("Duyuru kaldırıldı.");
		});
	}

	/* ================= SİPARİŞLER ================= */
	var DURUMLAR = ["Hazırlanıyor", "Kargoda", "Teslim edildi", "İptal"];
	var ODEME = { kart: "Kart", kapida: "Kapıda", havale: "Havale" };
	function siparisTablosu() {
		var liste = oku("mahpera_siparisler", []);
		$("siparis-tablosu").innerHTML = "<thead><tr><th>Sipariş</th><th>Müşteri</th><th>Ürünler</th><th>Tutar</th><th>Durum</th></tr></thead><tbody>" +
			(liste.length ? liste.map(function (s, i) {
				var urunler = s.urunler.map(function (x) {
					var u = MAHPERA_URUNLER.filter(function (y) { return y.id === x.id; })[0];
					return u ? '<img src="' + yol(u.gorsel) + '" alt="" title="' + guvenli(u.ad) + " × " + x.adet + '">' : "";
				}).join("");
				return "<tr><td><strong>" + s.no + "</strong><small>" + s.tarih + "</small>" + (s.demo ? "" : '<small class="adm-new">Siteden geldi</small>') + "</td>" +
					"<td>" + guvenli(s.musteri) + "<small>" + guvenli(s.eposta) + " · " + guvenli(s.il) + "</small>" + (s.hediyeNotu ? '<small class="adm-gift"><i class="fa fa-gift" aria-hidden="true"></i> "' + guvenli(s.hediyeNotu) + '"</small>' : "") + "</td>" +
					'<td><div class="adm-thumbs">' + urunler + "</div></td>" +
					"<td>" + fiyat(s.toplam) + "<small>" + (ODEME[s.odeme] || s.odeme) + "</small></td>" +
					'<td><select class="adm-status-select ' + slug(s.durum) + '" data-siparis="' + i + '" aria-label="' + s.no + ' durumu">' +
						DURUMLAR.map(function (d) { return "<option" + (d === s.durum ? " selected" : "") + ">" + d + "</option>"; }).join("") + "</select></td></tr>";
			}).join("") : '<tr><td colspan="5" class="adm-muted">Henüz sipariş yok.</td></tr>') + "</tbody>";
	}
	function siparisleriHazirla() {
		$("siparis-tablosu").addEventListener("change", function (e) {
			var s = e.target.closest("[data-siparis]");
			if (!s) return;
			var liste = oku("mahpera_siparisler", []);
			liste[parseInt(s.getAttribute("data-siparis"), 10)].durum = s.value;
			yaz("mahpera_siparisler", liste);
			s.className = "adm-status-select " + slug(s.value);
			sayaclar();
			bildir("Sipariş durumu: " + s.value);
		});
	}

	/* ================= MESAJLAR ================= */
	var mesajFiltre = "";
	function mesajListesi() {
		var liste = oku("mahpera_mesajlar", []);
		var gorunen = liste.map(function (m, i) { m._i = i; return m; }).filter(function (m) { return !mesajFiltre || m.tur === mesajFiltre; });
		$("mesaj-listesi").innerHTML = gorunen.length ? gorunen.map(function (m) {
			var cevap = "mailto:" + m.eposta + "?subject=" + encodeURIComponent("Re: " + m.baslik + " (" + m.no + ")") +
				"&body=" + encodeURIComponent("Merhaba " + m.ad.split(" ")[0] + ",\n\nMesajın için teşekkür ederiz.\n\n\nSevgiyle,\nSelin Aksoy\nMahpera Müşteri İlişkileri");
			return '<article class="adm-msg' + (m.durum === "Yeni" ? " unread" : "") + '">' +
				'<div class="adm-msg-head"><span class="adm-type ' + slug(m.tur) + '">' + m.tur + "</span>" + (m.durum === "Yeni" ? '<span class="adm-new">Yeni</span>' : "") +
				"<small>" + m.no + " · " + m.tarih + "</small></div>" +
				"<h3>" + guvenli(m.baslik) + "</h3><p>" + guvenli(m.icerik) + "</p>" +
				'<div class="adm-msg-foot"><span><i class="fa fa-user-o" aria-hidden="true"></i> ' + guvenli(m.ad) + " · " + guvenli(m.eposta) + "</span>" +
				'<div><a href="' + cevap + '" class="btn-mahpera-outline"><i class="fa fa-reply mr-1" aria-hidden="true"></i>Yanıtla</a>' +
				(m.durum === "Yeni" ? '<button type="button" class="btn-mahpera-outline" data-okundu="' + m._i + '">Okundu</button>' : "") +
				'<button type="button" class="adm-icon-btn" data-mesaj-sil="' + m._i + '" aria-label="Mesajı sil"><i class="fa fa-trash-o" aria-hidden="true"></i></button></div></div></article>';
		}).join("") : '<div class="adm-card adm-muted">Bu türde mesaj yok.</div>';
	}
	function mesajlariHazirla() {
		$("mesaj-filtre").addEventListener("click", function (e) {
			var b = e.target.closest("[data-tur]");
			if (!b) return;
			this.querySelectorAll("button").forEach(function (x) { x.classList.remove("active"); });
			b.classList.add("active");
			mesajFiltre = b.getAttribute("data-tur");
			mesajListesi();
		});
		$("mesaj-listesi").addEventListener("click", function (e) {
			var liste = oku("mahpera_mesajlar", []);
			var ok = e.target.closest("[data-okundu]"), sil = e.target.closest("[data-mesaj-sil]");
			if (ok) { liste[parseInt(ok.getAttribute("data-okundu"), 10)].durum = "Okundu"; }
			else if (sil) {
				if (!confirm("Mesaj silinsin mi?")) return;
				liste.splice(parseInt(sil.getAttribute("data-mesaj-sil"), 10), 1);
			} else return;
			yaz("mahpera_mesajlar", liste);
			mesajListesi();
			sayaclar();
		});
	}

	/* ================= BAŞLAT ================= */
	document.addEventListener("DOMContentLoaded", function () {
		demoVeriYukle();
		$("bugun").textContent = new Date().toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

		urunleriHazirla(); urunTablosu();
		duyurulariHazirla(); duyuruTablosu();
		siparisleriHazirla(); siparisTablosu();
		mesajlariHazirla(); mesajListesi();

		document.querySelectorAll("[data-kapat]").forEach(function (b) {
			b.addEventListener("click", function () { $(b.getAttribute("data-kapat")).hidden = true; });
		});
		$("adm-burger").addEventListener("click", function () { $("adm-side").classList.toggle("open"); });
		$("cikis").addEventListener("click", function () {
			try { sessionStorage.removeItem("mahpera_admin"); } catch (h) {}
			location.href = "giris.html";
		});
		$("demo-sifirla").addEventListener("click", function () {
			if (!confirm("Panelden eklenen ürünler, duyurular, siparişler ve mesajlar silinip başlangıç haline dönülsün mü?")) return;
			["mahpera_urunler_ek", "mahpera_urunler_degisen", "mahpera_urunler_silinen", "mahpera_duyurular_ek", "mahpera_duyurular_silinen",
				"mahpera_siparisler", "mahpera_mesajlar", "mahpera_admin_init"].forEach(function (k) { try { localStorage.removeItem(k); } catch (h) {} });
			location.reload();
		});

		window.addEventListener("hashchange", bolumGoster);
		bolumGoster();
	});
})();
