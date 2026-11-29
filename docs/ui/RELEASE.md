# Nyx UI sürüm notu

Paket sürümü `0.30.21`. Etiket `v0.30.21`. Tel sürümü paket sürümünden ayrıdır.

Tel sürümü `nyx-ui 1` dir. Paket sürümünden ayrıdır. Uyumsuz kabuk `nyx ui protokolü uyumsuz` yazar.

## Bu ağaçta

Faz 0–35: deklaratif DOM UI, tema token’ları, layout v2, form (toggle/radio/search/date), overlay (menu/popover/tooltip), sayfalı liste, button intent, `ui_kit`, breakpoint, skip-link, Atölye stil rehberi. Yazar HTML/CSS yazmaz. Wasm threads opt-in; ürün yolu Worker.

## Durum

| Konu | Durum |
|---|---|
| Tel `nyx-ui 1` | `v0.30.21` |
| Faz 13–27 token UI | `v0.30.21` |
| Faz 28–35 katalog derinliği | `v0.30.21` |
| `nyx generate ui` + Atölye | `v0.30.21` |
| Kayıt yayını | altı iş yeşilken `v0.30.21` |

## Yayın kapısı

İşler: `test`, `pg-smoke`, `mysql-smoke`, `test-macos`, `test-windows`, `ui`. Ref `v0.30.21`.

```text
noxc publish github.com/mburakmmm/nyx --ref <etiket> --description "Batteries-included web framework for Nox: HTTP, jobs, auth, and Postgres, MySQL, and SQLite." --tags web,framework,http,jobs --source nox
```
