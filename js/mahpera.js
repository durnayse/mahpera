/* =========================================================
   MAHPERA - Ortak küçük betik
   Kendi şablon JS dosyası olmayan sayfalarda (Hakkımızda,
   Misyon-Vizyon, Duyurular, Sayılarla Biz) menüyü çalıştırır.
   ========================================================= */
$(document).ready(function () {
	"use strict";

	var header = $('.header');
	var menu = $('.menu');
	var menuActive = false;

	// Sayfa aşağı kaydırılınca header küçülsün
	function setHeader() {
		if ($(window).scrollTop() > 100) {
			header.addClass('scrolled');
		} else {
			header.removeClass('scrolled');
		}
	}
	setHeader();
	$(window).on('resize', setHeader);
	$(document).on('scroll', setHeader);

	// Mobil menü aç / kapat
	function openMenu() { menu.addClass('active'); menuActive = true; }
	function closeMenu() { menu.removeClass('active'); menuActive = false; }

	$('.burger_container').on('click', function () {
		if (menuActive) {
			closeMenu();
		} else {
			openMenu();
			$(document).one('click', function cls(e) {
				if ($(e.target).hasClass('menu_mm')) {
					$(document).one('click', cls);
				} else {
					closeMenu();
				}
			});
		}
	});
});
