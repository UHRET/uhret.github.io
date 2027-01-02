# Marka varlıkları ve lisans kapsamı

[English](docs/en/BRAND.md)

## Yazılım lisansı

[GNU GPL sürüm 3](LICENSE), **GPL-3.0-only** olarak, hakları doğrulanmış özgün site uygulama koduna uygulanır. Buna Eleventy yapılandırması, Nunjucks şablonlarının uygulama bölümleri, CSS, JavaScript, derleme ve test kodu ile Fenix Snake uygulaması dahildir. Bir dosyaya gömülü üçüncü taraf simge yolu veya özgün marka çizimi, dosyanın geri kalanındaki kodun lisansını devralmaz. `package.json` lisans alanı yazılımı ifade eder. Önceki katkıları yeniden dağıtmadan önce hak zincirini doğrulayın.

## Varlık envanteri

| Varlık | Dosya ve kullanım | Hak durumu |
|---|---|---|
| UHRET amblemi | `src/assets/brand/uhret.webp`, başlık, alt bilgi ve favicon. `uhret-social.png`, amblemli paylaşım kartı. | Amblem topluluk içinde üretildi. Hak sahipleri amblem ve paylaşım kartı için UHRET sitesinde gösterime ve kamusal UHRET Git deposunda dağıtıma izin verdi. |
| Fenix | `src/assets/brand/fenix.webp`, ana sayfa ve 404 maskotu. `fenix-game.webp`, oyundaki Fenix türevi. | Özgün çizim topluluk içinde üretildi. Hak sahipleri maskot ve oyun türevi için UHRET sitesinde gösterime ve kamusal UHRET Git deposunda dağıtıma izin verdi. |
| Bricolage Grotesque | `src/assets/fonts/bricolage-650.woff2`, yerel web yazı tipi. | SIL OFL 1.1. Mevcut alt küme aynı baytlarla yeniden üretildi. [Üretim tarifi](#yazı-tipi-alt-kümesini-yeniden-üretme) · [Dağıtılan OFL bildirimi](src/assets/fonts/OFL-Bricolage.txt) |
| GitHub işareti | `src/_includes/social-icon.njk` içindeki Octicons `mark-github-16` yolu, alt bilgideki GitHub bağlantısı. | Kod çizimi MIT bildirimiyle dağıtılır. GitHub marka kullanım koşulları ayrıca geçerlidir. [Octicons](https://github.com/primer/octicons/blob/ea8e6bb79894cc7e85564ee9b53d86b418738d04/icons/mark-github-16.svg) · [MIT](src/assets/brand/LICENSE-Octicons.txt) · [GitHub logosu](https://github.com/logos) |
| Sosyal simgeler | Instagram, LinkedIn, TikTok ve X için Bootstrap Icons 1.13.1 içindeki `instagram`, `linkedin`, `tiktok` ve `twitter-x` SVG yolları ortak alt bilgiye gömülür. | MIT bildirimi simge çizimlerini kapsar. Marka hakları ayrıdır. Alt bilgideki beş işaret yalnızca ilgili hesapları tanımlar ve platform onayı ima etmez. [Kaynak](https://github.com/twbs/icons/tree/v1.13.1/icons) · [MIT](src/assets/brand/LICENSE-Bootstrap-Icons.txt) |
| Proje görselleri | Beş projede küçük resim ve ayrıntı görseli. | Dosya ve kullanım koşulları [aşağıda](#proje-görselleri). |
| MTKB Bursa | `src/assets/gallery/mtkb-bursa-2026/` altında 21 fotoğraf ve önizlemeleri. | Fotoğraf kredisi UHRET. Site ve açık Git deposu için onaylıdır. Yazılım lisansı dışındadır. |
| CYBERPEAK’26 | `src/assets/gallery/cyberpeak-2026/` altında 12 fotoğraf ve önizlemeleri. | Fotoğraf kredisi UHRET. Web sitesi ve açık Git deposu için yayın izni verilmiştir. Yazılım lisansı dışındadır. |
| Okul fotoğrafı | Gelecekteki Hakkımızda görseli. | Fotoğrafçı, okul ve varsa ayrıca gerekli izinler belgelenir. Yazılım lisansı dışında kalır. [Fotoğraf iş akışı](MAINTENANCE.md#okul-fotoğrafı) |
| Diğer malzeme | Editoryal metinler, dış veri setleri, dış depolardaki varlıklar ve diğer üçüncü taraf malzeme. | Her malzeme kendi izin ve lisansına tabidir. Editoryal içeriğe genel bir yeniden kullanım lisansı verilmedi. |

## İzinler ve temsil

Bu belge UHRET veya Fenix görsellerini çoğaltma, değiştirme ya da yeniden dağıtma izni vermez. Kamusal sitenin kendisi, Git deposu, türevler ve başka bir projede kullanım için kapsamı dosya bazında yetkili hak sahipleriyle doğrulayın. UHRET adına konuştuğunuz, resmî bir bağlantınız veya onayınız olduğu izlenimini yaratacak kullanımlardan kaçının.

Ek izin için [UHRET’in GitHub organizasyonu](https://github.com/UHRET) üzerinden teyit edilmiş iletişim yolunu kullanarak yetkili temsilciye başvurun. Dosyayı, kullanım amacını, dağıtım yerini ve planlanan değişiklikleri açıklayın. Belirli bir gelen kutusunun atanması ve izin verme yetkisi [yayın onaylarında](docs/publication.md) değerlendirilir.

## Proje görselleri

320, 640 ve 1024 piksel WebP türevleri `src/assets/projects/` altında yer alır. Site kodunun GPL-3.0-only lisansı bu dosyalara yeni bir lisans vermez.

| Dosya öneki | Kaynak ve kapsam |
|---|---|
| `ares-` | 7Page’in ARES Mission Planner ekran görüntüsü, Jezero rotalarını ve USGS Astrogeology/MRO CTX arazi verisini gösterir. Site sahibinin 7 Aralık 2026 tarihli gayriresmî beyanına göre takım kaptanı, web sitesinde gösterime ve kamusal Git deposunda dağıtıma onay verdi. [Kaynak](https://github.com/baban9999ytr/ARES-Mission-Control/blob/322c226cc6a22571000f1381ec6b55f4dc697740/DATA_SOURCES.md) |
| `blindspot-` | QK norm paneli ve deney koşulları. Özgün panel Apache-2.0, NASA SAME/SAME-R verileri CC0-1.0. Karede üçüncü taraf makale görselleri ve 3B modeller yoktur. [Panel](https://github.com/eeea2222/QK-norm-UHRET/blob/42687192c02c9e8e6e1c8d0a18df40dcc1aec7ec/dashboard/index.html) · [Apache-2.0](src/assets/legal/BlindSpot-Apache-2.0.txt) · [Model C bildirimi](src/assets/legal/BlindSpot-Model-C-NOTICE.txt) |
| `caly-` | CALY 1.1 oyun ekranı. Kurgusal Ay sahnesi OpenAI ImageGen ile oluşturuldu. Site sahibinin 7 Aralık 2026 tarihli gayriresmî beyanına göre takım kaptanı, web sitesinde gösterime ve kamusal Git deposunda dağıtıma onay verdi. [Kaynak](https://github.com/Hakanefe25/caly-full/blob/c55f3597f0d4dc1f5875e34823b24dacda170f50/SOURCES.md) |
| `earthsona-` | EarthSona 0.1.1 sürüm adayı, Asteronix. Gece Işıkları, Okyanus Akıntıları, GEDI ve ISS Yıldırım görselleri NASA Scientific Visualization Studio’ya aittir. [Tam krediler](https://github.com/grassified/EarthSona/blob/f2b2a98ef39dcff86a256d19261f629317225225/docs/DATASETS.md) · [SVS dağıtım koşulları](https://svs.gsfc.nasa.gov/help/) |
| `solar-pulse-` | Site sahibinin sağladığı Solar Pulse demo paneli görüntüsü. Profil alanları maskelenmiştir. Site sahibinin 7 Aralık 2026 tarihli gayriresmî beyanına göre takım kaptanı, web sitesinde gösterime ve kamusal Git deposunda dağıtıma onay verdi. [Proje belgesi](https://github.com/ilyascinar593-ops/solar-pulse) |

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

## Takım logoları

Özgün kaynaklar UHRET yerel marka klasörünün `Marka/Logo/` bölümünde bulunan `7Page-UHRET.png`, `Asteronix-UHRET.png`, `CCEC-UHRET.png`, `Qknorm-UHRET.png` ve `Solar Pulse-UHRET.png` dosyalarıdır. Site sahibi v2.1.0 adayı için ilgili takım kaptanlarının özgün logoların site ve kamusal kaynak ağacında kullanımına izin verdiğini teyit etti. `src/assets/teams/` altındaki 144 ve 336 px WebP kopyalar renk, en-boy oranı ve saydamlığı korur. Marka hakları ilgili takımlara aittir.

## Fenix yörüngesi

[Altı tek renkli SVG](src/_includes/hero-orbits.njk) Simple Icons 16.42.0 ve yerel çizimleri kullanır. TS, JS ve CSS harfleri küçük boyut için yeniden çizildi. [Kaynaklar ve lisanslar](src/assets/brand/LICENSE-Orbit.txt). ARES, HTML5, CSS ve JavaScript kullanır. EarthSona, TypeScript ve Vite ile derlenir. BlindSpot Explorer modelleri Python kullanır. Simgeler proje teknolojilerini gösterir. Marka sahipleriyle ortaklık veya sponsorluk anlamı taşımaz.
