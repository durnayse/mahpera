/* =========================================================
   MAHPERA - Duyuruları sayfaya çizer ve modalda gösterir
   <div data-duyurular="5">     -> en yeni 5 duyuru (ana sayfa)
   <div data-duyurular="hepsi"> -> tüm duyurular, yeniden eskiye
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
	"use strict";

	var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
	var IKON = { pdf: "fa-file-pdf-o", word: "fa-file-word-o", resim: "fa-file-image-o" };
	var TUR_ADI = { pdf: "PDF", word: "Word", resim: "Resim" };

	function tarihYaz(t) {
		var p = t.split("-");
		return parseInt(p[2], 10) + " " + AYLAR[parseInt(p[1], 10) - 1] + " " + p[0];
	}
	function guvenli(s) {
		return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
	}

	var liste = mahperaDuyurulari();

	/* Tek bir ortak modal (açılır pencere) */
	var modalHTML = '<div class="modal fade" id="duyuruModal" tabindex="-1" role="dialog" aria-labelledby="duyuruModalBaslik" aria-hidden="true">' +
		'<div class="modal-dialog modal-dialog-centered modal-lg" role="document"><div class="modal-content mh-news-modal">' +
		'<div class="modal-header"><div><span class="mh-news-tag" id="dm-etiket"></span><h5 class="modal-title" id="duyuruModalBaslik"></h5><small id="dm-tarih"></small></div>' +
		'<button type="button" class="close" data-dismiss="modal" aria-label="Kapat"><span aria-hidden="true">&times;</span></button></div>' +
		'<div class="modal-body"><img id="dm-kapak" alt="" class="mh-news-cover"><p id="dm-icerik"></p><div id="dm-ekler"></div></div>' +
		'<div class="modal-footer"><a id="dm-link" class="btn-mahpera" href="#">İncele</a></div>' +
		"</div></div></div>";
	document.body.insertAdjacentHTML("beforeend", modalHTML);

	function modalAc(id) {
		var d = liste.filter(function (x) { return x.id === id; })[0];
		if (!d) return;
		document.getElementById("dm-etiket").textContent = d.etiket;
		document.getElementById("duyuruModalBaslik").textContent = d.baslik;
		document.getElementById("dm-tarih").innerHTML = '<i class="fa fa-calendar-o mr-1" aria-hidden="true"></i>' + tarihYaz(d.tarih);
		document.getElementById("dm-icerik").textContent = d.icerik;
		var kapak = document.getElementById("dm-kapak");
		kapak.style.display = d.kapak ? "" : "none";
		if (d.kapak) { kapak.src = d.kapak; kapak.alt = d.baslik; }
		document.getElementById("dm-ekler").innerHTML = (d.ekler && d.ekler.length) ?
			'<h6 class="mh-label mt-3">Ekler</h6><div class="mh-attachments">' + d.ekler.map(function (e) {
				return '<a href="' + e.url + '" download="' + guvenli(e.ad) + '" target="_blank" rel="noopener" class="mh-attach mh-attach-' + e.tur + '">' +
					'<i class="fa ' + IKON[e.tur] + '" aria-hidden="true"></i><span>' + guvenli(e.ad) + "<small>" + TUR_ADI[e.tur] + " · indir</small></span></a>";
			}).join("") + "</div>" : "";
		var link = document.getElementById("dm-link");
		link.style.display = d.link ? "" : "none";
		link.parentNode.classList.toggle("bos", !d.link);
		link.href = d.link || "#";
		$("#duyuruModal").modal("show");
	}

	function kartHTML(d, genis) {
		var ekIkonlari = (d.ekler || []).map(function (e) { return '<i class="fa ' + IKON[e.tur] + '" title="' + TUR_ADI[e.tur] + ' eki" aria-hidden="true"></i>'; }).join(" ");
		return '<article class="mh-news' + (genis ? " mh-news-wide" : "") + '">' +
			(d.kapak && genis ? '<img src="' + d.kapak + '" alt="" class="mh-news-thumb">' : "") +
			'<div class="mh-news-body">' +
				'<div class="mh-news-meta"><span class="mh-news-tag">' + guvenli(d.etiket) + "</span><small>" + tarihYaz(d.tarih) + "</small></div>" +
				"<h3>" + guvenli(d.baslik) + "</h3><p>" + guvenli(d.ozet) + "</p>" +
				'<div class="mh-news-foot"><button type="button" class="btn-mahpera-outline" data-duyuru="' + d.id + '">Detayları Gör</button>' +
				(ekIkonlari ? '<span class="mh-news-files" aria-label="Ekli dosyalar var">' + ekIkonlari + "</span>" : "") + "</div>" +
			"</div></article>";
	}

	document.querySelectorAll("[data-duyurular]").forEach(function (alan) {
		var mod = alan.getAttribute("data-duyurular");
		if (mod === "hepsi") {
			var etiketler = [];
			liste.forEach(function (d) { if (etiketler.indexOf(d.etiket) === -1) etiketler.push(d.etiket); });
			var filtre = document.getElementById("duyuru-filtre");
			if (filtre) {
				filtre.innerHTML = '<button type="button" class="active" data-etiket="">Tümü (' + liste.length + ")</button>" +
					etiketler.map(function (e) { return '<button type="button" data-etiket="' + guvenli(e) + '">' + guvenli(e) + "</button>"; }).join("");
				filtre.addEventListener("click", function (ev) {
					var b = ev.target.closest("[data-etiket]");
					if (!b) return;
					filtre.querySelectorAll("button").forEach(function (x) { x.classList.remove("active"); });
					b.classList.add("active");
					var et = b.getAttribute("data-etiket");
					ciz(liste.filter(function (d) { return !et || d.etiket === et; }));
				});
			}
			var ciz = function (l) { alan.innerHTML = l.map(function (d) { return kartHTML(d, true); }).join(""); };
			ciz(liste);
		} else {
			alan.innerHTML = liste.slice(0, parseInt(mod, 10) || 5).map(function (d) {
				return '<div class="col-lg-4 col-md-6 mb-4">' + kartHTML(d, false) + "</div>";
			}).join("");
		}
	});

	document.addEventListener("click", function (e) {
		var b = e.target.closest("[data-duyuru]");
		if (b) modalAc(b.getAttribute("data-duyuru"));
	});
});
