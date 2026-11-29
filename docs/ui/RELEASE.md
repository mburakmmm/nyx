# Nyx UI sürüm notu

Paket sürümü `0.30.19`. Etiket `v0.30.19`. Tel sürümü paket sürümünden ayrıdır.

Tel sürümü `nyx-ui 1` dir. Paket sürümünden ayrıdır. Uyumsuz kabuk `nyx ui protokolü uyumsuz` yazar.

## Bu ağaçta

Merhaba, sayaç, form, oturumlu notlar, pano, bildirim, dosya yükleme ve işçide hesap vardır. Quickstart ve `templates/ui` iskeleti vardır. Grafik paketi yoktur. Wasm threads opt-in’dir (Chromium + COOP/COEP); ürün yolu Worker’dır. `COOP`/`COEP` yalnız threads belgesindedir.

## Durum

| Konu | Durum |
|---|---|
| Tel `nyx-ui 1` | `v0.30.19` |
| Merhaba, sayaç, form, not, pano | `v0.30.19` |
| Quickstart + `templates/ui` | `v0.30.19` |
| Bildirim, dosya, forms örneği | `v0.30.19` |
| Firefox CI + offline/IME notu | `v0.30.19` |
| İşçi ve tek iş parçacığı yedeği | `v0.30.19` |
| Wasm threads şartı | yok |
| Sıcak yükleme, kaynak haritası | yok |
| Kayıt yayını | altı iş yeşilken `v0.30.19` |

## Yayın kapısı

Mevcut beş iş `test`, `pg-smoke`, `mysql-smoke`, `test-macos`, `test-windows` dir. UI işi `ui` ayrıca wasm derler ve tarayıcı açar. Kayıt yayını, altı iş yeşilken yapılır. Ref `v0.30.19` dir. Dal adı `main` değildir.

Komut, istenirse ve işler yeşilse, dal `master` olduğu için ref etikettir:

```text
noxc publish github.com/mburakmmm/nyx --ref <etiket> --description "Batteries-included web framework for Nox: HTTP, jobs, auth, and Postgres, MySQL, and SQLite." --tags web,framework,http,jobs --source nox
```

`v0.30.12` yeniden etiketlenmez. Komut, `v0.30.19` işleri yeşil olduktan sonra çalışır.
