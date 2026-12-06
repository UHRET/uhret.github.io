# UHRET Website 2.0

[English](docs/en/README.md)

UHRET Website 2.0, öğrencilerin yürüttüğü UHRET topluluğunun web sitesidir. Türkçe varsayılan dildir. İngilizce sayfalar `/en/` altında ortak kayıtlardan üretilir. Kaynak ağacı beş proje kaydını, tema seçeneklerini, UHRET marka görsellerini ve Fenix Snake’i içerir. Kurumsal beyanlar, iletişim kanalları ve proje görselleri için [yayın koşulları](docs/publication.md) geçerlidir.

Eleventy 3 ve Nunjucks, `content/` ve `src/_data/` altındaki JSON kayıtlarından statik HTML üretir. CSS, font ve görseller yerelden sunulur. Tema ve 404 oyunu küçük istemci betikleriyle eklenir. Site gezinmesi ve katalog JavaScript kapalıyken de kullanılabilir. Üretim hedefi GitHub Pages’tir. [Mimari ve bütçeler](docs/adr/001-static-site.md) · [Tasarım](DESIGN.md) · [Rotalar ve kapsam](PRODUCT.md)

## Yerel çalışma

Python 3 ile [`.nvmrc`](.nvmrc) ve [`package.json`](package.json) dosyalarındaki Node.js ve npm sürümlerini kullanın. nvm kullanıyorsanız depo kökünde `nvm install` ve `nvm use` çalıştırın.

```sh
npm ci --ignore-scripts
npm run dev
```

Geliştirme sunucusu `http://127.0.0.1:8080/` adresinde `_preview/` çıktısını gösterir. Üretim eşdeğerini ayrı terminalde derleyip sınayın.

```sh
npm run build
npm run check
python3 -m http.server 4173 --bind 127.0.0.1 --directory _site
```

Üretim önizlemesi `http://127.0.0.1:4173/` adresindedir. Onay bekleyen içeriğin yerel incelemesi ve yayımlama adımları için [bakım kılavuzuna](MAINTENANCE.md) bakın.

## Katkı ve kullanım

[Katkı rehberi](CONTRIBUTING.md) · [Davranış kuralları](CODE_OF_CONDUCT.md) · [Güvenlik](SECURITY.md) · [Yol haritası](ROADMAP.md) · [Sürüm notları](CHANGELOG.md)

Yetkisi doğrulanmış özgün site kaynak kodu [GPL-3.0-only](LICENSE) kapsamındadır. Görsel kimlik, içerik ve üçüncü taraf varlıkları için ayrı haklar geçerlidir. [Lisans kapsamı ve varlık envanteri](BRAND.md)
