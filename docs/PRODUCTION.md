# Nyx üretim planı

Sürüm **0.32.0**. Nox **≥ 2.9.0**. Hedef kapı geçince **1.0**. HTTP/3 kapalı kalır.

Üretim burada şu demek: bir uygulama kayıt, veri, iş, dosya ve arayüzü tek Nox sürecinde taşır, süreç ölünce iş yarım kalmaz, göç veri silmez, sırlar ortamdan gelir. Rails’in yirmi yıllık eklenti pazarı bu kapı değildir.

## Dışarıda

Bunlar üretim kapısını tutmaz.

- OAuth, OIDC, 2FA
- Flutter / Material kopyası, binlerce hazır bileşen
- Eklenti mağazası
- Durum koruyan HMR
- HTTP/3
- Canvas sanal liste

## Kapı

| # | Faz | Bitti sayılması |
|---|---|---|
| 1 | Üretim tanımı | Bu dosya. Dışarıdakiler kod hedefi değil |
| 2 | Veri tek kapı | `nyx.orm` aynı çağrı (tamam). Yukarı göç `DROP TABLE` ve `TRUNCATE` reddeder. `005` artık sütun ekler |
| 3 | Kimlik | `nyx.accounts` kayıt, giriş, çıkış, kilitleme, sıfırlama (tamam). Üretim `install` `ada` / `bor` yazmaz |
| 4 | İş | Çökünce kiralama biter, deneme sayılır, beşincide ölü. `nyx jobs dead` listeler. Worker `jobs/worker.nox` ayrı süreç |
| 5 | Dosya | Kök `storage_path`. Sahip ve kota zorunlu. `store_http` sözleşmesi `storage.nox` içinde. Tavan 64 MiB. Özet `sha256_file` ile akar |
| 6 | Gözlem | `/health` ve `/ready` lehçede `SELECT 1` (tamam). Üretim logu JSON ve açık. `X-Request-Id` yanıtta |
| 7 | Arayüz | `install_core` hesap ve `storage_path` (tamam). Reload yalnız `development` ve `data-nyx-dev`. Yönetim kabuğu `noindex`. Kamuya açık sayfa: `document` / `article`, canonical, Open Graph, JSON-LD, `robots.txt`, `sitemap.xml`. Hata sayfaları `noindex` |
| 8 | Köpek maması | Blog örneği: kayıt, yazı, iş ile posta, UI admin. CI SQLite yeşil, Postgres dumanı yeşil |
| 9 | 0.31 beta | API listesi dondurulur. Listeye `nyx.ui_ssr` `document`, `article`, `robots_txt`, `sitemap_xml` dahildir. Kıran değişiklik ancak sonraki ana sürümde |
| 10 | 1.0 | 8. faz iki hafta dışarıda ayakta. Açık veri kaybı ve kimlik deliği yok |

## Sıra

2, veriyi sabitler. 3, kimliği tek şemaya bağlar. 4 ve 5 birbirini beklemez ama 2’den sonra gelir. 6 her fazın yanına log ekler, kapanışı 6. fazdadır. 7, 3 ve 5 bitmeden başlamaz. 8 hepsini bir uygulamada toplar. 9 ve 10 etiket işidir, özellik işi değil.

## Şimdi

Faz 1–7 tamam. Sıradaki iş Faz 8.
