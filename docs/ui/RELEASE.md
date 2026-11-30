# Nyx UI sürüm notu

Paket sürümü `0.30.23`. Etiket `v0.30.23`. Tel sürümü paket sürümünden ayrıdır.

Tel sürümü `nyx-ui 1` dir. Paket sürümünden ayrıdır. Uyumsuz kabuk `nyx ui protokolü uyumsuz` yazar.

## Bu ağaçta

Faz 36–45 olgunluk + 0.30.23 sertleştirme: registry freeze/tekil kayıt, SSR JS escape/`lang`, mutation `idem`, chunked upload, `ui dev` import izleme, runtime alt modüller, DOM benchmark.

## Durum

| Konu | Durum |
|---|---|
| Tel `nyx-ui 1` | `v0.30.23` |
| Faz 36–45 | `v0.30.22` |
| Sertleştirme | `v0.30.23` |
| Kayıt yayını | altı iş yeşilken `v0.30.23` |

## Yayın kapısı

```text
noxc publish github.com/mburakmmm/nyx --ref <etiket> --description "Batteries-included web framework for Nox: HTTP, jobs, auth, and Postgres, MySQL, and SQLite." --tags web,framework,http,jobs --source nox
```
