# Nox istekleri — Nyx 0.30.26

İncelenen stdlib: Nox **2.2.183**, `~/.nox-lang/lib/nox/stdlib/nox/`.
Amaç: Nyx’in dosya bütünlüğü ve `nyx ui dev` için takıldığı üç boşluk. Exactly-once idempotency Nox eksiği değildir; SQLite transaction’ı var, iş mantığı ile `ui_idem` satırını aynı transaction’da bitirmek Nyx tasarımıdır.

## Zaten var, tekrar yazılmasın

| API | Dosya |
|---|---|
| `FileReader.read_chunk` / `seek` / `size` | `fs.nox` |
| `FileWriter.write`, `open_append` | `fs.nox` |
| `nox.crypto.sha256(data: str) -> str` tek atış | `crypto.nox` |
| `Connection.execute("BEGIN IMMEDIATE")` | `sqlite.nox` |

`read_chunk` gömülü NUL taşır. `len(chunk)` kod noktası sayar; bayt uzunluğu `nox.strings.byte_len`.

## 1. Artımlı SHA-256

Nyx `finalize_appended` bugün dosyanın tamamını `read_to_string` ile alıp `sha256` çağırır. Üst sınır 8 MiB olduğu için çalışır; sınır artınca bellek istek başına dosya boyutu kadar büyür.

`read_chunk` olduğu için eksik olan tek parça hasher durumudur. Önerilen yüzey:

```nox
class Sha256:
    def __init__(self: Sha256) -> None: ...
    def update(self: Sha256, data: str) -> None: ...
    def hex(self: Sha256) -> str: ...

def sha256_file(path: str) -> str: ...
```

`update` Nox string’inin ham baytlarını hash’ler (UTF-8 kod noktası değil). `hex` 64 karakter küçük harf döner ve hasher’ı tüketir. `sha256_file` stdlib içinde 64 KiB `read_chunk` döngüsüyle aynı sonucu üretir. Boş girdi, bugünkü `sha256("")` ile aynı özeti vermelidir.

Zig tarafı `std.crypto.hash.sha2.Sha256` durumunu tutar; tek atış `nox_crypto_sha256_hex_raw` kalır.

## 2. Dosyayı verilen bayt uzunluğuna kısaltma

Nyx chunk onarımı, veritabanındaki boyuttan uzun kalan kuyruğu kesmek için dosyayı baştan sona okuyup `write_string` ile yeniden yazar. `open_write` dosyayı sıfırlar; `FileWriter` üzerinde `seek` ve `truncate` yoktur.

```nox
def truncate(path: str, size: int) -> None: ...
```

`size` mevcut boyuttan büyükse `FsError`. Eşitse no-op. Küçükse `ftruncate`: önek korunur, kuyruk gider, dosya belleğe alınmaz. Yol doğrulaması çağıranda kalır (`fs.nox` başındaki uyarı).

## 3. Alt süreç tutamacı

`process.nox` bunu v1 kapsamı dışında bırakmış durumda: `Command.run()` bitene kadar bloklar, `Process` / `kill` / stdin-stdout akışı yok. stdout veya stderr gömülü NUL içerirse `ProcessError`.

Nyx buna iki yerde çarpıyor:

- `nyx ui dev serve` logu ancak `noxc run` bitince dosyaya yazılabiliyor. Hazır kontrolü HTTP ile yapılıyor; süreç durdurulamıyor.
- `noxc build` çıktısında NUL olunca `Command("noxc")` kırıldığı için wasm derlemesi `sh -c` üzerinden gidiyor (`cli_app.nox`).

Önerilen yüzey:

```nox
class Process:
    pid: int
    def kill(self: Process) -> None: ...
    def try_wait(self: Process) -> int: ...   # -1 hâlâ çalışıyor
    def read_stdout(self: Process, n: int) -> str: ...
    def read_stderr(self: Process, n: int) -> str: ...

def spawn(cmd: Command) -> Process: ...
```

`read_stdout` / `read_stderr` ham bayt `str` döner (NUL dahil), `run()` gibi hata fırlatmaz. `run()` geriye uyumlu kalır. `set_timeout` spawn edilen süreçte de geçerlidir: süre dolunca süreç öldürülür ve `try_wait` sıfırdan farklı döner.

## Kabul

1. `sha256("")` ile `Sha256().hex()` aynı 64 karakter.
2. 3 baytlık dosya: `update` üç ayrı çağrı, sonuç `sha256(bütün)` ile aynı.
3. `truncate` sonrası `metadata.size` istenen bayt; ilk baytlar değişmez.
4. `spawn` + `read_stdout` çocuk yazdıkça veri döner, süreç bitmeden.
5. stdout’ta NUL baytı `ProcessError` üretmez.
