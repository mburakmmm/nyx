# Nyx UI — yeniden derleme

Wasm sıcak yükleme yoktur. Sayfa `.nox` değişince wasm’i yeniden üretin; tarayıcıyı yenileyin.

## Tek sefer

```text
nyx ui build path/to/page.nox
```

Eşdeğeri:

```text
noxc build --target wasm32-freestanding --asyncify path/to/page.nox -o path/to/page.wasm
```

Olay/`fetch` yoksa `--asyncify` gerekmez (`hello.nox`).

## İzleme (`nyx ui dev`)

```text
nyx ui dev path/to/page.nox
```

Sayfa ve `import nyx.*` / `from nyx.*` ile çözülen yerel `.nox` bağımlılıklarının mtime’ı izlenir (500 ms). Statik/UI sunucu ayrı terminalde (`noxc run examples/ui/server.nox`).

## Elle hot-ish

```text
echo path/to/page.nox | entr -c noxc build --target wasm32-freestanding --asyncify path/to/page.nox -o path/to/page.wasm
```

İsteğe bağlı tam yenileme: Nox’tan `nyx.ui.request_reload()` → köprü `H reload` ile `location.reload()`.

## Runtime yolları

Köprü: `/ui/runtime/session.js` (shim: `/ui/spike/*`).

## Şablon

```text
nyx generate ui my_ui
```
