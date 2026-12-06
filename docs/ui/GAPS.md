# Nyx UI — boşluk listesi

Blog örneğine UI admin eklendi (`examples/blog/ui/admin.*`, `blog_ui.nox`). Klasik HTML `/` durur; UI `/ui/admin.html`.

Kaynak faz: **Faz 12**. Kapanış: **Faz 14**. Geniş modern UI: Faz 15–20. React-benzeri token: Faz 21–27. Katalog: Faz 28–35. **Olgunluk: Faz 36–45.**

## Kapananlar

1. ~~Sil düğmesi tabloda değil~~ → `action_cell`
2. ~~Çok satırlı gövde~~ → `area`
3. ~~Ortak sunucu iskeleti~~ → `ui_server.nox`
4. ~~DX generate/REBUILD~~ → Faz 20 + `nyx ui build|dev`
5. ~~Layout/form/overlay/liste/tema/DX/a11y~~ → Faz 28–35
6. ~~Runtime dağınıklığı~~ → `ui/runtime/`
7. ~~RPC switch~~ → `ui_rpc_reg`
8. ~~Mutation cancel~~ → host politikası
9. ~~64 KiB upload tavanı~~ → stream 8 MiB + download
10. ~~SSR/SEO kabuk~~ → `ui_ssr` (+ `shell_hydrate` iskeleti)
11. ~~Sanal liste penceresi~~ → `virtual_list` + `scroll` olayı
12. ~~Demo RPC ayrımı~~ → `install_core` / `_bind_demo_notes`
13. ~~Tarayıcı patchTree bench~~ → `benchmarks/ui/browser_bench.mjs`
14. ~~ui dev serve + reload~~ → `nyx ui dev page.nox serve`
15. ~~Kamuya açık SEO~~ → `document` / `article`, `robots_txt`, `sitemap_xml`. İçerik editörü yok

## Açık kalanlar (bilinçli / domain)

16. **Yetki modeli düz (blog).** Sahip sütunu yok — UI fazı değil.
17. **Skia / serbest CSS / Flutter Material parity** — bilinçli dışarı.
18. **Canvas-tabanlı sanal liste** — DOM pencereleme yeterli.
19. **VoiceOver otomasyonu** — `docs/ui/A11Y.md` manuel liste.

## Geri besleme

- Faz 36–45: runtime, registry, cancel, DX, benchmark, tema, upload, SSR, a11y, stable
- 0.30.23: registry/SSR sertleştirme, idempotency, chunked upload, import watch, DOM bench
- 0.30.24: atomik idem, upload UUID/TTL, hydrate, virtual_list, browser bench, install_core, ui dev serve
- 0.30.25: pending reclaim, hash kapsamı, gerçek checksum, commit CAS, worker katalog, SSR script escape, demosuz install_core
- 0.30.26: uygulama-yerel registry, TaskLocal fence/lease, committing kurtarma, CPU/frame bench
