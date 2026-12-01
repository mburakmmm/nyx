# Nyx UI benchmark

| iş | rounds | total_ms | per_ms |
|---|---:|---:|---:|
| parseTree_50 | 200 | 10.91 | 0.0545 |
| parseTree_400 | 80 | 47.7 | 0.5963 |
| splitFrames_8 | 100 | 3.93 | 0.0393 |

Tarih: 2026-12-01T06:50:23.576Z
Not: DOM patchTree tarayıcıda ölçülür; burada protokol ayrıştırması.
## DOM patchTree

| iş | rounds | total_ms | per_ms |
|---|---:|---:|---:|
| patchTree_200_cold | 40 | 27.98 | 0.6996 |
| patchTree_200_hot | 40 | 39.56 | 0.989 |

Tarih: 2026-12-01T06:50:23.787Z
Not: stub DOM; tarayıcı layout/paint yok.


## Browser patchTree

| iş | rounds | total_ms | per_ms |
|---|---:|---:|---:|
| patchTree_200_browser | 40 | 1333.50 | 33.3375 |
| patchTree_200_browser_warm | 1 | 15.10 | 15.1000 |

Tarih: 2026-12-01T06:50:27.228Z
Not: Playwright Chromium; gerçek layout/paint dahil.

