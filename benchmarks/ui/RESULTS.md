# Nyx UI benchmark

| iş | rounds | total_ms | per_ms |
|---|---:|---:|---:|
| parseTree_50 | 200 | 6.33 | 0.0317 |
| parseTree_400 | 80 | 32.68 | 0.4085 |
| splitFrames_8 | 100 | 3.09 | 0.0309 |

Tarih: 2026-11-30T18:56:31.562Z
Not: DOM patchTree tarayıcıda ölçülür; burada protokol ayrıştırması.

## DOM patchTree

| iş | rounds | total_ms | per_ms |
|---|---:|---:|---:|
| patchTree_200_cold | 40 | 21.92 | 0.5481 |
| patchTree_200_hot | 40 | 29.14 | 0.7285 |

Tarih: 2026-11-30T18:56:31.711Z
Not: stub DOM; tarayıcı layout/paint yok.
