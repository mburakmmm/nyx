# Nyx UI arıza notu

`import: module not found` ve `nyx.ui`: eski `nox.lock` `v0.30.11` ağacını çözer. O etikette bu modüller yoktur. `v0.30.21` onları taşır. CI, paketi çalışma kopyasına çevirir. `nox.lock` depoya yazılmaz.

`nyx ui protokolü uyumsuz`: ilk satır `nyx-ui 1` değildir. `#app` boş kalır. `?hata=1` bu yolu açar.

`wasm-opt` yok: `--asyncify` derlemesi durur. `hello.nox` bu bayrak olmadan derlenir.

`hata: csrf`: çıkıştan sonra eski jeton kullanıldı. İstemci yeni `GET /ui/session` alır.

`prepare failed: no such table`: göç dosyası eksik veya yanlış yolda. Nox **2.2.113**’te `Connection.execute` birden fazla cümleyi sırayla çalıştırır; UI göçleri yine tek cümle dosya olarak kalır.

Yalıtık threads sayfası (`/ui/threads.html`) COOP/COEP ister. Nox ADR-015: ana wasm iş parçacığı Worker’dır; sayfa `Atomics.wait` yapmaz; tüm Worker’ları sayfa açar (`probeThreads` / `runNoxThreads`). Chromium’da `kod 0 threads-ok` doğrulandı (29 Kas 2026). Firefox bu turda denenmedi. `COOP` kapalı ürün sayfaları işçide tek wasm tutar (`/ui/load.html`).

Sayaç iki örnektir. Birindeki tıklama diğerinin sayısını değiştirmez.

## IME

`input` olayında `isComposing === true` iken host satır göndermez. Bileşim bitince sonraki `input` işlenir. Ayrı bir IME oturum testi CI’de yoktur; davranış `examples/ui-spike/session.js` içindedir.

## Çevrimdışı

Ağ kesilince `nyx.ui_net` `hata: ag` veya `iptal` döner. Otomatik yeniden bağlanma yoktur. Kullanıcı eylemi (yeniden dene / yeniden giriş) gerekir. `examples/ui/forms.nox` yükleme hatasında `Yeniden dene` gösterir.

## Ölçüm (yeniden)

29 Kasım 2026, bu makine / CI `ui` işi. `hello.wasm` freestanding (asyncify yok). `forms.wasm` `--asyncify`. Ölçülmeyen hız iddiası yok.

| Artifacts | Bayt |
|---|---|
| `examples/ui/hello.wasm` | 72794 |
| `examples/ui/forms.wasm` (`--asyncify`) | 296270 |

Tarayıcı CI: Chromium ve Firefox, `examples/ui-spike/ci-browser.mjs` (`NYX_BROWSER`).
