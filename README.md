# Şafak Sayar

Tailwind CSS ile yazılmış, telefonda ana ekrana eklenebilen (PWA) şafak sayar. Sunucu gerekmez, çevrimdışı çalışır, veriler cihazda saklanır.

## Telefonda uygulama gibi kurma
- Android (Chrome): menü → **Uygulamayı yükle / Ana ekrana ekle**
- iPhone (Safari): Paylaş → **Ana Ekrana Ekle**

## Görsel temalar
Eski projedeki `temalar` klasörünün içindekileri bu depodaki `temalar/` klasörüne kopyala. Dosya yoksa tema düz renkle görünür. Ayarlar sekmesinden kendi görselini de ekleyebilirsin.

## Geliştirme
```
npm install
npm run dev     # Tailwind'i izler
```
`index.html`'i yerel sunucuyla aç (ör. `python -m http.server`). Servis çalışanı için `file://` yerine sunucu gerekir.

## Eski verileri taşıma
Masaüstü sürümünün `%APPDATA%\SafakSayar\veri.json` dosyasını Ayarlar → **İçe aktar** ile yükle.

Sonuçlar tahminidir; kesin terhis tarihi için birlik kayıtları geçerlidir.
