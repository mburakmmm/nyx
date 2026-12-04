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
| patchTree_200_cpu | 40 | 39.90 | 0.9975 |
| patchTree_200_frame | 40 | 4445.20 | 111.1300 |
| patchTree_200_cpu_warm | 1 | 8.80 | 8.8000 |
| patchTree_200_frame_warm | 1 | 875.00 | 875.0000 |

Tarih: 2026-12-04T15:55:03.616Z
Not: cpu = yalniz patchTree; frame = patch + iki animation frame. 60 Hz'de frame ~33 ms bekler.

