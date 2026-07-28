/**
 * Top5 Fırsat — Gerçek Zamanlı Tarayıcı Tabanlı Scraper
 * ------------------------------------------------------
 * Bu sunucu, Trendyol'un "Çok Satanlar" sıralamasıyla (sst=BEST_SELLER) filtrelenmiş
 * kategori sayfalarını GERÇEK bir tarayıcı motoruyla (Playwright + Chromium) açar,
 * JS'in ürünleri yüklemesini bekler ve ilk birkaç ürünü kazır.
 *
 * ÖNEMLİ — DÜRÜST NOT:
 * Aşağıdaki CSS seçicileri (SELECTORS objesi) Trendyol'un genel DOM yapısına dayanan
 * en iyi tahminimdir. Trendyol sayfa yapısını haber vermeden değiştirebilir. Eğer
 * /api/top5 endpoint'i boş sonuç dönerse, önce SELECTORS objesini güncellemen gerekir:
 * 1) Trendyol'da bir "Çok Satanlar" kategori sayfası aç (örn. CATEGORIES altındaki bir link)
 * 2) Bir ürün kartına sağ tıklayıp "İncele" (Inspect) de
 * 3) Kart, başlık, fiyat, resim, link için doğru class isimlerini bul
 * 4) Aşağıdaki SELECTORS'ı güncelle
 *
 * Bu dosya "dene, başarısız olursa sessizce boş dön" mantığıyla yazıldı — yanlış/eski
 * veri asla göstermez, sadece o kategori için boş array döner.
 */

const express = require('express');
const cors = require('cors');
const { chromium } = require('playwright');

const app = express();
app.use(cors()); // herkese açık — bu senin kendi backend'in, istediğin kadar kısıtlayabilirsin

const PORT = process.env.PORT || 3000;

// Taranacak kategoriler — Trendyol'un "Çok Satanlar" sıralama parametresiyle (sst=BEST_SELLER)
const CATEGORIES = [
  { key: 'kadin-giyim', name: 'Kadın Giyim', url: 'https://www.trendyol.com/kadin-giyim-x-g1-c82?sst=BEST_SELLER' },
  { key: 'elektronik', name: 'Elektronik', url: 'https://www.trendyol.com/elektronik-x-c104024?sst=BEST_SELLER' },
  { key: 'ev-yasam', name: 'Ev & Yaşam', url: 'https://www.trendyol.com/ev-tekstili-x-c94?sst=BEST_SELLER' },
  { key: 'kozmetik', name: 'Kozmetik', url: 'https://www.trendyol.com/kozmetik-x-c89?sst=BEST_SELLER' },
  { key: 'petshop', name: 'Evcil Hayvan', url: 'https://www.trendyol.com/pet-shop-x-c1142?sst=BEST_SELLER' }
];

// En iyi tahmin seçiciler — yukarıdaki nota bak, güncelleme gerekebilir.
const SELECTORS = {
  card: '.p-card-wrppr, [class*="product-card"]',
  title: '.prdct-desc-cntnr-name, [class*="product-title"], h3, h4',
  price: '.prc-box-dscntd, .prc-box-sllng, [class*="price"]',
  image: 'img',
  link: 'a'
};

async function scrapeCategory(browser, cat) {
  const page = await browser.newPage({
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
    viewport: { width: 1366, height: 900 }
  });
  try {
    await page.goto(cat.url, { waitUntil: 'networkidle', timeout: 35000 });
    // Ürün kartları JS ile geldiği için kısa bir ek bekleme + hafif scroll (lazy-load tetikler)
    await page.waitForSelector(SELECTORS.card, { timeout: 15000 }).catch(() => {});
    await page.evaluate(() => window.scrollBy(0, 1200));
    await page.waitForTimeout(1500);

    const products = await page.$$eval(
      SELECTORS.card,
      (cards, sel) => cards.slice(0, 3).map(card => {
        const titleEl = card.querySelector(sel.title);
        const priceEl = card.querySelector(sel.price);
        const imgEl = card.querySelector(sel.image);
        const linkEl = card.querySelector(sel.link);
        return {
          title: (titleEl?.textContent || imgEl?.alt || '').trim(),
          price: (priceEl?.textContent || '').trim(),
          image: imgEl?.src || null,
          link: linkEl?.href || null
        };
      }),
      SELECTORS
    );

    return { category: cat.name, key: cat.key, products: products.filter(p => p.title) };
  } catch (err) {
    return { category: cat.name, key: cat.key, products: [], error: err.message };
  } finally {
    await page.close();
  }
}

app.get('/api/top5', async (req, res) => {
  const started = Date.now();
  let browser;
  try {
    browser = await chromium.launch({ args: ['--no-sandbox', '--disable-setuid-sandbox'] });
    const results = [];
    // Sıralı tarıyoruz (paralel değil) — ücretsiz sunucu kaynağı kısıtlı, hız yerine
    // güvenilirliği tercih ediyoruz. Toplamda ~1-3 dakika sürebilir.
    for (const cat of CATEGORIES) {
      results.push(await scrapeCategory(browser, cat));
    }
    res.json({
      updatedAt: new Date().toISOString(),
      tookMs: Date.now() - started,
      results
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (browser) await browser.close();
  }
});

app.get('/', (req, res) => {
  res.send('Top5 Scraper çalışıyor. Canlı veri için GET /api/top5 çağır (1-3 dakika sürebilir).');
});

app.listen(PORT, () => {
  console.log(`Top5 scraper ${PORT} portunda çalışıyor`);
});
