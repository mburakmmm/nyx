# Nyx → Rails seviyesi: batteries-included yol haritası (B + Devise-core)

**Durum:** Nyx **0.30.26** (1.0 değil) · Nox **≥ 2.2.113** (CI **2.2.113**)  
**Karar:** Stack B (`nyx new` = SQLite; PG production birinci sınıf) · Auth = Devise-core (OAuth/2FA sonra)

Hedef: Rails’in problem alanlarında production-grade ergonomi (klon değil, eşdeğer iş akışı).

---

## 1. Bugün (0.10)

| Katman | Durum |
|---|---|
| Lifecycle | boot / dispatch / shutdown hooks / health |
| Security | CSRF / signed session / headers / argon2 / JWT |
| ORM | SQLite `nyx.model` + PG `pg_model` (ayrı tip) |
| Realtime | SSE + `serve_ws*` helpers |
| Jobs/mail/storage | MVP (sqlite queue, SMTPS, local disk) |
| Auth ürünü | Yalnızca middleware primitives |

## 2. Hedef mimari (0.15)

Tek paket `nyx.*`, adapter’lı batteries:

- **Session store (db):** cookie’de signed `sid`; sunucu `sessions` tablosu (revoke / logout-all)
- **Auth engine:** register / login / logout / reset / lockout + `generate auth`
- **Rate limit** + structured JSON log + deeper `/ready` + metrics
- **Birleşik model API** (dialect dispatcher; Nox Row protokolü gelince tek Connection)
- **Jobs worker** production + storage limit/S3 + mail templates + cable WS auth

## 3. Sürüm dilimleri (1.0 yok)

| Sürüm | İçerik |
|---|---|
| **0.10** | TLS/WS, hooks, dialect boot (yayında) |
| **0.11** | db session_store, rate_limit, JSON log, deeper ready |
| **0.12** | birleşik model API, dual migrate gen, preload map, callbacks/soft delete |
| **0.13** | Devise-core auth_engine + generate auth |
| **0.14** | worker, storage/S3, mail templates, WS auth cable |
| **0.15** | metrics, secret rotation, PG CI, blog SaaS dogfood |
| **0.15.1** | SID rotation, PG session/auth, metrics/rate/WS/auth harden |
| **0.15.2** | CI bash install, PG WS auth + E2E, TRUST_XFF, auth timing |
| **0.15.3** | Nox ≥ 1.23 + CI lock SHA fix |
| **0.15.4** | PG CI smoke via ci/pg_smoke.nox |
| **0.15.5** | PG smoke Row typing |
| **0.16.0** | TaskLocal runtime, Exception, dict[int,Record] |
| **0.17.0** | Nox 1.27–1.29: NYX_WORKERS/multicore, SharedBuffer metrics, --release M:N |
| **0.18.0** | Nox 1.104: nox.smtp STARTTLS (Gmail/Outlook TLS sınırı), ortak nox.db.Statement |
| **0.19.0** | Nox 1.142: peer_addr rate-limit + trusted proxy allowlist, Exception.line |
| **0.20.0** | Nox 1.142.23: MySQL boot/migrate/model/session/auth, `NYX_IPV6`, IPv6 peer ayrıştırma |
| **0.21.0** | Nox 1.170: `nox.json` `parse`/`dump`/`dump_string` (1.171 `decode`/`encode*` kaldırır) |
| **0.22.0** | Nox 2.0.7: modül düzeyinde boot, İngilizce stdlib hataları, `except (A, B)`, router `Context.query` (Nyx form `+` kuralını korur) |
| **0.23.0** | Nox 2.0.68: HTTP zaman aşımı + PUT/PATCH, atomik dosya yazımı, Unicode e-posta lower (`lower_tr` anahtar değil) |
| **0.24.0** | Nox 2.0.188: `configure`/HTTP/2/havuz, Title-Case başlık, çoklu `Set-Cookie`, canlı SSE, `safe_join`, transfer indirme/yükleme |
| **0.25.0** | Nox 2.1.51: IPv6 multicore, `render_blocks`, form `+` stdlib’de, istek kimliği UUIDv7, Postgres sorgu zaman aşımı |
| **0.26.0** | Nox 2.1.80: `nyx.base64` stdlib’de, `ModelError.sqlstate`/`kind`, Postgres `with` işlemi, i18n modül kutusu |
| **0.27.0** | Nox 2.1.186: Windows HTTP/2, `gzip`/`deflate` indirme gövdesi açılır. HTTP/3 kapalı |
| **0.28.0** | Lehçe migration, hız sınırı CAS, iş fence/lease, isteğe bağlı PG/MySQL havuzu, Rune CLI. HTTP/3 kapalı |
| **0.29.0** | Kimlik başına migration, auth snippet derlemesi, lazy checkout, havuz metrikleri, otomatik job lease. HTTP/3 kapalı |
| **0.30.0** | Migration geçmişi kimlikle, MySQL iadesinde ROLLBACK, job kimliği TaskLocal, worker etiketli havuz toplamı, macOS ve Windows CI. HTTP/3 kapalı |
| **0.30.1** | CI: MySQL istemci kütüphanesi, lease duvar saati, Windows shm adı ve cmd başlatıcı |
| **0.30.2** | MySQL kütüphanesi Ubuntu 24.04 arşivinden. Auth derlemesi üst sürecin önbelleğini kullanır |
| **0.30.3** | Windows auth derlemesi üst PATH’i taşır. MySQL yarış testi bağlantı açılışını daha uzun bekler |
| **0.30.4** | MySQL havuzu bağlantı açılışını seri yapar; libmysqlclient aynı iş parçacığında iç içe init kabul etmez |
| **0.30.5** | Metrik kuşağı, heartbeat birleşimi, migration kilidi, `nyx.orm` ve şablon önbelleği. HTTP/3 kapalı |
| **0.30.6** | Windows depolama ve SMTP; MySQL stres testi kopan oturumu `KILL` ile dener |
| **0.30.7** | Windows SMTP Winsock; depolama dizin bağını kökün içinde bırakmaz |
| **0.30.8** | Windows SMTP’ye SYSTEMROOT ve kendi konsolu; depolama reparse noktasını reddeder |
| **0.30.9** | Migration kilidi oturumda kalır; ORM üç veritabanında, şablon önbelleği sınırlı |
| **0.30.10** | Postgres kilidi text cast; MySQL yarışı üst fiberde açılır; Windows reparse önbelleği fsutil sonrası mtime |
| **0.30.11** | Postgres sahipliği pg_locks’tan okunur; SQLite kalp atışı tek yazıcı |
| **0.30.12** | Nox UI. Tel `nyx-ui 1`. Threads şart değil |
| **0.30.13** | UI CI Zig 0.16.0. `v0.30.12` yeniden etiketlenmez |
| **0.30.26** | Uygulama-yerel RPC registry, idem fence/lease, upload committing kurtarma. HTTP/3 kapalı |
| **0.30.25** | UI crash/concurrency: pending reclaim, checksum, commit CAS, worker cancel katalog, demosuz core. HTTP/3 kapalı |
| **0.30.24** | UI dayanıklılık: atomik idem, upload UUID/TTL, hydrate, virtual_list, browser bench, install_core. HTTP/3 kapalı |
| **0.30.23** | UI sertleştirme: registry/SSR, idem, chunked upload, import watch. HTTP/3 kapalı |
| **0.30.22** | UI Faz 36–45 olgunluk. HTTP/3 kapalı |
| **0.30.21** | UI Faz 28–35: layout v2, form/overlay/pager, intent, ui_kit. HTTP/3 kapalı |
| **0.30.20** | UI Faz 13–20: kabuk/tema/nav/wizard, toast/chip, sparkline, `nyx generate ui`. HTTP/3 kapalı |
| **0.30.19** | Blog UI admin + GAPS. HTTP/3 kapalı |
| **0.30.18** | UI Firefox CI, IME/offline notları, wasm ölçüleri. HTTP/3 kapalı |
| **0.30.17** | SQLite migrate kilit kalp atışı (macOS `v277`). HTTP/3 kapalı |
| **0.30.16** | UI v1.1: `notice`, `file`, upload RPC, forms örneği. HTTP/3 kapalı |
| **0.30.15** | UI DX: quickstart, `templates/ui`, API. Tel `nyx-ui 1`. HTTP/3 kapalı |
| **0.30.14** | Nox **2.2.113**. SMTP STARTTLS hatası `TlsCertificateNotVerified`. HTTP/3 kapalı |

## 4. Bilinçli dışarı (0.15 sonrası)

Hotwire, OAuth/OIDC/2FA, ActiveStorage variants, multi-tenant, sürüm **1.0** etiketi.

## 5. Nox kapısı (paralel)

N1/N5/`dict[int,Record]`/Row → Nox 1.23–1.26  
M:N / `--release` / `serve_multicore` work-steal → Nox 1.27–1.29  
STARTTLS API + ortak `Statement` → Nox 1.75–1.76. Peer IP + yakalanmış Exception satırı → Nox 1.126–1.127. `listen_v6` → Nox 1.142.10 (CI **1.142.23**).
(`nox.orm` Nyx modeli değil. Gmail/Office365 SMTP el sıkışması 1.142.23’te yeniden denendi ve tamamlandı; auth ve gerçek posta gönderilmedi)

## 6. Dogfood kriteri (0.15)

Blog örneği: auth + CRUD + job mail + cable; CI sqlite + PG smoke; `noxc test tests/*.nox` yeşil.
