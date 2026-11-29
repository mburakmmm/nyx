# Nyx UI — 5 dakikalık hızlı başlangıç

**Gereksinim:** Nox ≥ **2.2.113**, freestanding WASM için `PATH` üzerinde Zig **0.16.0**, Nyx **≥ 0.30.21**.  
**Tel:** `nyx-ui 1` (paket sürümü değildir).  
Yazar yalnız **Nox** yazar. `examples/ui*` altındaki HTML/JS köprüdür; ilk sayfa için onu düzenlemezsiniz.

## 1. Statik sayfa (olay yok)

Nyx depo kökünden (veya yayımlanmış etiketin kopyasından):

```text
noxc build --target wasm32-freestanding examples/ui/hello.nox -o examples/ui/hello.wasm
python3 -m http.server 8765
```

`http://127.0.0.1:8765/examples/ui/index.html` açın. Başlık **Merhaba**, düğme **Tamam**, kaçırılmış script metni görünür.  
`?hata=1` satırı `nyx ui protokolü uyumsuz` yazar; `#app` boş kalır.

Sayfa kaynağı (`examples/ui/hello.nox`):

```nox
import nyx.ui
from nyx.ui import Node

page: Node = nyx.ui.root()
nyx.ui.heading(page, "Merhaba", 1, "title")
nyx.ui.text(page, "Nyx UI", "lead")
nyx.ui.button(page, "Tamam", "ok", "save")
print(nyx.ui.render(page))
```

## 2. Etkileşimli sayfa (olay + durum)

`--asyncify` zorunludur. Bu derlemede `wasm-opt` gerekir.

```text
noxc build --target wasm32-freestanding --asyncify examples/ui/counter.nox -o examples/ui/counter.wasm
python3 -m http.server 8765
```

`http://127.0.0.1:8765/examples/ui/counter.html` açın. Oturum A ve B ayrı WASM örnekleridir. Tıklama sayfayı yenilemez.

Kendi sayfanız için iskelet:

```text
nyx generate ui my_ui
```

Yeniden derleme döngüsü: `docs/ui/REBUILD.md`. Ürün demosu: `examples/ui/studio.nox` → `/ui/studio.html`. Diğer: `shell.nox`, `flow.nox`, `feed.nox`, `charts.nox`.

## 3. Oturumlu CRUD (Nyx sunucu)

```text
noxc build --target wasm32-freestanding --asyncify examples/ui/notes.nox -o examples/ui/notes.wasm
noxc run examples/ui/server.nox
```

`http://127.0.0.1:8766/ui/notes.html` açın. Hesaplar: `ada` / `ada-pass-9`, `bor` / `bor-pass-9`. Parola WASM içinde yoktur. RPC adları allowlist’tir; `docs/ui/SECURITY.md`.

## Yazar garantisi (HTML/CSS yok)

- Sayfa mantığı ve görünüm seçimleri yalnız Nox (`nyx.ui.*` token’ları).
- **Yasak:** `className`, style string, ham HTML, serbest CSS, `innerHTML`.
- Kanıt demosu: `examples/ui/studio.nox` → `noxc run examples/ui/server.nox` → `/ui/studio.html` (dashboard, form, dialog, layout, kabuk).
- Ölçü (29 Kas 2026): `studio.wasm` ≈ 409 KiB, `hello.wasm` ≈ 63 KiB, `feed.wasm` ≈ 192 KiB.

## Sonraki

| Belge | Konu |
|---|---|
| `docs/ui/API.md` | Genel Nox yüzeyi |
| `docs/ui/DEPLOY.md` | Vekil ve üretim bayrakları |
| `docs/ui/TROUBLESHOOTING.md` | Tel, Zig, göç |
| `examples/ui/desk.*` | Form, sekme, geçmiş |
| `examples/ui/board.*` | Tablo, sıra, sayfa |

English: `docs/ui/QUICKSTART.md`.
