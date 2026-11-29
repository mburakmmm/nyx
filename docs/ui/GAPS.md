# Nyx UI — boşluk listesi

Blog örneğine UI admin eklendi (`examples/blog/ui/admin.*`, `blog_ui.nox`). Klasik HTML `/` durur; UI `/ui/admin.html`.

Kaynak faz: **Faz 12**. Kapanış: **Faz 14** (`docs/ui/PLAN.md`). Geniş modern UI sırası Faz 15–20.

## Faz 14’te kapananlar

1. ~~Sil düğmesi tabloda değil~~ → `action_cell`
2. ~~Çok satırlı gövde~~ → `area`
3. ~~Ortak sunucu iskeleti yok~~ → `ui_server.nox` (`blog_ui` kullanır)

## Açık kalanlar

4. **Köprü yolları.** Blog, `../ui-spike` ve `../../ui/styles` ile paket ağacına bağlı. → Faz 20 DX
5. **Yetki modeli düz.** Tüm giriş yapmış kullanıcı tüm yazıları silebilir; sahip sütunu yok.
6. **Wasm derlemesi ayrı adım.** `admin.wasm` elle `noxc build --asyncify` ister. → Faz 20

## Geri besleme

- Faz 15+: kabuk, tema, gezinme, liste, görselleştirme (`PLAN.md`)
- Faz 20: `nyx new ui`, CI blog UI dumanı
