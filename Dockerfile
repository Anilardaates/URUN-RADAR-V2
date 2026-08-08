# 1. Playwright (tarayıcı motoru) kurulu hazır bir sistemi temel al
FROM mcr.microsoft.com/playwright:v1.40.1-bullseye

# 2. Çalışma klasörünü ayarla
WORKDIR /app

# 3. Gerekli kütüphane listelerini kopyala
COPY package.json package-lock.json ./

# 4. Kütüphaneleri temiz bir şekilde kur
RUN npm ci

# 5. Kalan tüm proje dosyalarını kopyala
COPY . .

# 6. Playwright Chromium tarayıcısını proje içine kur (Yönetici yetkisi build aşamasında halledilir)
RUN npx playwright install chromium

# 7. Uygulama Render'ın vereceği portu EXPOSE et (Kritik değil ama iyi uygulama)
EXPOSE 3000

# 8. Uygulamayı başlat komutu
CMD ["npm", "start"]