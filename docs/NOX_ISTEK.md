# Nox istekleri — Nyx 0.32.0

Üç istek Nox **2.8.2** ile kapandı. Nyx **0.32.0** bunları kullanır ve **Nox ≥ 2.9.0** ister. HTTP/3 çağrılmaz.

| İstek | Nox yüzeyi | Nyx |
|---|---|---|
| Artımlı SHA-256 | `nox.crypto.Sha256` (`update` / `hex`) ve `sha256_file` | `finalize_appended`, `fetch`, `verify_checksum` dosyayı belleğe almaz |
| Dosyayı kısaltma | `nox.fs.truncate` | UI parça onarımı (`ui_rpc._repair_upload_file`) |
| Canlı süreç | `nox.process.launch` → `Process` | `nyx ui build`, `nyx ui dev serve` |

`spawn` dilde anahtar sözcük olduğu için stdlib adı `launch`. `hex` hasher'ı tüketmez. `read_stdout` / `read_stderr` gömülü NUL döndürür ve `ProcessError` fırlatmaz. Süreç bırakılırken hâlâ çalışıyorsa öldürülür.

Aynı pencerede kapanan ve Nyx'in kullandığı üç araç yüzeyi daha var:

| Yüzey | Nox | Nyx |
|---|---|---|
| `nox.json` `requires[].path` (2.8.2) | Çalışma ağacı, kilit yok | Kök paket `"path": "."`; örnekler ve ölçüm `"path": "../.."` |
| `nox.json` yayın alanları (2.8.0) | `version`, `repository`, `description`, `license`, `tags`, `publish.ref` | Kök manifest; ref şablonu `v{version}` |
| `build.nox` (2.7, modül API 2.2.217+) | `package_version`, `host_target`, `abi_hash`, `set_backend` | `noxc build` → `nox-out/bin/nyx`; sürüm `nyx_build_info` |
