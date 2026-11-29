# Nyx UI kalıpları

Yalnız Nox + `nyx.ui` / `nyx.ui_kit`. Ham HTML/CSS yok.

## Form kartı

```nox
card: Node = nyx.ui_kit.form_card(body, "Kayıt", "form")
nyx.ui.field_block(card, "Ad", name, "name", err, "name")
nyx.ui.button_intent(card, "Kaydet", "save", "primary", "save")
```

## Master–detail

```nox
split: Node = nyx.ui_kit.master_detail(body, "md")
rail: Node = nyx.ui.nav_rail(split, "rail")
# … tile’lar
detail: Node = nyx.ui.column(split, "detail")
```

## Onay

```nox
nyx.ui_kit.confirm_card(body, "Silinsin mi?", pending, "cancel", "delete", "confirm")
# veya modal + button_intent danger
```

## Sayfalı liste

```nox
list: Node = nyx.ui.paged_list(body, page, 10, total, "items")
# … list_tile
nyx.ui.page_controls(body, page, 10, total, "prev", "next", "pager")
```

## Kırılım

Host `breakpoint phone|tablet|desktop` gönderir. `apply` içinde kabuğu değiştirin (rail vs bottom_bar).

## Hot-ish

`docs/ui/REBUILD.md`. İsteğe bağlı `nyx.ui.request_reload()` → `H reload` (tam yenileme).
