# Nyx UI sürüm notu

Paket sürümü `0.30.24`. Etiket `v0.30.24`. Tel sürümü paket sürümünden ayrıdır.

Tel sürümü `nyx-ui 1` dir. Paket sürümünden ayrıdır. Uyumsuz kabuk `nyx ui protokolü uyumsuz` yazar.

## Bu ağaçta

0.30.24: atomik idempotency, chunked upload UUID/offset/TTL, `install_core`, SSR hydrate iskeleti, `virtual_list`, `ui dev serve` + reload, Playwright browser bench.

## Durum

| Konu | Durum |
|---|---|
| Tel `nyx-ui 1` | `v0.30.24` |
| Faz 36–45 | `v0.30.22` |
| Sertleştirme | `v0.30.23` |
| Dayanıklılık | `v0.30.24` |
| Kayıt yayını | altı iş yeşilken `v0.30.24` |

## Yayın kapısı

```text
noxc publish github.com/mburakmmm/nyx --ref <etiket> --description "Batteries-included web framework for Nox: HTTP, jobs, auth, and Postgres, MySQL, and SQLite." --tags web,framework,http,jobs --source nox
```
