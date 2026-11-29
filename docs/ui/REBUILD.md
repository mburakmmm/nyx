# Nyx UI — yeniden derleme

Wasm sıcak yükleme yoktur. Sayfa `.nox` değişince wasm’i yeniden üretin; tarayıcıyı yenileyin.

## Tek sefer

```text
noxc build --target wasm32-freestanding --asyncify path/to/page.nox -o path/to/page.wasm
```

Olay/`fetch` yoksa `--asyncify` gerekmez (`hello.nox`).

## İzleme döngüsü (hot-ish)

Depo kökünden, macOS `fswatch` veya `entr` ile:

```text
# entr (sayfa kaydedilince derle)
echo path/to/page.nox | entr -c noxc build --target wasm32-freestanding --asyncify path/to/page.nox -o path/to/page.wasm
```

```text
# fswatch
fswatch -o path/to/page.nox | xargs -n1 -I{} noxc build --target wasm32-freestanding --asyncify path/to/page.nox -o path/to/page.wasm
```

Statik sunucu ayrı terminalde (`python3 -m http.server` veya `noxc run examples/ui/server.nox`). Derleme bitince tarayıcıda yenilemek yeterlidir.

İsteğe bağlı tam yenileme: Nox’tan `nyx.ui.request_reload()` → köprü `H reload` ile `location.reload()`.

## Şablon

```text
nyx generate ui my_ui
```

`templates/ui` kopyalanır. Köprü yolları Nyx kökünden servis edilmesini ister (`examples/ui-spike`, `ui/styles`).
