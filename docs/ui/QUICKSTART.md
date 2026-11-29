# Nyx UI — 5-minute quickstart

**Requires:** Nox ≥ **2.2.113**, Zig **0.16.0** on `PATH` for freestanding WASM, Nyx **≥ 0.30.21**.  
**Wire:** `nyx-ui 1` (not the package version).  
Authors write **Nox only**. The shell HTML/JS under `examples/ui*` is the bridge; you do not edit it for a first page.

## 1. Static page (no events)

From the Nyx repository root (or a checkout of the published tag):

```text
noxc build --target wasm32-freestanding examples/ui/hello.nox -o examples/ui/hello.wasm
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/examples/ui/index.html`. You should see heading **Merhaba**, button **Tamam**, and escaped script text.  
`?hata=1` shows `nyx ui protokolü uyumsuz` and leaves `#app` empty.

Page source (`examples/ui/hello.nox`):

```nox
import nyx.ui
from nyx.ui import Node

page: Node = nyx.ui.root()
nyx.ui.heading(page, "Merhaba", 1, "title")
nyx.ui.text(page, "Nyx UI", "lead")
nyx.ui.button(page, "Tamam", "ok", "save")
print(nyx.ui.render(page))
```

## 2. Interactive page (events + state)

`--asyncify` is required. `wasm-opt` must be available for that build.

```text
noxc build --target wasm32-freestanding --asyncify examples/ui/counter.nox -o examples/ui/counter.wasm
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/examples/ui/counter.html`. Session A and B are separate WASM instances. Clicks must not reload the page.

Starter copy for your own page:

```text
nyx generate ui my_ui
```

Rebuild loop: `docs/ui/REBUILD.md`. Product demo: `examples/ui/studio.nox` → `/ui/studio.html`. Also: `shell.nox`, `flow.nox`, `feed.nox`, `charts.nox`.

## 3. Authenticated CRUD (Nyx server)

```text
noxc build --target wasm32-freestanding --asyncify examples/ui/notes.nox -o examples/ui/notes.wasm
noxc run examples/ui/server.nox
```

Open `http://127.0.0.1:8766/ui/notes.html`. Accounts: `ada` / `ada-pass-9`, `bor` / `bor-pass-9`. Passwords are not in the WASM. RPC names are an allowlist; see `docs/ui/SECURITY.md`.

## Author guarantee (no HTML/CSS)

- Page logic and look choices are Nox-only (`nyx.ui.*` tokens).
- **Forbidden:** `className`, style strings, raw HTML, freeform CSS, `innerHTML`.
- Proof demo: `examples/ui/studio.nox` → `noxc run examples/ui/server.nox` → `/ui/studio.html`.
- Sizes (29 Nov 2026): `studio.wasm` ≈ 409 KiB, `hello.wasm` ≈ 63 KiB, `feed.wasm` ≈ 192 KiB.

## Next

| Doc | Topic |
|---|---|
| `docs/ui/API.md` | Public Nox surface |
| `docs/ui/DEPLOY.md` | Reverse proxy and production flags |
| `docs/ui/TROUBLESHOOTING.md` | Wire mismatch, Zig, migrate |
| `examples/ui/studio.*` | Living style guide / SaaS shell |
| `examples/ui/desk.*` | Forms, tabs, history |
| `examples/ui/board.*` | Table, sort, pagination |

Turkish: `docs/ui/QUICKSTART.tr.md`.
