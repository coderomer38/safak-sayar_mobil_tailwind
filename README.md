# Şafak Sayar

Askerlik şafak sayar. Sevk tarihi, izin ve ceza günlerini gir; terhis tarihini, kalan günü ve yüzde ilerlemeyi gör.
Telefonda ve bilgisayarda çalışır, ana ekrana eklenince uygulama gibi açılır, internetsiz de çalışır.

Bilgiler yalnızca kullanıcının kendi cihazında (tarayıcı belleğinde) saklanır, sunucuya gönderilmez.

## GitHub Pages ile yayınlama
1. github.com'da yeni bir repo aç (örn. `safak-sayar`), **Public** seç.
2. Bu klasörün **içindekileri** (index.html, sw.js, manifest.webmanifest, ikonlar, `temalar` klasörü, `.nojekyll`) repoya yükle.
3. Repo sayfasında **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, klasör = `/ (root)` → **Save**.
4. 1-2 dakika sonra adres hazır: `https://KULLANICI_ADIN.github.io/safak-sayar/`

## Güncelleme
Dosyaları değiştirip yükledikten sonra `sw.js` içindeki `SURUM` değerini artır (örn. `safak-v2-2`), böylece kullanıcılarda yeni sürüm yüklenir.

## Not (telif)
`temalar` klasöründeki anime ve futbol görselleri başkalarına aittir. Public repoda bu görseller telif talebiyle kaldırılabilir.
Kaldırmak istersen ilgili jpg dosyasını sil ve `index.html` içindeki `TEM` listesinden o satırı çıkar.
