# UHRET Website 2.0

[English](docs/en/README.md)

UHRET Website 2.0, öğrencilerin yürüttüğü UHRET topluluğunun web sitesidir. Türkçe varsayılan dildir. İngilizce sayfalar `/en/` altında ortak kayıtlardan üretilir. Site, proje kataloğu, üye ve takım dizinleri, etkinlik arşivi ve galeriyi içerir. Tema seçimi ve 404 sayfasındaki Fenix Snake de kullanılabilir. Kurumsal beyanlar, iletişim kanalları ve proje görselleri için [yayın koşulları](docs/publication.md) geçerlidir.

[Canlı site](https://oztimurlarmtaluhret.tech/) · [English site](https://oztimurlarmtaluhret.tech/en/)

Eleventy bir statik site üreticisidir. Nunjucks şablonları ile `content/` ve `src/_data/` altındaki JSON kayıtlarını birleştirip GitHub Pages için HTML dosyaları oluşturur. Projeler takım, kategori ve aşamaya göre süzülebilir. Gezinme ve katalog JavaScript kapalıyken de kullanılabilir. [Mimari ve bütçeler](docs/adr/001-static-site.md) · [Tasarım](DESIGN.md) · [Rotalar ve kapsam](PRODUCT.md)

## Yerel çalışma

Git, Python 3 ve [`.nvmrc`](.nvmrc) ile [`package.json`](package.json) dosyalarında belirtilen Node.js/npm sürümleri gerekir. Tam denetim `python3` komutunu arar. Windows’ta bu komut için WSL kullanabilirsiniz. nvm kullanıyorsanız depo kökünde `nvm install` ve `nvm use` çalıştırın.

```sh
git clone https://github.com/UHRET/uhret.github.io.git uhret-website
cd uhret-website
npm ci --ignore-scripts
npm run dev
```

Geliştirme sunucusu `http://127.0.0.1:8080/` adresinde `_preview/` çıktısını gösterir. Sunucuyu Ctrl+C ile durdurabilirsiniz. Üretim eşdeğerini ayrı terminalde derleyip sınayın.

```sh
npm run build
npm run check
python3 -m http.server 4173 --bind 127.0.0.1 --directory _site
```

Üretim önizlemesi `http://127.0.0.1:4173/` adresindedir. Onay bekleyen içeriğin yerel incelemesi ve yayımlama adımları için [bakım kılavuzuna](MAINTENANCE.md) bakın.

## Katkı ve kullanım

[Katkı rehberi](CONTRIBUTING.md) · [Davranış kuralları](CODE_OF_CONDUCT.md) · [Güvenlik](SECURITY.md) · [Yol haritası](ROADMAP.md) · [Sürüm notları](CHANGELOG.md)

Yetkisi doğrulanmış özgün site kaynak kodu [GPL-3.0-only](LICENSE) kapsamındadır. Görsel kimlik, içerik ve üçüncü taraf varlıkları için ayrı haklar geçerlidir. [Lisans kapsamı ve varlık envanteri](BRAND.md)
