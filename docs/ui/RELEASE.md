# Nyx UI sürüm notu

Paket sürümü `0.30.26`. Etiket `v0.30.26`. Tel sürümü paket sürümünden ayrıdır.

Tel sürümü `nyx-ui 1` dir. Paket sürümünden ayrıdır. Uyumsuz kabuk `nyx ui protokolü uyumsuz` yazar.

## Bu ağaçta

0.30.26: uygulama-yerel registry (`db_path`+secret), TaskLocal idem fence/lease, iç içe kanonik hash, stuck `committing` kurtarma, kota+insert aynı transaction, bench CPU/frame ayrımı.

0.30.25: crash/pending idem reclaim, iş alanı payload hash, gerçek append checksum, upload commit CAS + FS onarım, cancel güvenli varsayılan + worker katalog, SSR script kaçışı, `install_core` demosuz, ui dev yalnız başarılı rebuild reload, localhost reload poll.

## Durum

| Konu | Durum |
|---|---|
| Tel `nyx-ui 1` | `v0.30.25` |
| Dayanıklılık | `v0.30.24`–`v0.30.25` |
| Kayıt yayını | altı iş yeşilken `v0.30.25` |

## Migration notu

`005_ui_idem_upload_harden` demo DB’de tabloları yeniden kurar (kayıp kabul). `006_ui_upload_state` üretim dostu `ALTER` ile `state` ekler; mevcut upload satırlarını silmez.

## Yayın kapısı

```text
noxc publish github.com/mburakmmm/nyx --ref <etiket> --description "Batteries-included web framework for Nox: HTTP, jobs, auth, and Postgres, MySQL, and SQLite." --tags web,framework,http,jobs --source nox
```
