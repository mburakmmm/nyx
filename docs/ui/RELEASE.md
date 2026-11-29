# Nyx UI sürüm notu

Paket sürümü `0.30.22`. Etiket `v0.30.22`. Tel sürümü paket sürümünden ayrıdır.

Tel sürümü `nyx-ui 1` dir. Paket sürümünden ayrıdır. Uyumsuz kabuk `nyx ui protokolü uyumsuz` yazar.

## Bu ağaçta

Faz 0–35: deklaratif DOM UI ve katalog derinliği.  
Faz 36–45: `ui/runtime` modülleri, `ui_rpc_reg`, mutation cancel politikası, `nyx ui build|dev`, protokol benchmark, tema token’ları (`sand`/`rose`, `theme_tokens`), stream upload (8 MiB) + download, SSR kabuk (`ui_ssr`), A11Y notu, stable yüzey.

## Durum

| Konu | Durum |
|---|---|
| Tel `nyx-ui 1` | `v0.30.22` |
| Faz 36–45 olgunluk | `v0.30.22` |
| Runtime `/ui/runtime/*` | `v0.30.22` |
| Kayıt yayını | altı iş yeşilken `v0.30.22` |

## Yayın kapısı

İşler: `test`, `pg-smoke`, `mysql-smoke`, `test-macos`, `test-windows`, `ui`. Ref `v0.30.22`.

```text
noxc publish github.com/mburakmmm/nyx --ref <etiket> --description "Batteries-included web framework for Nox: HTTP, jobs, auth, and Postgres, MySQL, and SQLite." --tags web,framework,http,jobs --source nox
```
