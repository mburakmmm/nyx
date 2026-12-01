# Nyx UI benchmark

| iş | rounds | total_ms | per_ms |
|---|---:|---:|---:|
| parseTree_50 | 200 | 13.41 | 0.067 |
| parseTree_400 | 80 | 56.73 | 0.7091 |
| splitFrames_8 | 100 | 3.51 | 0.0351 |

Tarih: 2026-12-01T06:13:38.506Z
Not: DOM patchTree tarayıcıda ölçülür; burada protokol ayrıştırması.

## DOM patchTree

| iş | rounds | total_ms | per_ms |
|---|---:|---:|---:|
| patchTree_200_cold | 40 | 44.77 | 1.1193 |
| patchTree_200_hot | 40 | 50.71 | 1.2677 |

Tarih: 2026-12-01T06:13:38.750Z
Not: stub DOM; tarayıcı layout/paint yok.

## Browser patchTree

| iş | rounds | total_ms | per_ms |
|---|---:|---:|---:|
| patchTree_200_browser | 40 | 15.50 | 0.3875 |
| patchTree_200_browser_warm | 1 | 2.30 | 2.3000 |

Tarih: 2026-12-01T06:13:40.108Z
Not: Playwright Chromium; gerçek layout/paint dahil.
