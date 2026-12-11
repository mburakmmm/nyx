# nyx

[English](README.md) · [Türkçe](README.tr.md)

**[Nox](https://github.com/mburakmmm/nox-lang) için Rails kapsamlı, batteries-included web framework.**  
Kapsam Rails’in problem alanlarına denk (lifecycle, model, güvenlik, jobs…). Ergonomi hâlâ yaklaşıyor — aşağıdaki typed API’leri tercih edin.

**Sürüm:** 0.32.0 · **Lisans:** MIT · **Nox ≥ 2.9.0** (CI **2.9.0**)  
İç importlar paket adı `nyx` (Nox ≥ 1.12.1: tüketicinin `requires[].alias`ı farklı olabilir).

---

## Bu bir Nox paketidir

1. **`nox.json`** `requires` altına ekleyin  
2. **`noxc fetch`** / **`noxc update`**  
3. **`import nyx...`** (önerilen alias: `nyx`)

```json
{
  "name": "myapp",
  "entry": "main.nox",
  "requires": [
    {
      "alias": "nyx",
      "repo": "github.com/mburakmmm/nyx",
      "ref": "v0.32.0"
    }
  ]
}
```

```sh
noxc fetch && noxc run main.nox
```

### Yerel geliştirme

Nox ≥ 2.8.2 yol bağımlılığını çalışma ağacından yükler. Getirme, önbellek ve kilit kaydı yoktur.

```json
{ "alias": "nyx", "path": "../nyx" }
```

---

## Nyx UI

İsteğe bağlı, Nox ile yazılan tarayıcı UI’si (tel `nyx-ui 1`; paket sürümünden ayrı). Beş dakika: [`docs/ui/QUICKSTART.tr.md`](docs/ui/QUICKSTART.tr.md) · English: [`docs/ui/QUICKSTART.md`](docs/ui/QUICKSTART.md). İskelet: [`templates/ui/`](templates/ui/). Yüzey: [`docs/ui/API.md`](docs/ui/API.md).

## Hızlı başlangıç

```nox
import nox.http
from nox.http import HttpRequest, HttpResponse
from nox.router import Context
import nyx.app
import nyx.config
import nyx.ctrl
import nyx.ctx
import nyx.model
from nyx.app import Application
from nyx.config import Config
from nyx.ctx import AppContext
from nyx.model import Attributes

def setup(application: Application) -> None:
    def home(ctx: Context) -> HttpResponse:
        ac: AppContext = nyx.ctx.wrap(application, ctx)
        context: dict[str, str] = {}
        context["title"] = "Merhaba"
        context["env"] = ac.config().env
        return nyx.ctrl.render(200, "app/views/home.html", context)

    def create(ctx: Context) -> HttpResponse:
        ac: AppContext = nyx.ctx.wrap(application, ctx)
        attrs: Attributes = nyx.model.attributes()
        nyx.model.set_str(attrs, "title", ac.param("title", ""))
        nyx.model.create_attrs(ac.db(), "posts", attrs)
        return nyx.ctrl.redirect("/")

    application.router.get("/", home)
    application.router.post("/posts", create)

cfg: Config = nyx.config.load()
application: Application = nyx.app.boot(cfg, setup)

def handle(req: HttpRequest) -> HttpResponse:
    return nyx.app.dispatch(application, req)

nox.http.serve(8080, handle)
```

**Bir kez** boot edin (Nox ≥ 1.11). Handler’ları **`setup` içinde** tanımlayın. `nyx.ctx.wrap` + `create_attrs` tercih edin.

---

## Ne sunar?

| Alan | Modüller |
|---|---|
| Yaşam döngüsü | `nyx.app`, `nyx.config`, `nyx.runtime`, `nyx.ctx` |
| HTTP | `nyx.ctrl`, `nyx.view`, `nyx.params`, `nyx.routes`, `nyx.form` |
| Veri | `nyx.db`, `nyx.model`, `nyx.assoc` |
| Güvenlik | `nyx.session`, `nyx.csrf`, `nyx.auth`, `nyx.jwt`, `nyx.password`, `nyx.security`, `nyx.cors` |
| Ekler | `nyx.mailer`, `nyx.job`, `nyx.storage`, `nyx.cache`, `nyx.i18n`, `nyx.cable`, `nyx.flash`, `nyx.testing` |

### Typed model (tercih edilen)

```nox
attrs: Attributes = nyx.model.attributes()
nyx.model.set_str(attrs, "title", title)
nyx.model.set_int(attrs, "user_id", user_id)
nyx.model.set_null(attrs, "bio")
id: int = nyx.model.create_attrs(db, "posts", attrs)

row: Record | None = nyx.model.find(db, "posts", id)
if row == None:
    return nyx.ctrl.text(404, "not found")
# Önce daraltın: get_opt / get_or Record ister, Record | None değil
bio: str | None = row.get_opt("bio")   # SQL NULL -> None
title: str = row.get_or("title", "")
```

JSON `create` / `update` uyumluluk için duruyor; yeni kod `Attributes` kullanmalı.

### Döngüsüz şablonlar

`nyx.view.render` `{% for %}` çalıştırmaz. Blok şablon `render_blocks` (`{% for %}` / `{% if %}`, Nox ≥ 2.1.7). Alan partial’ı durur:

```nox
fields: list[str] = []
fields.append("title")
fields.append("body")
html: str = nyx.view.render_records("app/views/posts/_item.html", rows, fields)
# veya: nyx.view.render_each(path, contexts)
```

Varsayılan `render` / `render_with_layout` / `render_records` HTML kaçışlar. `*_unescaped` yalnızca güvenilir HTML için. Layout: slot-sonra-replace.
### CLI

Argv ayrıştırması Rune `Command` / `CliApp`. Dosya üretimi Nox. Windows’ta `bin\nyx.cmd` (bash yok). Unix `./bin/nyx` yalnız `noxc run cli.nox` başlatır.

```sh
./bin/nyx new blog
./bin/nyx generate model Post title:string body:text
./bin/nyx generate scaffold Comment body:text
./bin/nyx db migrate | rollback | schema | seed
./bin/nyx jobs work
./bin/nyx console | server | version
```

### Yapılandırma

| Değişken | Anlamı |
|---|---|
| `NYX_ENV` | `development` / `test` / `production` |
| `NYX_SECRET_KEY` | production’da ≥32 karakter |
| `NYX_DB_PATH` / `DATABASE_URL` | SQLite (ORM); ham PG/MySQL için `open_postgres` / `open_mysql` |
| `NYX_AUTO_MIGRATE` | `1`/`0` (production varsayılan `0`; CLI migrate tercih) |
| `NYX_CSRF` / `NYX_CSRF_API_EXEMPT` / `NYX_CSP` / `NYX_LOCALE` | güvenlik & i18n (`CSRF_API_EXEMPT` = `/api/` CSRF muafiyeti opt-in) |
| `NYX_MAIL_SMTP_PORT` | SMTP portu (varsayılan `465`, anında TLS) |
| `NYX_MAIL_SMTP_STARTTLS` | `1` = düz TCP sonra STARTTLS (tipik `587`); `0` veya boş = anında TLS |
| `NYX_HTTP_TIMEOUT_MS` | Posta API’si ve `nyx.storage.store_http` istemci süresi (varsayılan `10000`; `0` kapatır). DNS ve TCP de bu süreye girer |
| `NYX_MAX_BODY_BYTES` / `NYX_MAX_HEADER_BYTES` / `NYX_READ_TIMEOUT_MS` / `NYX_MAX_CONNECTIONS` / `NYX_DRAIN_TIMEOUT_MS` | `0` Nox varsayılanını korur (10 MiB, 16 KiB, 30s, 4096, 10s) |
| `NYX_HTTP2` | Varsayılan açık. `0` HTTP/1.1. Başlık araması büyük/küçük harf duyarsız |
| `NYX_HTTP_POOL_IDLE` / `NYX_HTTP_POOL_IDLE_MS` | Giden havuz (varsayılan `32` / `90000`). Idle `0` havuzu kapatır |
| `NYX_PG_QUERY_TIMEOUT_MS` | Postgres istemci sorgu iptali (`0` kapalı) |
| `NYX_DB_POOL` / `NYX_DB_POOL_TIMEOUT_MS` | Postgres/MySQL havuzu. `0` veya `1` tek bağlantı (varsayılan). `>1` istekte ilk `pg()` veya `mysql()` çağrısında bağlantı alır ve geri verir. `/health` yuva tutmaz |

---

## Sürüm notları

### 0.32.0 — Nox 2.9.0
- **Nox ≥ 2.9.0**. HTTP/3 kapalı kalır.
- Depolama özeti `sha256_file` ile akar; parça onarımı `fs.truncate` kullanır. Yerel tavan 64 MiB.
- `nyx ui build` ve `nyx ui dev serve` `process.launch` kullanır. Derleme çıktısındaki NUL süreci düşürmez. Geliştirme sunucusunun logu süreç çalışırken yazılır; izleyici durunca çocuk süreç de durur.
- Manifest `version`, `repository`, `description`, `license`, `tags` ve `publish.ref` (`v{version}`) taşır. Depodaki uygulamalar Nyx'i `"path"` ile çalışma ağacından alır; kilitli commit değildir. `noxc build` CLI'yi `nox-out/bin/nyx` altına kurar ve sürümü `nyx_build_info` içine yazar.

### 0.31.0 — Nox 2.2.113 (beta)
- Üretim kapısı (Faz 1–7): SQLite/Postgres/MySQL üzerinde `nyx.accounts` (`register`, `authenticate`, `reset`, `change_password`, `unlock`, `logout_current`, `logout_all`), `nyx.orm` (`count`, `page`, `soft_delete`), SQL tarayıcılı migration veri kaybı koruması (`refuse_data_loss`), çökme dayanıklı iş kuyruğu (`reclaim_stale` + `retry_dead`/`retry_all_dead`), depolama sahip+kota+8 MiB tavanı, kamuya açık SEO (`nyx.ui_ssr` `document`/`article`/`robots_txt`/`sitemap_xml`), üretim JSON logu + `X-Request-Id`.
- Güvenlik & UTF-8 sertleştirme: `mailer`, `cookie`, `storage` ve `ui_ssr` (`U+2028`/`U+2029` dahil `escape_js_string`) `byte_len` düzeltmeleri.
- CLI araçları: `nyx ui check` (tip + wasm sızıntı/boyut bütçesi), `nyx ui doctor`, `nyx ui build -o`, `nyx ui dev --out/--server/--port`, `nyx db status`, `nyx jobs retry <id|all>`.
- Aura Social dogfood örneği (`examples/aura/`, `aura_social.nox`).

### 0.30.26 — Nox 2.2.113 (1.0 değil)
- Uygulama-yerel RPC registry, istek-yerel idempotency fence/lease, iç içe kanonik hash, `committing` kurtarma, atomik upload kotası, bilinmeyen katalog türü mutate, CPU/frame ayrı browser bench.

### 0.30.25 — Nox 2.2.113 (1.0 değil)
- UI dayanıklılık: stale-pending reclaim, iş alanı payload hash, gerçek append checksum, upload commit CAS, cancel güvenli varsayılan + worker katalog, SSR script kaçışı, demosuz `install_core`, ui dev yalnız başarılı reload.

### 0.30.24 — Nox 2.2.113 (1.0 değil)
- Atomik idempotency, chunked upload UUID/TTL/kota, `install_core`, SSR hydrate, `virtual_list`, `ui dev serve` + reload, Playwright browser bench.

### 0.30.23 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- Sertleştirme: RPC registry freeze/tekil kayıt + kaçışlı `ops_json`; SSR JS-güvenli yollar/`lang`; mutation idempotency; chunked upload; `ui dev` import izleme; runtime bölme; DOM ölçümü
- Tel `nyx-ui 1` kalır

### 0.30.22 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- UI olgunluk Faz 36–45: `ui/runtime/`, `ui_rpc_reg`, read/mutate iptal, `nyx ui build|dev`, protokol ölçümü, tema token’ları, stream upload/indirme, `ui_ssr`, A11Y
- Tel `nyx-ui 1` kalır

### 0.30.21 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- UI Faz 28–35: layout v2, form, overlay, sayfalı liste, düğme intent, ui_kit, kırılım, skip-link
- Tel `nyx-ui 1` kalır

### 0.30.20 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- UI Faz 13–20: kabuk/tema/yığın/wizard, toast/chip/badge/skeleton, sparkline/seri, `nyx generate ui`, REBUILD + blog UI CI dumanı
- Wasm threads opt-in (Nox `runNoxThreads` / COOP+COEP); ürün yolu Worker
- Tel `nyx-ui 1` kalır

### 0.30.19 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- Blog UI yönetim: `examples/blog/ui/admin`, `blog_ui.nox`, yazılar için CSRF RPC; boşluklar `docs/ui/GAPS.md`
- Tel `nyx-ui 1` kalır

### 0.30.18 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- UI sertleştirme: CI Firefox (`NYX_BROWSER`), IME/`OFFLINE` belgeleri, hello/forms wasm boyutları yeniden ölçüldü
- Tel `nyx-ui 1` kalır

### 0.30.17 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- SQLite migrate kilidi: migrate başına kalp atışı, tekil owner tmp, pause sırasında lease yenileme (macOS `v277` flake)
- Kısa lease altında kilit kaybı görürseniz **0.30.16** yerine bunu alın

### 0.30.16 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- UI v1.1: `notice`, `file`, `POST /ui/upload` (64 KiB, CSRF), `files.list` / `files.upload`, `examples/ui/forms.nox`
- Tel `nyx-ui 1` kalır

### 0.30.15 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113**. HTTP/3 kapalı
- UI DX: `docs/ui/QUICKSTART.md` / `QUICKSTART.tr.md`, `templates/ui/` iskeleti, genişletilmiş `docs/ui/API.md`
- Tel `nyx-ui 1` kalır

### 0.30.14 — Nox 2.2.113 (1.0 değil)
- **Nox ≥ 2.2.113** (CI **2.2.113**). HTTP/3 kapalı
- SMTP STARTTLS hata metni sahte sunucuda `TlsCertificateNotVerified`
- Güncel Nox’ta `Connection.execute` birden fazla cümleyi sırayla çalıştırır; UI göçleri tek cümle kalır

### 0.30.13 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- `ui` CI işi `noxc build --target wasm32-freestanding` öncesinde Zig **0.16.0** kurar. Zig yokken hello WASM adımı `needs zig on PATH` ile düşer
- `v0.30.12` yeniden etiketlenmez. O gönderide beş regresyon işi yeşildi; yalnız `ui` Zig yüzünden kırmızıydı

### 0.30.12 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Nox UI pakete girdi. Tel sürümü `nyx-ui 1` dir ve paket sürümü değildir. Tanınmayan tel sayfayı `nyx ui protokolü uyumsuz` ile boşaltır
- İstemci paketi `nyx.db` ve `nyx.auth` içermez. RPC adları kayıt listesidir. `COOP`/`COEP` yalnız `/ui/threads.html` üzerindedir. Wasm threads şart değildir

### 0.30.11 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Postgres oturum kilidinin sahipliğini `pg_locks` üzerinden okur. `pg_advisory_lock_held` Postgres 16’da iki tamsayı almaz. Anahtar tek `bigint`
- SQLite kalp atışı owner dosyasının tek yazıcısıdır. Yenileme veya eski dizin silme hatası kilidin içinde kalır, süreci düşürmez

### 0.30.10 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Postgres advisory lock `current_database()` değerini text’e çevirir. `hashtext` Postgres 16’da çözülür. Başarısız kilit sorgusu sunucu mesajını yazar ve `DbError` olur
- İki migrator yarışı bağlantıları üst fiberde açar. libmysqlclient aynı iş parçacığında iki bağlantıyı aynı anda açamaz
- Windows reparse önbelleği `fsutil` sonrasındaki metadata’yı saklar. Araç mtime değiştirirse ikinci okuma yeniden süreç açmaz

### 0.30.9 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Postgres migration oturum advisory lock tutar. MySQL `GET_LOCK` kullanır. İkisi de uzun deyim boyunca durur ve bağlantı düşünce bırakılır. SQLite dizin kilidini kalp atışı uzatır; sahiplik giderse durur
- `nyx.orm` CRUD ve transaction, `DATABASE_URL` o lehçeyi seçince Postgres ve MySQL’de de çalışır
- Şablon kaynak önbelleği en fazla 64 kayıt tutar. Windows reparse sonucu yol, mtime ve boyutla hatırlanır. `NYX_METRICS_STALE_MS` varsayılan 5000, taban 1000

### 0.30.8 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Windows SMTP denemesi `SYSTEMROOT` geçirir ve Python’u kendi konsolunda başlatır. Winsock böyle yüklenir
- Windows’ta depolama, yol bileşeninin reparse noktası olup olmadığını `fsutil` ile sorar ve reddeder. Sözlük canonicalization dizin bağını kökün içinde bırakıyordu

### 0.30.7 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Depolama dizini sonda eğik çizgi ile bir kez daha çözülür. Sözlük canonicalization kökün içinde bıraktığı sembolik bağ da reddedilir
- Windows SMTP denemesi `CREATE_NO_WINDOW` kullanmaz. O bayrak soket açılmadan Winsock’u düşürüyordu

### 0.30.6 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Depolama anahtarı son parçayı hem `/` hem `\` üzerinden alır. Her parça ayrı çözülür; dizin sembolik bağı kökün dışına çıkamaz
- MySQL havuz stres testi istemci tutamacını kapatıp iade etmez. Canlı oturumu `KILL` ile düşürür
- Windows SMTP denemesi Python’u `CREATE_NO_WINDOW` ile başlatır. `DETACHED_PROCESS` hazır dosyasını yazmadan çıkıyordu

### 0.30.5 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Paylaşılan havuz metrikleri bir kuşak taşır. Yeniden başlatma eski worker slotlarını düşürür; 64 üstü worker başka bir worker’ın sayacına yazmaz
- Job lease kalbi, satır tamamlanmadan veya başarısız sayılmadan önce bitene kadar beklenir
- Migration’ı tek kazanan uygular. SQLite dizin kilidi, Postgres ve MySQL kira satırı kullanır. `nyx.orm` boot edilen lehçeyi çalıştırır ve `nyx.model.Record` döndürür. Şablonlar yol, değişiklik zamanı ve boyuta göre önbelleğe alınır
- Testler sürecin temp dizinini kullanır. MySQL CI Ubuntu 24.04’te kalır ve o sürümün `libmysqlclient21` paketini kurar

### 0.30.4 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- MySQL havuzu bağlantı açılışını ve sağlık kontrolünü teker teker yapar. Aynı iş parçacığında iç içe iki `mysql_init` ikinci tutamacı boş döndürür

### 0.30.3 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Windows auth derleme testi üst sürecin `PATH` değerini taşır; içteki `noxc` `gcc`’yi bulur
- MySQL havuz yarış testi iki bağlantı için on saniyeye kadar bekler ve açılmazsa açık sayıyı yazar

### 0.30.2 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- MySQL CI, `libmysqlclient21` paketini Ubuntu 24.04 arşivinden kurar. Ubuntu 26 bu `.so.21` dosyasını dağıtmıyor
- Windows auth derleme testi üst sürecin `NOX_HOME` önbelleğini kullanır; içteki `noxc` checkout’u yeniden indirmez

### 0.30.1 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- MySQL CI, `libmysqlclient.so.21` kurar ve root’a runner üzerinden izin verir
- Job lease yenilemesi duvar saatine bakar. Yavaş zamanlayıcıda handler uyanmadan lease uzar
- Windows paylaşılan bellek adı eğik çizgi ile başlamaz; o çizgi temp yolunu bozar. Auth derleme testi `noxc`’yi ters eğik çizgili bir `.cmd` dosyasından çağırır

### 0.30.0 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- `schema_migrations` çalışan dosyanın adını tutar. Aynı kimliğin sonradan eklenen ikizi (`001_users.sql`, `001_users.pg.sql`, `001_users.mysql.sql`) yeniden uygulanmaz
- MySQL `give_back` sağlık sorgusundan önce `ROLLBACK` yapar. Açık işlem sonraki isteğe geçmez
- MySQL DDL kendi kendine commit olur. Başarısız migration artık semanın geri alındığını söylemez. `v275`, DML’in geri alındığını ve `CREATE TABLE`’ın durduğunu kontrol eder
- Çalışan işin kimliği task üzerindedir. Aynı süreçteki iki iş birbirinin kimliğini okumaz. Yield etmeyen iş beş dakikada reclaim edilir
- Havuz size, open ve idle gauge’leri worker etiketlidir. Etiketsiz seri toplamdır. Aynı port ve veritabanındaki worker’lar tek metrik tamponunu paylaşır
- Auth derleme testi Windows’ta `cmd`, diğerlerinde `/bin/sh` ile `noxc` çalıştırır. CI macOS ve Windows’ta paketi koşar. Testler geçici dosyayı sürecin temp dizinine yazar.

### 0.29.0 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Her migration kimliği kendi lehçe dosyasını seçer (`*.pg.sql`, `*.mysql.sql`). İkizi yoksa düz `*.sql` uygulanır. Başka kimliğin lehçe dosyası eski düz dosyayı düşürmez
- `nyx generate auth` `nox.json.dump_string` ve MySQL için `nyx.auth_engine_mysql` yazar. Yorumlar açılınca snippet ayağa kalkar
- `NYX_DB_POOL` 1’den büyükse bağlantı ilk `pg()` veya `mysql()` çağrısında alınır. `/health` yuva tutmaz. Havuz doluysa yanıt 503 `db_pool_exhausted`. SQLite havuzu yok sayar
- `/metrics` checkout, bekleme ve tükenme sayaçlarını yazar. Havuz açıksa o worker için size, open ve idle gauge’ları da gelir
- İşçi, handler yield ettikçe lease’i saniyede bir uzatır. Yield etmeyen iş beş dakikada reclaim edilir. `heartbeat_active` anında uzatma olarak durur
- CI, MySQL 8.4 üzerinde migration ve havuz testlerini çalıştırır

### 0.28.0 — Nox 2.1.186 (1.0 değil)
- Hâlâ **Nox ≥ 2.1.186**. HTTP/3 kapalı
- Birden fazla worker ile IPv6, multicore ve TLS’i birlikte tutar. `use_listen_fd` yalnız tek worker’lı IPv6 yoludur
- Dizinde `*.pg.sql` veya `*.mysql.sql` varsa yalnız o lehçe uygulanır. Sonek yoksa düz `*.sql` kalır
- Veritabanı hız sınırı pencereyi karşılaştır-ve-değiştir ile açar. Sekiz denemeden sonra kapalı kalır
- İşler fence ve lease tutar. Heartbeat lease’i uzatır. Reclaim çöken işi bir kez kuyruğa alır. Tamamlama ve sahip olunan başarısızlık güncel fence ister
- `NYX_DB_POOL` 1’den büyükse istek başına bir Postgres veya MySQL bağlantısı alır. SQLite ayarı yok sayar. Havuz doluysa yanıt 503’tür
- CLI, Rune 2.0.1 ve Nox dosya üretimidir. Unix `bin/nyx` ve Windows `bin\nyx.cmd` yalnız `noxc run cli.nox` başlatır

### 0.27.0 — Nox 2.1.186 (1.0 değil)
- **Nox ≥ 2.1.186** (CI resmi **2.1.186** paketi)
- Windows HTTP/2 sunar; TLS üzerinde ALPN `h2` de vardır. `NYX_HTTP2` varsayılan açık kalır. Sinyal orada yoktur; kapanış `nox.http.shutdown()` ile olur. `ip_family` yok sayılır, multicore IPv4 kalır
- `nyx.storage.fetch` ve posta HTTP API’si, sunucu `gzip` veya `deflate` gönderirse açılmış gövdeyi alır. Nyx `set_http3` çağırmaz

### 0.26.0 — Nox 2.1.80 (1.0 değil)
- **Nox ≥ 2.1.80** (CI resmi **2.1.80** paketi)
- `nyx.base64`, `nox.base64` çağırır. `encode_url` dolgusuz kalır. `encode_hex_url` HMAC’in ham baytını base64url yapar; mevcut oturum çerezi ve hesap tokeni aynı bayttadır. NUL ve UTF-8 gidiş-dönüş yapar
- `ModelError` `sqlstate` ve `kind` taşır. `is_unique_violation()`, Postgres `23505` için doğrudur. `nyx.pg_model.create_attrs` / `update_attrs` bu alanları `PostgresError`’dan kopyalar
- `nyx.pg_model.transaction`, `with db.transaction()` kullanır. Postgres hatası `sqlstate` ve `kind` alanlarını korur. `ModelError` ve `PostgresError` dışındaki hata geri alındıktan sonra olduğu gibi çıkar. Bu modüldeki sürücü adı `PgConnection`’dır; sqlite `Connection` adıyla çakışmaz
- `nyx.i18n` katalogları worker’ın modül kutusunda tutar. `load` aynı locale’i yerinde değiştirir. Locale JSON ortam değişkenine yazılmaz

### 0.25.0 — Nox 2.1.51 (1.0 değil)
- **Nox ≥ 2.1.51** (CI resmi **2.1.51** paketi). Taslak `v2.1.52` pin değildir
- `NYX_IPV6` ile `NYX_WORKERS>1` birlikte geçerlidir. `nyx.server.apply` `ip_family` geçirir (`1` dual-stack, `2` yalnız IPv6). Windows bu ayarı yok sayar
- `nyx.view.render_blocks` / `nyx.ctrl.render_blocks`, `{% for %}` ve `{% if %}` çalıştırır. `render` bu etiketleri metin bırakır
- Form sorgu dizgisi `nox.url.query_decode` üzerinden gider; `+` artık boşluktur
- İstek kimliği UUIDv7’dir. Oturum ve depolama anahtarı UUIDv4 kalır
- `NYX_PG_QUERY_TIMEOUT_MS`, migrate’ten önce `Connection.set_query_timeout` çağırır. `0` kurmaz
- `serve_multicore*` closure değerini hâlâ reddeder. Üst düzey fabrika kabul edilir; Nyx çıplak handler adını kullanır

### 0.24.0 — Nox 2.0.188 (1.0 değil)
- **Nox ≥ 2.0.188** (CI resmi **2.0.188** paketi: linux-x64, paket içi `qbe`)
- `nyx.app.boot`, `nyx.server.apply` çağırır: `configure`, `set_http2`, `client_pool`. Limitte `0` stdlib varsayılanını korur. HTTP/2, `NYX_HTTP2=0` olmadıkça açıktır. POSIX’te SIGTERM/SIGINT `serve*`’ı döndürür; `finally` içinde `nyx.app.shutdown` çalışır
- Başlık araması büyük/küçük harf duyarsızdır (`nyx.params.header`). HTTP/2 adları Title-Case gelir
- İkinci `Set-Cookie`, `nyx.response.add_header` ile eklenir (`\n`, sunucu ayrı satır yazar)
- `dispatch`, `req.conn` değerini kopyalar. `nyx.cable.live_sse` soket açıkken akar; `conn == 0` tek SSE gövdesi döner. Akış başladıktan sonra middleware başlık ekleyemez. Güvenlik başlıkları `open_sse`’ye `nyx.security.header_dict` ile verilir. Oturum çerezi akıştan önce var olmalıdır
- `nyx.storage.path_for`, `nox.path.safe_join` kullanır (bileşen sınırı, symlink kontrolü). `fetch` `download_to_file` ile indirir. `store_http_file` dosyayı akar
- `noxc run --release main.nox`: bayrak yoldan öncedir. Yoldan sonraki bayrak program argv’sine gider

### 0.23.0 — Nox 2.0.68 (1.0 değil)
- **Nox ≥ 2.0.68** (CI resmi **2.0.68** paketi: linux-x64, paket içi `qbe`)
- Posta API’si ve `nyx.storage.store_http`, `nox.http.request` çağırır. Süre `NYX_HTTP_TIMEOUT_MS` (varsayılan 10 sn, `0` kapatır). `HttpTimeoutError` ayrı posta/depolama hatasıdır. `store_http` `POST`, `PUT` ve `PATCH` kabul eder; `store_http_post` POST sarmalayıcısıdır
- Yerel depolama gövdesi, `.meta.json` yan dosyası ve dosya postası `.eml` `nox.fs.write_string_atomic` ile yazılır
- `normalize_email` `nox.strings.lower` olarak kalır (Nox 2.0.56’dan beri Unicode). ASCII adresler değişmez. `nox.unicode.lower_tr` hesap anahtarı değildir (`I` → `ı` olur)

### 0.22.0 — Nox 2.0.7 (1.0 değil)
- **Nox ≥ 2.0.7** (CI resmi **2.0.7** paketi: linux-x64, paket içi `qbe`). 2.0.0-rc.4, modül düzeyindeki `application = nyx.app.boot(cfg, setup)` desenindeki bayat yerel / SIGSEGV ve blog derleme hatasını kapattı (1.170’den 2.0.0-rc.3’e kadar açıktı)
- `nox.json` adları `parse` / `dump` / `dump_string` olarak kalır. 1.171 `decode` / `encode*` adlarını kaldırdı; 2.0 bu kaldırmayı korur
- 2.0.1’den beri stdlib istisna metinleri İngilizcedir. SMTP hatası `smtp: TLS upgrade failed: …` / `unexpected SMTP code` olarak gelir. Sahte SMTP testi, 220 STARTTLS yanıtından sonra `CertificateHostMismatch` bekler
- İş kuyruğu bilinen handler hatalarını `except (ModelError, MailerError, …) as e` ile yakalar (Nox 2.0). Mesaj yine `fail()` içine gider
- Router sorguyu ayırıp `Context.query` doldurur. Nyx `dispatch` öncesinde yolu keser: log path-only kalır, `nyx.params` form `+` → boşluk kuralını `runtime.request_target` üzerinden uygular. `nox.url.query_decode` `+` karakterini olduğu gibi bırakır
- SQL `bind_*` indeksleri sıfır tabanlı kalır. Aralık dışı indeks sürücü hatası yükseltir (2.0.0-rc.2)

### 0.21.0 — Nox 1.170 json adları (1.0 değil)
- `nox.json` çağrıları `parse` / `dump` / `dump_string`. Nox 1.171 `decode` / `encode*` adlarını kaldırdı
- CI yayımlanmış **1.170.0** paketini kurar. 1.143’ten beri varsayılan backend LLVM’dir; `--release` bu ada, `--backend qbe` QBE’ye gider

### 0.20.0 — Nox 1.142.23, MySQL, IPv6 (1.0 değil)
- **Nox ≥ 1.142.23** (CI resmi paket: linux-x64 `x86_64_v2`, paket içi `qbe`)
- `NYX_IPV6=1` tek worker’da `listen_v6` + `serve_fd` / `serve_fd_tls`. `NYX_IPV6_ONLY=1` dual-stack’i kapatır. `NYX_WORKERS>1` ile IPv6 `ServerError`
- Rate-limit anahtarı `[addr]:port` biçiminde köşeli parantezin içidir
- Yalnızca `message` atayan bir alt sınıf `__init__`i, `raise` anında `Exception.line` alıyor (1.142.23’te yeniden denendi)
- `nox.db.DbConnection` sqlite, postgres ve mysql bağlantısını `close` / `execute` / `query` / `prepare` için kabul ediyor. Model modülleri SQL diyalekti yüzünden ayrı (`?` / `$n`, `RETURNING`, tırnak). `last_insert_rowid` protokolde yok
- Gmail 465/587 ve Office365 587, 1.142.23’te EHLO, gereken yerde STARTTLS ve QUIT ile tamamlandı. Kimlik doğrulama ve gerçek posta gönderilmedi
- `DATABASE_URL=mysql://...` boot, migrate, oturum ve auth için `nyx.mysql_model`, `nyx.session_store_mysql` ve `nyx.auth_engine_mysql` kullanır

### 0.19.0 — Nox 1.142 pin (1.0 değil)
- **Nox ≥ 1.142.3** (CI **1.142.3**, `x86-64-v3` + qbe)
- `HttpRequest.peer_addr` (Nox 1.127) trust kapalıyken rate-limit anahtarı. Boş peer (`dispatch_from_parts`, testler) `"direct"` kovasında kalır
- `NYX_TRUSTED_PROXIES` IP allowlist: `X-Forwarded-For` yalnızca bağlanan IP listede ise kullanılır. Liste boş + `NYX_TRUST_X_FORWARDED_FOR=1` eski “kenar güvenilir” davranışını korur
- Nyx `*Error` sınıfları `__init__` yazmaz; yakalanan istisna `Exception.line` (Nox 1.126) taşır. Development 500 JSON/HTML `line` içerir; production genel kalır
- `nyx.jwt` durur (exp/nbf/iat). `nox.jwt` yalnızca HS256, claim kontrolü yok
- Gmail/Outlook SMTP TLS ve `nox.orm`’un Nyx modeli olması kapsam dışı
- Nox 1.122, `TaskLocal` yüzünden `main`’i fiber’a sarmıyor. `nyx.runtime` bu kök yolda istek durumunu modül kutusunda tutar; bağlantı fiber’ı `TaskLocal` kullanır

### 0.18.0 — Nox 1.104 pin (1.0 değil)
- **Nox ≥ 1.104.0** (CI **1.104.0**)
- Mailer `nox.smtp`: varsayılan anında TLS (465); `NYX_MAIL_SMTP_STARTTLS=1` düz TCP + STARTTLS. HTML `to_eml` durur
- Gmail 465/587 ve Office365 587, `nox.tls` içinde `TlsUnexpectedMessage` ile düşebilir; API bağlı, bu sunucuların çalıştığı iddia edilmez
- `Statement` importları `nox.db` üzerinden. `nyx.model` / `nyx.pg_model` SQL ayrı (`?` / `$1`); `nox.orm` Nyx modeli değil
- Peer IP ve yakalanmış Exception satırı 0.19.0’da bağlandı

### 0.17.0 — Nox 1.27–1.29 M:N / `--release` (1.0 değil)
- **Nox ≥ 1.29.0** (CI **1.29.11**); `NYX_WORKERS` + `serve_multicore*`; SharedBuffer metrics; multicore’da db rate store
- Hot-path: CSRF-only session seed; `with_headers`; fair flags + `dispatch_from_parts` / `handle_bare`

### 0.16.0 — Nox 1.24–1.26 kilidi (1.0 değil)
- **Nox ≥ 1.26.0**; `TaskLocal` runtime; `Exception` mirası; `dict[int, Record]` preload

### 0.15.5 — PG smoke typing (1.0 değil)
- `ci/pg_smoke.nox` içinde `list[Row]` tipi

### 0.15.4 — PG CI smoke path düzeltmesi (1.0 değil)
- Postgres smoke `ci/pg_smoke.nox` üzerinden ( `/tmp` değil)

### 0.15.3 — CI / Nox 1.23 düzeltmesi (1.0 değil)
- **Nox ≥ 1.23.0** (`nox.db.Row`); CI bash + `nox.lock` = `GITHUB_SHA`

### 0.15.2 — Hardening devamı (1.0 değil)
- CI bash install; channel-bound + one-time WS ticket; `ws_auth_broadcast_loop_pg`
- PG Application E2E; `NYX_TRUST_X_FORWARDED_FOR`; `NYX_RATE_LIMIT_STORE=db`
- Auth timing dummy verify; atomik `failed_attempts`

### 0.15.1 — Hardening (1.0 değil)
- SID rotation + server-side logout; Postgres session/auth adapter’ları
- Auth: email normalize, hashed reset token, jenerik hatalar
- Metrics log’dan ayrı; trusted-proxy rate limit; imzalı WS ticket
- Platform limits Nox 1.22 ile hizalandı

### 0.15.0 — Batteries-included yol (B + Devise-core; 1.0 değil)
- **DB session store:** imzalı `sid` cookie + `nyx_sessions`; revoke / logout-all; `NYX_SESSION_STORE`
- **Auth engine:** register/login/reset/lockout + `nyx generate auth`
- **Rate limit**, JSON log, derin `/ready`, `/metrics`
- **ORM helpers:** soft-delete/format/numericality + preload index; dual `.pg.sql` migrate
- **Jobs:** `work_forever` worker; `nyx jobs dead`
- **Storage / mail / cable:** limitler, mail template, `ws_auth_broadcast_loop`, generators
- **Ops:** `NYX_SECRET_KEY_PREVIOUS`; PG CI smoke
- Sürüm **0.x** kalır (1.0 tag yok)

### 0.10.0 — Nox 1.22 kilidi (TLS/WS sunucu, hooks, dialect boot)
- **Nox ≥ 1.22.0** (CI **1.22.9**)
- Gerçek `on_shutdown` hook listesi; dialect-aware postgres boot (`nyx.app.pg`)
- Dev error page `dispatch`e bağlı; `post_with_override`; `nyx.server` + `serve_tls`
- Cable `ws_echo` / `ws_broadcast_loop` (`WebSocketServerConn`)

### 0.9.1 — CLI bin girişi düzeltmesi (`main` ayrılmış)
- `cli.nox` giriş fonksiyonu ayrılmış `main` adından `cli_main` olarak değiştirildi; `noxc install nyx` çalışır.

### 0.9.0 — Nox 1.18.1: runtime globals + render_each_map

- **Nox ≥ 1.18.1** (CI `noxc` v1.18.1)
- `nyx.runtime` worker-local **modül-global** (P1c); `NYX_RT_*` kaldırıldı
- `view.render_each_map` (C2)
- 0.8 birikimi: prepare/bind docs, `nyx.tls` / `nyx.websocket`, alias

### 0.8.0 — Nox 1.14–1.17 entegrasyonu

- **Nox ≥ 1.14** (CI `noxc` v1.17.0)
- Ham PG/MySQL **prepare/bind** (1.13+); ORM hâlâ SQLite
- `nyx.tls` / `nyx.websocket` istemci; sunucu WS yok → cable SSE/long-poll
- Alias zorunluluğu kalktı (1.12.1); iç import `nyx.*`
- `nyx.runtime` bilinçli `NYX_RT_*` (P1c); `render_each_map` yok (C2)

### 0.7.0 — Nox 1.11 stdlib entegrasyonu

- **Nox ≥ 1.11** zorunlu
- Params → `nox.url`; `open_postgres` / `open_mysql` (ham; ORM SQLite)
- `cache.open_memory` (LRU); CI `noxc` v1.11.0
- `nyx.runtime` hâlâ `NYX_RT_*` (karmaşık paket-global codegen)

### 0.6.0 — Nox 1.10 açılımları (boot-once)

- **Nox ≥ 1.10** zorunlu
- Boot-once `Application` (uygulama scripti); örnekler/template güncellendi
- Job/transaction/dispatch bare `except:`; `Record.get_opt` metodları; `render_each`
- `with_header` / testing: `headers.keys()`; CI `noxc` v1.10.0
- Not: paket modülünde modül-global codegen kırık → `nyx.runtime` hâlâ `NYX_RT_*`

### 0.5.0 — Güvenlik çekirdeği + Rails-ish DX

- CSRF: `/api/` artık varsayılan muaf değil; `protect_api_exempt` / `NYX_CSRF_API_EXEMPT=1` ile opt-in
- Auth: `require_bearer_unless_paths` (exact path); production placeholder secret reddi; production’da `auto_migrate` kapalı
- Params validation + form `select`/`form_with`; generic path helpers; HTML/JSON hata sayfaları
- Generator + blog integration smoke test

### 0.4.1 — Generator DX & sertleştirme

- Scaffold/controller generator’ları `AppContext` + typed `Attributes` / `create_attrs` üretir
- `set_*` aynı anahtarda upsert; bilinmeyen kind ve bozuk parallel listeler fail-fast
- Layout: slot sonra string-replace (gövde içinde second-pass `{{...}}` yok)
- README: `Record | None` daraltma; unescaped güvenlik notları
- CI: GitHub Actions `noxc test`

### 0.4.0 — Typed models & DX

- `Attributes` + `create_attrs` / `update_attrs` / `create_fields`
- `Record.get_or` / `is_null` / `get_int_or` + `nyx.model.get_opt` / `get_int_opt` (NULL ≠ `""`)
- `nyx.ctx.AppContext`
- `nyx.view.render_records`
- Blog örneği yeni API’ye geçirildi

### 0.3.1 — Sertleştirme

Query koruması, header, CSRF/session, jobs reclaim, storage/redirect, `auto_migrate`.

---

## Platform sınırları (Nox)

- **Nox ≥ 2.2.113** (CI **2.2.113**). HTTP/3 kapalı. Windows HTTP/2 ve açılmış `gzip`/`deflate` indirme durur
- Uygulama scriptinde bir kez boot; production’da `NYX_AUTO_MIGRATE=0`
- Multicore: `NYX_WORKERS>1` → `serve_multicore*`; metrics SharedBuffer; rate store `db`
- App ORM: SQLite, Postgres veya MySQL; jobs kuyruğu SQLite
- İstek durumu `TaskLocal` (`nyx.runtime`)
- Gelen TLS: `NYX_TLS_*` veya reverse proxy. Cable: tek kare SSE, canlı `live_sse` (çerez ve güvenlik başlığı akıştan önce), opsiyonel `serve_ws*`
- `{% for %}` / `{% if %}` → `render_blocks`. `render` bu etiketleri çalıştırmaz. Partial: `render_records` / `render_each`

**Uygun:** reverse-proxy veya native TLS, SQLite/PG app DB, multicore/`--release`, Gmail/Office365 SMTP el sıkışması (1.142.23, auth ve gerçek posta gönderilmedi).  
**Hâlâ Nox’a bağlı:** kanıtlı liste [docs/NOX_LIMITATIONS.md](docs/NOX_LIMITATIONS.md). `serve_multicore*` closure değerini reddeder (üst düzey fabrika geçer). `render` `{% for %}` çalıştırmaz. `nox.jwt.verify` süre bakmaz; `verify_now` bakar. Liste ataması kopyadır.

---

## Testler

```sh
noxc test
```

## Bağlantılar

- [github.com/mburakmmm/nyx](https://github.com/mburakmmm/nyx)
- [Nox](https://github.com/mburakmmm/nox-lang) · [English](README.md)
