# Nyx UI — boşluk listesi

Blog örneğine UI admin eklendi (`examples/blog/ui/admin.*`, `blog_ui.nox`). Klasik HTML `/` durur; UI `/ui/admin.html`.

Kaynak faz: **Faz 12**. Kapanış: **Faz 14**. Geniş modern UI: Faz 15–20. React-benzeri token: Faz 21–27. **Katalog derinliği: Faz 28–35.**

## Kapananlar

1. ~~Sil düğmesi tabloda değil~~ → `action_cell`
2. ~~Çok satırlı gövde~~ → `area`
3. ~~Ortak sunucu iskeleti~~ → `ui_server.nox`
4. ~~DX generate/REBUILD~~ → Faz 20
5. ~~Layout/form/overlay/liste/tema/DX/a11y~~ → Faz 28–35

## Açık kalanlar (bilinçli / domain)

6. **Yetki modeli düz (blog).** Sahip sütunu yok — UI fazı değil.
7. **Skia / serbest CSS / Flutter Material parity** — bilinçli dışarı.
8. **Tam sanal liste (canvas windowing)** — sayfalı liste yeterli; infinite virtualizer yok.

## Geri besleme

- Faz 21–27: primitif + tasarım sistemi
- Faz 28–35: layout v2, form, overlay, pager, intent, kalıplar, a11y, yayın
