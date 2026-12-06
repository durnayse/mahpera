# Mahpera Atelier · Aksesuar E-Ticaret Sitesi

**TBL303 Web Tasarımı Dersi Dönem Projesi** · Kocaeli Üniversitesi, Teknoloji Fakültesi, Bilişim Sistemleri Mühendisliği · 2026–2027 Güz

🔗 **Canlı site:** https://durnayse.github.io/mahpera/

| | |
|---|---|
| **Hazırlayan** | Ayşe Nur Duran |
| **Öğrenci No** | 241307047 |
| **E-posta** | durnayse06@gmail.com |
| **Konu** | Aksesuar Dükkanı |
| **Şablon** | [Wish (Colorlib / ThemeWagon)](https://preview.themewagon.com/wish/) |

![Ana sayfa](rapor/gorseller/anasayfa.jpg)

## Proje Hakkında

Mahpera Atelier; ipek ve pamuk şallar, güneş gözlükleri, takılar ve inci kolyeler satan, el işçiliğine önem veren kurgusal bir butik aksesuar markasıdır. Proje, ücretsiz **Wish** e-ticaret şablonunu iskelet olarak kullanarak markaya özgü, responsive ve içeriği sunucu kodu yazmadan yönetilebilen bir e-ticaret sitesi tasarlamayı amaçlar.

Şablon yalnızca yeniden renklendirilmekle kalmamış; altın ve pudra pembesi tonlarına dayanan özgün bir kurumsal kimlik, 13 sayfalık site yapısı, tek veri kaynağından beslenen 36 ürünlük katalog ve tarayıcı depolamasına (localStorage) dayalı bir yönetim paneli eklenmiştir.

## Özellikler

### Vitrin (ön yüz)
- **Ana sayfa:** Otomatik ilerleyen ve ürün detayına yönlendiren 4 slaytlık kaydırıcı, açılır pencerede (modal) gösterilen 5 güncel duyuru, 12 ürünlük vitrin
- **Ürünlerimiz:** Kategori, fiyat aralığı ve anahtar kelimeye göre filtreleme; fiyat ve popülerliğe göre sıralama
- **Ürün detayı:** Görsel galerisi, açıklama, özellikler, fiyat, stok durumu, sepete ekleme
- **Sepet ve ödeme:** Kupon (`MAHPERA10`, `HOSGELDIN20`), kargo hesabı, teslimat ve ödeme seçenekleri, sipariş numarası
- **Birimlerimiz:** Stil Danışmanlığı, Tasarım Atölyesi, Müşteri Hizmetleri (SSS ve sipariş takibi)
- **Duyurular:** En yeniden en eskiye sıralı liste, PDF / Word / resim ekleri
- **İletişim:** Google Haritalar konumu, müşteri temsilcisine e-posta ile iletilen şikâyet ve öneri formu
- **Sayılarla Mahpera:** Chart.js ile istatistik grafikleri

### ✨ Stil Asistanı
Kullanıcının seçtiği ürüne, ortama, stile ve serbest metinle yazdığı isteğe göre kural tabanlı puanlama yaparak farklı kategorilerden kombin önerir. Öneriler görselleriyle bir kombin panosunda gösterilir, “Başka Öneri” ile değiştirilebilir ve tek tıkla sepete eklenebilir.

![Stil Asistanı](rapor/gorseller/stil.jpg)

### Yönetim Paneli (arka yüz, sunucu kodu olmadan)
- Özet kartlar ve grafiklerle gösterge paneli
- Ürün ekleme, fiyat / stok / vitrin düzenleme ve silme
- Başlık, içerik, kapak resmi ve **PDF, Word, resim ekli** duyuru ekleme
- Sipariş durumu güncelleme
- İletişim formundan gelen mesajları görüntüleme ve yanıtlama

Panelde yapılan değişiklikler aynı tarayıcıda siteye anında yansır. Giriş: `admin/giris.html`

| Yönetim paneli | Duyuru formu |
|---|---|
| ![Panel](rapor/gorseller/admin.jpg) | ![Duyuru formu](rapor/gorseller/duyuruform.jpg) |

## Ekran Görüntüleri

| Ürün detayı | Sayılarla Mahpera |
|---|---|
| ![Ürün detayı](rapor/gorseller/urun.jpg) | ![Grafikler](rapor/gorseller/sayilar.jpg) |

<p align="center"><img src="rapor/gorseller/mobil.jpg" alt="Mobil görünüm" width="420"></p>

## Mimari

![Mimari](rapor/gorseller/mimari.png)

Site tamamen statiktir ve GitHub Pages üzerinde çalışır. Ürün ve duyuru verileri JavaScript dosyalarında tutulur; yönetim panelinde yapılan ekleme, değişiklik ve silmeler `localStorage` üzerinden bu verilerle birleştirilir.

## Kullanılan Teknolojiler

- HTML5, CSS3 (CSS özel değişkenleri), JavaScript
- Bootstrap 4, jQuery 3.2.1, Owl Carousel 2, Font Awesome 4.7
- Chart.js (grafikler)
- Google Fonts: Cormorant Garamond ve Jost
- Web Storage API (localStorage / sessionStorage)
- GitHub Pages (yayınlama)

## Klasör Yapısı

```
├── index.html               Ana sayfa
├── hakkimizda.html          Hakkımızda
├── misyon-vizyon.html       Misyon-Vizyon
├── categories.html          Ürün listesi ve filtreler
├── product.html             Ürün detayı (?id=...)
├── cart.html / checkout.html  Sepet ve ödeme
├── stil-danismanligi.html   Stil Asistanı ve randevu
├── tasarim-atolyesi.html    Özel tasarım talebi
├── musteri-hizmetleri.html  SSS ve sipariş takibi
├── duyurular.html           Tüm duyurular
├── sayilarla-biz.html       İstatistik grafikleri
├── contact.html             Harita ve iletişim formu
├── admin/                   Yönetim paneli
├── js/                      Veri (urunler.js) ve sayfa betikleri
├── styles/                  Şablon stilleri + mahpera-theme.css
├── images/                  Ürün ve site görselleri
├── dosyalar/                Duyuru ekleri (PDF, Word)
└── rapor/                   Proje raporu görselleri
```

## Çalıştırma

Kurulum gerekmez. Canlı siteyi açabilir ya da depoyu indirip `index.html` dosyasını tarayıcıda açabilirsiniz.

---

Şablon: [Colorlib](https://colorlib.com) · Tasarım ve geliştirme: **Ayşe Nur Duran**
