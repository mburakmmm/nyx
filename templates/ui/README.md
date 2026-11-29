# templates/ui — starter page

Copy or edit `page.nox`. Do not author HTML, CSS, or JS for the first page; `index.html` is the fixed bridge shell.

## Run (Nyx repo root)

```text
noxc build --target wasm32-freestanding --asyncify templates/ui/page.nox -o templates/ui/page.wasm
python3 -m http.server 8765
```

Open `http://127.0.0.1:8765/templates/ui/index.html`.

The shell imports the package bridge from `examples/ui-spike/session.js` and styles from `/ui/styles/base.css`. Serve from the repository root so those paths resolve.

## Own app outside this tree

1. Pin Nyx ≥ `v0.30.17` in `nox.json`.
2. Keep a checkout (or package cache copy) of Nyx so `ui/styles` and `examples/ui-spike` are reachable by the static server, **or** serve UI through `examples/ui/server.nox` patterns in `docs/ui/DEPLOY.md`.
3. Point your page `.nox` at `nyx.ui` / `nyx.ui_session` the same way as `page.nox`.

Turkish quickstart: `docs/ui/QUICKSTART.tr.md`. English: `docs/ui/QUICKSTART.md`.

`*.wasm` / `*.ll` under this folder are build outputs; do not commit them.
