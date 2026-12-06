# Marka varlıkları ve lisans kapsamı

[English](docs/en/BRAND.md)

## Yazılım lisansı

[GNU GPL sürüm 3](LICENSE), **GPL-3.0-only** olarak, hakları doğrulanmış özgün site uygulama koduna uygulanır. Buna Eleventy yapılandırması, Nunjucks şablonlarının uygulama bölümleri, CSS, JavaScript, derleme ve test kodu ile Fenix Snake uygulaması dahildir. Bir dosyaya gömülü üçüncü taraf simge yolu veya özgün marka çizimi, dosyanın geri kalanındaki kodun lisansını devralmaz. `package.json` lisans alanı yazılımı ifade eder. Önceki katkıları yeniden dağıtmadan önce hak zincirini doğrulayın.

## Varlık envanteri

Yerel kaynak taslağı yalnız lisansı doğrulanmış fontu ve Octicon’u içerir. Marka tablosundaki görsel yolları ilk yayının hedeflerini belirtir.

| Varlık | Dosya ve kullanım | Hak durumu |
|---|---|---|
| UHRET amblemi | `src/assets/brand/uhret.webp`, başlık, alt bilgi ve favicon. `uhret-social.png`, amblemli paylaşım kartı. | Amblem topluluk içinde üretildi. Özgün çizim ve türevler için site ve kamusal kaynak dağıtımı ayrı teyit bekliyor. |
| Fenix | `src/assets/brand/fenix.webp`, ana sayfa ve 404 maskotu. `fenix-game.webp`, oyundaki Fenix türevi. | Özgün çizim topluluk içinde üretildi. Maskot ile oyun ve paylaşım türevleri için kullanım kapsamı ayrı kaydedilir. |
| Bricolage Grotesque | `src/assets/fonts/bricolage-650.woff2`, yerel web yazı tipi. | SIL OFL 1.1. Mevcut alt küme aynı baytlarla yeniden üretildi. [Üretim tarifi](#yazı-tipi-alt-kümesini-yeniden-üretme) · [Dağıtılan OFL bildirimi](src/assets/fonts/OFL-Bricolage.txt) |
| GitHub işareti | `src/_includes/social-icon.njk` içindeki Octicons `mark-github-16` yolu, alt bilgideki GitHub bağlantısı. | Kod çizimi MIT bildirimiyle dağıtılır. GitHub marka kullanım koşulları ayrıca geçerlidir. [Octicons](https://github.com/primer/octicons/blob/ea8e6bb79894cc7e85564ee9b53d86b418738d04/icons/mark-github-16.svg) · [MIT](src/assets/brand/LICENSE-Octicons.txt) · [GitHub logosu](https://github.com/logos) |
| Instagram, LinkedIn, TikTok ve X | Kanal adlarıyla erişilebilir metin bağlantıları. | Marka çizimi dağıtımı için gerekli koşullar doğrulanamadığı için metin kullanılır. Kanalın yayın durumu kendi içerik kaydına bağlıdır. |
| Takım kimlikleri ve proje görselleri | Takım logoları, proje ekran görüntüleri, CALY karakteri ve üçüncü taraf medya. | Dosya, sürüm, hak sahibi, kredi, site gösterimi ve kaynak dağıtımı ayrı teyit gerektirir. Korumalı inceleme kopyaları ayrı tutulur. |
| Okul fotoğrafı | Gelecekteki Hakkımızda görseli. | Fotoğrafçı, okul ve varsa ayrıca gerekli izinler belgelenir. Yazılım lisansı dışında kalır. [Fotoğraf iş akışı](MAINTENANCE.md#okul-fotoğrafı) |
| Diğer malzeme | Editoryal metinler, dış veri setleri, dış depolardaki varlıklar ve diğer üçüncü taraf malzeme. | Her malzeme kendi izin ve lisansına tabidir. Editoryal içeriğe genel bir yeniden kullanım lisansı verilmedi. |

## İzinler ve temsil

Bu belge UHRET veya Fenix görsellerini çoğaltma, değiştirme ya da yeniden dağıtma izni vermez. Kamusal sitenin kendisi, Git deposu, türevler ve başka bir projede kullanım için kapsamı dosya bazında yetkili hak sahipleriyle doğrulayın. UHRET adına konuştuğunuz, resmî bir bağlantınız veya onayınız olduğu izlenimini yaratacak kullanımlardan kaçının.

Ek izin için [UHRET’in GitHub organizasyonu](https://github.com/UHRET) üzerinden teyit edilmiş iletişim yolunu kullanarak yetkili temsilciye başvurun. Dosyayı, kullanım amacını, dağıtım yerini ve planlanan değişiklikleri açıklayın. Belirli bir gelen kutusunun atanması ve izin verme yetkisi [yayın onaylarında](docs/publication.md) değerlendirilir.

## Yazı tipi alt kümesini yeniden üretme

Google Fonts dağıtımındaki Bricolage Grotesque 1.001, Atelier Triay'ın `84745e5b96261ae5f8c6c856e262fe78d1d6efdd` revizyonuna dayanır. Sabitlenen OFL bildirimi ayrılmış font adı beyanı içermez. Alt küme aynı telif ve SIL OFL 1.1 bildirimiyle dağıtılır. [Google Fonts dağıtımı](https://github.com/google/fonts/commit/b9f6c712059d72742282ebdf06eadfc264c827f3) · [OFL bildirimi](https://github.com/google/fonts/blob/b9f6c712059d72742282ebdf06eadfc264c827f3/ofl/bricolagegrotesque/OFL.txt)

Aşağıdaki komutları FontTools 4.62.1 ve Brotli 1.2.1 bulunan geçici bir dizinde çalıştırın. Sabit zaman damgası özgün WOFF2 dosyasındaki başlık zamanını korur.

```bash
base=https://raw.githubusercontent.com/google/fonts/b9f6c712059d72742282ebdf06eadfc264c827f3/ofl/bricolagegrotesque
curl -fsSL "$base/BricolageGrotesque%5Bopsz%2Cwdth%2Cwght%5D.ttf" -o upstream.ttf
sha256sum -c <<'HASHES'
413e7357809ddd12fd80a96a8a396de0e401638d4acd3cb3e37532f0472ac682  upstream.ttf
HASHES
export SOURCE_DATE_EPOCH=1796098335
python3 -m fontTools.varLib.instancer upstream.ttf opsz=32 wdth=98 wght=650 -o instance.ttf
python3 -m fontTools.subset instance.ttf --flavor=woff2 \
  --unicodes='U+0000-017F,U+2000-206F,U+2190-2199' --layout-features='*' \
  --output-file=bricolage-650.woff2
sha256sum -c <<'HASHES'
52fd274de3749a4bb5f22ccc29752fd9a3362a187833191f974c77ce5defb62d  bricolage-650.woff2
HASHES
```
