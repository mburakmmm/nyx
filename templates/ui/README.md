# templates/ui — starter page

```text
nyx generate ui my_ui
noxc build --target wasm32-freestanding --asyncify my_ui/page.nox -o my_ui/page.wasm
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/my_ui/index.html` (serve from the Nyx repository root).

Do not author HTML, CSS, or JS for the first page; `index.html` is the fixed bridge shell.

## Own app outside this tree

1. Pin Nyx ≥ `v0.32.0` in `nox.json`. A checkout next to this repo can use `{ "alias": "nyx", "path": "../nyx" }` instead of a git ref.
2. Keep a checkout (or package cache copy) of Nyx so `ui/styles` and `examples/ui-spike` are reachable by the static server, **or** serve UI through `examples/ui/server.nox` patterns in `docs/ui/DEPLOY.md`.
3. Point your page `.nox` at `nyx.ui` / `nyx.ui_session` the same way as `page.nox`.

Rebuild loop: `docs/ui/REBUILD.md`.  
Turkish quickstart: `docs/ui/QUICKSTART.tr.md`. English: `docs/ui/QUICKSTART.md`.

Examples: `shell`, `flow`, `feed`, `charts` under `examples/ui/`.

`*.wasm` / `*.ll` under this folder are build outputs; do not commit them.
