# Top5 Scraper — Kurulum ve Deploy Rehberi

Bu küçük servis, Trendyol'un "Çok Satanlar" kategori sayfalarını **gerçek bir tarayıcı motoruyla**
(Playwright + Chromium) açar ve ilk birkaç ürünü çeker. Ücretsiz Render.com hesabıyla, kredi kartı
gerekmeden barındırabilirsin.

## Neden bu gerekli (kısa hatırlatma)

Tarayıcıda çalışan statik bir HTML sayfası bunu asla güvenilir şekilde yapamaz — Trendyol'un ürün
listesi sayfa yüklendikten SONRA JavaScript ile geliyor ve site bot trafiğini engelliyor. Bu servis
gerçek bir Chromium tarayıcısı çalıştırdığı için bu iki sorunu da çözüyor. CORS sorunu da olmuyor
çünkü artık kendi backend'ine istek atıyorsun, Trendyol'a değil.

## Adım 1 — GitHub'a yükle

1. [github.com](https://github.com)'da ücretsiz bir hesap aç (yoksa).
2. Yeni bir repo oluştur (örn. `top5-scraper`), **public** yapabilirsin.
3. Bu klasördeki `index.js`, `package.json` ve bu `README.md` dosyalarını o repoya yükle
   (GitHub'ın web arayüzünden "Add file → Upload files" ile sürükle-bırak yapabilirsin,
   komut satırı bilmene gerek yok).

## Adım 2 — Render.com'da deploy et

1. [render.com](https://render.com)'a git, GitHub hesabınla ücretsiz kaydol (kredi kartı istemez).
2. Dashboard'da **"New +" → "Web Service"** seç.
3. Az önce yüklediğin GitHub reposunu seç ve bağla.
4. Ayarlar:
   - **Name:** istediğin bir isim (örn. `top5-scraper`)
   - **Region:** Frankfurt (Türkiye'ye en yakın, varsa)
   - **Branch:** main
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** **Free**
5. **"Create Web Service"** butonuna bas. İlk build birkaç dakika sürer (Playwright'ın
   tarayıcı dosyalarını indirmesi gerekiyor, bu yüzden normal bir Node projesine göre
   biraz daha uzun sürer — sabırlı ol, bu normal).
6. Build bitince Render sana bir URL verecek, örn:
   `https://top5-scraper-xxxx.onrender.com`

## Adım 3 — Test et

Tarayıcında şunu aç (ilk istek servisi "uyandırdığı" için 30-60 saniye + tarama süresi kadar
bekleyebilir, sabırlı ol):

```
https://top5-scraper-xxxx.onrender.com/api/top5
```

Eğer `products` alanları doluysa harika, çalışıyor demektir. **Eğer `products: []` (boş) dönüyorsa**,
Trendyol'un sayfa yapısı `index.js` içindeki `SELECTORS` objesindeki tahminlerimden farklı demektir —
dosyanın en üstündeki yorumda nasıl düzelteceğin anlatılıyor (tarayıcıda sayfayı aç, bir ürüne sağ
tıkla → "İncele", doğru class isimlerini bul, `SELECTORS`'ı güncelle, GitHub'a tekrar yükle — Render
otomatik yeniden deploy eder).

## Adım 4 — Bu URL'i Top5 Fırsat sayfasına bağla

`urun-radar.html` dosyasındaki **Top 5 Fırsat** sayfasında, sağ tarafta artık bir
**"🔴 Canlı Tarama"** kutusu göreceksin. Oraya yukarıda aldığın Render URL'ini
(`https://top5-scraper-xxxx.onrender.com`) yapıştır ve "Şimdi Tara" butonuna bas.

## Önemli sınırlamalar (dürüst olmak gerekirse)

- **Ücretsiz Render planı 15 dakika kullanılmayınca uyur.** İlk istek 30-60 saniye "uyanma" süresi
  alır, bu normal — sabırsızlanma.
- **Trendyol sayfa yapısını değiştirirse** scraper bozulabilir, `SELECTORS`'ı güncellemen gerekir.
- **Bu sadece kategori bazlı "Çok Satanlar" verisi** — Trendyol'un iç algoritmasının tam olarak
  neye göre sıraladığını bilmiyoruz (satış mı, favori mi, gösterim mi) çünkü bunu resmi olarak
  açıklamıyorlar. Sayfada "Çok Satanlar" filtresiyle gösterilen sıra neyse onu çekiyoruz.
- Bunu ticari ölçekte / sık sık çalıştırırsan Trendyol'un kullanım şartlarını kontrol etmen
  senin sorumluluğunda.
