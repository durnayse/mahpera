/* =========================================================
   MAHPERA - İletişim / Şikayet ve Öneri formu

   Sunucu kodu yazılmadığı için form şu "mantıkla" çalışır:
   1) Alanlar kontrol edilir (boş alan, geçersiz e-posta).
   2) Mesaja bir kayıt numarası verilir ve tarayıcıda saklanır
      (admin panelindeki "Gelen Mesajlar" sayfası buradan okur).
   3) Müşteri temsilcisine gidecek e-posta hazırlanır: konu ve içerik
      dolu şekilde kullanıcının e-posta uygulaması (mailto) açılır.
   Gerçek bir sunucuda 3. adımın yerini bir e-posta servisi alır.
   ========================================================= */
document.addEventListener("DOMContentLoaded", function () {
	"use strict";

	var TEMSILCI = { ad: "Selin Aksoy", eposta: "musteri@mahpera.com" };
	var form = document.getElementById("iletisim-formu");
	var sonuc = document.getElementById("iletisim-mesaj");

	form.addEventListener("submit", function (e) {
		e.preventDefault();

		if (!form.checkValidity()) {
			form.reportValidity();
			return;
		}

		var veri = {
			no: "MHP-T-" + Math.floor(1000 + Math.random() * 9000),
			tarih: new Date().toLocaleString("tr-TR"),
			ad: form.ad.value.trim(),
			eposta: form.eposta.value.trim(),
			tur: form.tur.value,
			baslik: form.baslik.value.trim(),
			icerik: form.icerik.value.trim(),
			durum: "Yeni"
		};

		/* Admin paneli için mesajı sakla */
		try {
			var mesajlar = JSON.parse(localStorage.getItem("mahpera_mesajlar")) || [];
			mesajlar.unshift(veri);
			localStorage.setItem("mahpera_mesajlar", JSON.stringify(mesajlar));
		} catch (hata) { /* saklama izni yoksa geç */ }

		/* Temsilciye gidecek e-postayı hazırla */
		var konu = "[" + veri.tur + "] " + veri.baslik + " (" + veri.no + ")";
		var govde = "Merhaba " + TEMSILCI.ad + ",\n\n" +
			"Web sitesindeki şikayet ve öneri formundan yeni bir mesaj geldi.\n\n" +
			"Kayıt no: " + veri.no + "\nTarih: " + veri.tarih + "\nGönderen: " + veri.ad + " <" + veri.eposta + ">\n" +
			"Tür: " + veri.tur + "\nBaşlık: " + veri.baslik + "\n\nİçerik:\n" + veri.icerik + "\n";
		var mailto = "mailto:" + TEMSILCI.eposta + "?subject=" + encodeURIComponent(konu) + "&body=" + encodeURIComponent(govde);

		sonuc.innerHTML = '<div class="mh-success"><i class="fa fa-check-circle" aria-hidden="true"></i> Teşekkürler ' + veri.ad.split(" ")[0] +
			"! Mesajın <strong>" + veri.no + "</strong> numarasıyla kaydedildi ve müşteri temsilcimiz " + TEMSILCI.ad +
			"'a iletilmek üzere e-posta uygulamanda hazırlandı. 24 saat içinde <strong>" + veri.eposta + "</strong> adresine dönüş yapılacak." +
			'<br><a href="' + mailto + '" style="color:#3D6B4F;text-decoration:underline">E-posta açılmadıysa buraya tıkla</a></div>';

		window.location.href = mailto;
		form.reset();
	});
});
