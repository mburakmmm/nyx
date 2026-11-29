# Nyx UI çevrimdışı notu

v1 çevrimdışı-öncelikli değildir. Service worker, önbellek manifesto veya otomatik senkron yoktur.

## Ne olur

- Olay askısı (`http://nyx-ui.invalid/event`) ağ değildir; çevrimdışı kalır.
- `get_session` / `post_rpc` / `post_upload` sayfa kökenine gider. Bağlantı yoksa host `ag` veya iptal gövdesi döner.
- Stale yanıtlar nesil kimliği ile yazılmaz (Faz 3).

## Ne yapılmaz

Otomatik yeniden deneme döngüsü yoktur. Güvenli olmayan mutasyonlar sessizce tekrarlanmaz.

## Ne yapılır

Form ve yükleme örnekleri hata metni + isteğe bağlı `Yeniden dene` düğmesi gösterir. Geliştirici aynı kalıbı `notice` ile kurar.
