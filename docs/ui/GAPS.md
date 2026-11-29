# Nyx UI — Faz 12 boşluk listesi

Blog örneğine UI admin eklendi (`examples/blog/ui/admin.*`, `blog_ui.nox`). Klasik HTML `/` durur; UI `/ui/admin.html`.

## Bulunan boşluklar

1. **Sil düğmesi tabloda değil.** `button` satır hücresine konamıyor; olay kimliği `del_<id>` ile sayfa altına diziliyor.
2. **Çok satırlı gövde.** `field` tek satır; `textarea` düğümü yok. Uzun yazı UX zayıf.
3. **Blog RPC ayrı modül.** Paket `ui_rpc` not/deftere özel; uygulama kendi allowlist’ini yazıyor (`blog_ui.nox`). Ortak `nyx.ui_server` yok.
4. **Köprü yolları.** Blog, `../ui-spike` ve `../../ui/styles` ile paket ağacına bağlı. Uygulama dışı kopyada kabuk yolları elle ayarlanmalı.
5. **Yetki modeli düz.** Tüm giriş yapmış kullanıcı tüm yazıları silebilir; sahip sütunu yok.
6. **Wasm derlemesi ayrı adım.** `admin.wasm` sunucudan önce elle `noxc build --asyncify` ister; hot path yok.

## Geri besleme

- Faz 10: `textarea` düğümü, tablo içi eylem hücresi.
- Faz 9/DX: `nyx new ui` veya şablona sunucu RPC iskeleti.
- Faz 11: blog UI için duman testi (oturum + create) CI’ye eklenebilir.
