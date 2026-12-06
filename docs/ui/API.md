# Nyx UI yüzeyi

Tel `nyx.ui.wire_version()` ile `nyx-ui 1` olur. Paket sürümü `VERSION` dosyasındadır; ikisi aynı sayı değildir. Uyumsuz ilk satır `nyx ui protokolü uyumsuz` hatası verir. Yarım tel `nyx ui protokolü yarım` olur. Bozuk `N` satırı `N satırı bozuk` olur.

## Yazar sözleşmesi

Uygulama kodu **yalnız Nox** yazar. Ham HTML, CSS, `className`, style string ve `innerHTML` yoktur. Stil, kapalı token’larla (`pad`/`gap`/`align`/`theme`/`copy` rolleri/`surface`) köprüde uygulanır. Tel `nyx-ui 1`.

**Bilinçli yok:** Skia; serbest CSS/Tailwind; HTML şablon motoru; Flutter Material/Cupertino parity.

## Katalog (`nyx.ui`)

`root`, `frame`, `render`, `wire_version`, `frame_limit`, `reset_frames`, `UiError`, `Node`  
Metin: `text`, `copy`, `heading`, `label`, `error`, `notice`, `toast`, `badge`, `status`, `tooltip`, `skip_link`  
Girdi: `field`, `field_block`, `secret`, `area`, `number`, `choice`, `option`, `check`, `file`, `toggle`, `radio_group`, `radio`, `search_choice`, `date_field`  
Düzen: `box`, `row`, `column`, `grid`, `sidebar`, `scaffold`, `app_bar`, `drawer`, `card`, `divider`, `spacer`, `pad`, `gap`, `align`, `justify`, `grow`, `surface`, `wrap`, `width`, `max_width`, `scroll`, `stack`, `layer`, `scroll_box`  
Kabuk ek: `nav_rail`, `bottom_bar`, `breadcrumb`, `crumb`, `split`  
Liste: `list_view`, `list_tile`, `chip`, `skeleton`, `empty_state`, `paged_list`, `page_controls`, `virtual_list`  
 
Gezinme UI: `tabs`, `tab`, `panel`, `modal`, `wizard`, `step`, `link`, `image`, `menu`, `menu_item`, `popover`  
Tablo: `sheet`, `line`, `head_cell`, `cell`, `action_cell`  
Ölçü: `meter`, `bars`, `bar`, `sparkline`, `spark_point`, `series`, `series_point`  
Rota: `history`, `navigate`, `replace_route`, `nav_state`, `stack_reset`, `stack_push`, `stack_back`, `stack_sync`, `stack_top`, `stack_depth`, `request_reload`  
Tema: `theme`, `theme_state`  
Düğme: `button`, `button_intent` (`primary|ghost|danger|success`)  
Kalıp: `nyx.ui_kit` (`form_card`, `master_detail`, `confirm_card`)  
Olay ek: `breakpoint` (`phone|tablet|desktop`)

`nyx.ui_session`: `Event`, `poll_event`, `parse_event`  
`nyx.ui_net` / `nyx.ui_rpc` / `nyx.ui_server`: oturum, RPC, asset

Çizim kökü `root()` — anahtar `root` olan düğümdür. `render` teli döndürür. `frame` teli basar ve açık çerçeve sayısını `frame_limit` (8) ile sınırlar. Aşım `yeniden çizim sınırı`dır.

Hızlı başlangıç: `docs/ui/QUICKSTART.md` / `QUICKSTART.tr.md`. İskelet: `templates/ui/`.

## Statik çizim

```nox
import nyx.ui
from nyx.ui import Node

page: Node = nyx.ui.root()
nyx.ui.heading(page, "Merhaba", 1, "title")
nyx.ui.text(page, "Nyx UI", "lead")
nyx.ui.button(page, "Tamam", "ok", "save")
card: Node = nyx.ui.box(page, "card")
nyx.ui.text(card, "<script>alert(1)</script>", "raw")
print(nyx.ui.render(page))
```

Metin DOM’a `textContent` ile basılır. `innerHTML` yoktur.

## Olay ve durum

Olay satırı `nyx.ui_session.poll_event` ile gelir. Türler `click`, `input`, `nav`, `stop`. Adres `http://nyx-ui.invalid/event` dir; host onu tamamlar. Olay kimliği harf, rakam, `-`, `_` olur. Fonksiyon köprüye geçmez.

```nox
import nyx.ui
import nyx.ui_session
from nyx.ui import Node
from nyx.ui_session import Event

class State:
    n: int
    def __init__(self: State) -> None:
        self.n = 0

def view(state: State) -> Node:
    page: Node = nyx.ui.root()
    nyx.ui.heading(page, "Sayaç " + str(state.n), 1, "title")
    nyx.ui.button(page, "Artır", "inc", "plus")
    return page

def run() -> None:
    state: State = State()
    while True:
        nyx.ui.frame(view(state))
        ev: Event = nyx.ui_session.poll_event()
        if ev.kind == "stop":
            return
        if ev.kind == "click" and ev.name == "inc":
            state.n = state.n + 1

run()
```

Derleme: `noxc build --target wasm32-freestanding --asyncify <sayfa.nox> -o <sayfa.wasm>`.

## Yerleşim ve form

Yerleşim: `text`, `heading`, `button`, `field`, `secret`, `area`, `number`, `file`, `choice`, `option`, `check`, `label`, `error`, `notice`, `box`, `row`, `column`, `grid`, `sidebar`, `scaffold`, `app_bar`, `drawer`, `list_view`, `list_tile`, `card`, `divider`, `spacer`, `link`, `image`, `tabs`, `tab`, `panel`, `modal`.

Kabuk: `scaffold` + `app_bar` + `drawer` + `list_view`/`list_tile`. `nav_rail`, `bottom_bar`, `breadcrumb`/`crumb`, `split` (master–detail). `link(parent, label, event, key)` tıklanır. `image(parent, src, alt, key)` — `src` yalnız göreli yol (`:` yok). Örnek: `examples/ui/shell.nox`, `studio.nox`.

Layout token: `pad`/`gap` (`0|xs|sm|md|lg|xl`), `align` (`start|center|end|stretch`), `justify` (`start|center|end|between|around`), `grow(0|1)`, `surface` (`plain|surface|elevated|sunken`) — düğüm metninde `L:…` paketi; mount `data-nyx-*` basar. Serbest CSS yok.

Tipografi: `copy(parent, value, role, key)` — `body|muted|caption|emphasis`.

Tema: `theme(mode, density, tone)` — kip `system|light|dark`, yoğunluk `cozy|compact`, ton `forest|slate|ink`. Ham CSS yok; köprü `H theme …` satırını `data-nyx-*` olarak basar. `theme_state()` geçerli üçlüyü döner.

Yığın: `stack_reset`, `stack_push`, `stack_back` (`H back` → `history.back`), `stack_sync`, `stack_top`, `stack_depth`. Sihirbaz: `wizard(parent, step, total, key)` + `step(parent, label, key)`. Modal açıkken Tab odak tuzağı; Escape kapatır. Örnek: `examples/ui/flow.nox`.

Geri bildirim: `toast` (host ~3.2s sonra `click toast_dismiss`), `badge`, `chip(..., selected, key)` (`aria-pressed`), `skeleton` (0 boş / 1 yükleniyor / 2 hata), `empty_state`. `field_block(parent, caption, value, event, err, key)`. Onay için `modal`. Örnek: `examples/ui/feed.nox`, `studio.nox`.

Görselleştirme (paketsiz): `sparkline` + `spark_point`; `series` + `series_point` (etiket + 0–100). Örnek: `examples/ui/charts.nox`.

`area(parent, value, event, key)` çok satırlı gövde (`textarea`). `notice(parent, value, level, key)` — düzey `0` bilgi, `1` tamam, `2` uyarı, `3` hata. `file(parent, event, key)` dosya seçer; yükleme `nyx.ui_net.post_upload`.

```nox
form: Node = nyx.ui.column(page, "form")
nyx.ui.label(form, "Başlık", "title", "title_label")
nyx.ui.field(form, title, "title", "title")
nyx.ui.error(form, "başlık gerekli", "title", "title_err")
nyx.ui.number(form, count, "count", "count")
box: Node = nyx.ui.choice(form, kind, "kind", "kind")
nyx.ui.option(box, "Arşiv", "archive", "archive")
nyx.ui.check(form, "Onay", 1, "ok", "ok")
nyx.ui.button(form, "Kaydet", "save", "save")
```

`label` / `error` hedefi alanın `key` değeridir. `modal(parent, open, event, key)` — `open != 0` açık demektir.

## Gezinme

`history()`, `navigate(path)`, `replace_route(path)`, `nav_state()`. Yol bir olay kimliğidir; eğik çizgi `UiError` olur. Kabuk yolu `?r=` sorgu parametresidir.

```nox
nyx.ui.history()
nyx.ui.navigate("form")
```

`nav` olayı yolu yazar ve yeni kayıt itmez. Tıklama `navigate` ile kayıt iter.

## Veri

`sheet`, `line`, `head_cell`, `cell`, `action_cell`, `meter`, `status`, `bars`, `bar`. `action_cell(parent, label, event, key)` satır içi düğme hücresidir. Çubuk düzeyi 0–100. Grafik paketi yoktur.

Sunucu iskeleti: `nyx.ui_server` (`envelope`, `serve_mapped`, `mount_get` / `mount_post`). Uygulama RPC allowlist’ini kendi modülünde tutar.

```nox
table: Node = nyx.ui.sheet(page, "notes")
hdr: Node = nyx.ui.line(table, "hdr")
nyx.ui.head_cell(hdr, "Başlık", "sort_title", 1, "h_title")
row: Node = nyx.ui.line(table, "r1")
nyx.ui.cell(row, "alfa", "c_title")
nyx.ui.meter(page, "4 / 20", 20, "cap")
nyx.ui.status(page, "sayfa 1, 4 not", "st")
chart: Node = nyx.ui.bars(page, "lens")
nyx.ui.bar(chart, "alfa", 24, "b1")
```

`head_cell` işaret: `0` yok, `1` artan, `2` azalan.

## Ağ ve RPC

`nyx.ui_net`: `get_session`, `post_rpc` — aynı köken. İstemci yalnız `http://nyx-ui.invalid/...` ister; host sayfa kökenine çevirir.

RPC kayıt defteri: `nyx.ui_rpc_reg`. `install` / `install_core` registry’yi `db_path`+`secret` anahtarıyla uygulamaya bağlar (`registry_for`). `GET /ui/rpc/ops` o uygulamanın kataloğunu döner.

İptal: katalog yoksa, bilinmeyen op’ta veya `kind` `read` değilse iptal yok. Mutation `idem`: TaskLocal fence + `lease_ms`; süresi dolmuş lease aynı sahip+hash için fence değiştirerek alınır. Hash iç içe nesnelerde kanoniktir; kökte `generation`/`csrf`/`idem` yoktur.

Dosya yükleme: ≤64 KiB tek `files.upload`; chunked: UUID+offset+CAS, commit `state=committing`, gerçek içerik SHA-256, FS/DB onarım. İndirme: `GET /ui/download?id=N`.

Köprü: `/ui/runtime/`. Derleme: `nyx ui build|dev [serve]` (yalnız başarılı rebuild `reload.json`; poll `data-nyx-dev="1"`). SSR: `shell_hydrate` yönetim paneli, `noindex`. JSON wire `\u003c` kaçışı.

`virtual_list(total, window_start, window_size, row_height, event, key)` — host `scroll <event> <offset>` gönderir.

Tema: `theme` tone `forest|slate|ink|sand|rose`. `theme_tokens(radius, font, motion, space)`.

Kurulum: `nyx.ui_rpc.install(application)` veya üretim için `install_core`.

## Arama

`shell` / `shell_hydrate` yönetim kabuğudur: `noindex, nofollow`, Open Graph yok. Boş gövde `Yönetim paneli` olur.

Kamuya açık sayfa `Seo` ister: başlık (1–120), açıklama (1–300), `http`/`https` kanonik adres, gövde (1–20000), tür `website` veya `article`. İsteğe görsel ve en fazla 32 `Alt` (hreflang). `document` wasm kabuğudur; `article` sunucu sayfasıdır. İkisi de `h1`, açıklama, gövde, canonical, Open Graph, Twitter ve JSON-LD basar. `index` false ise yalnız `noindex` kalır. `X-Robots-Tag` yanıtta aynı değeri taşır.

`robots_txt` `/ui/` yolunu kapatır ve site haritasını yazar. `robots_private` tüm siteyi kapatır. `sitemap_xml` en fazla 50_000 adres, `YYYY-MM-DD` lastmod, yinelenen adres reddi. Adreslerde kullanıcı bilgisi, parça (`#`) ve `javascript:` yoktur.

HTML hata sayfaları `noindex` ve `X-Robots-Tag` taşır.

## Hata türü

`nyx.ui.UiError` — bilinmeyen düğüm, yinelenen kardeş anahtarı, geçersiz olay/yol, yeniden çizim sınırı.
