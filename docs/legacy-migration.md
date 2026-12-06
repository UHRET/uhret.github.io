# Eski siteden rota geçişi

[English](#english)

`/` ve `/index.html` aynı ana sayfayı açar. Türkçe ana sayfa `#top`, `#main-content`, `#hakkimizda`, `#alanlar`, `#projeler`, `#hedef-takvimi`, `#ekip` ve `#iletisim` hedeflerini korur. İngilizce ana sayfa `/en/#about` ve `/en/#contact` hedeflerini korur. Dil bağlantıları eş sayfalara gider. Mevcut `uhret-language` tercihi yönlendirme üretmez. Önceki statik site dosyaları Eleventy çıktısına dahil edilmez.

## English

The static build preserves homepage fragment links, including English `/en/#about` and `/en/#contact`. Language links go to the equivalent page. The previous browser language preference does not redirect visits.
