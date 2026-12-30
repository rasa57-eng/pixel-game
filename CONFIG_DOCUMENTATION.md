# DOKUMENTASI KONFIGURASI SCENE (WORLDCONFIG)

Setiap scene pada Painted Game World didefinisikan melalui file JSON tervalidasi di `src/data/scenes/<scene-id>.json`.

## Struktur Root (`SceneConfig`)
| Field | Tipe | Wajib | Keterangan |
| :--- | :--- | :---: | :--- |
| `id` | `string` | Ya | Identifier unik scene (contoh: `"meadow-intro"`). |
| `title` | `string` | Ya | Nama tampilan scene untuk HUD/debug. |
| `world` | `{ width: number; height: number; designWidth: number; designHeight: number }` | Ya | Ukuran koordinat dunia dan baseline desain responsif. |
| `camera` | `CameraConfig` | Ya | Konfigurasi mode kamera, posisi fokus awal, batas zoom (`minZoom`, `maxZoom`), dan safe area. |
| `layers` | `LayerItemConfig[]` | Ya | Daftar objek/layer yang dirender, diurutkan otomatis oleh `LayerManager` berdasarkan `depth`. |

## Properti `LayerItemConfig`
| Field | Tipe | Default | Keterangan |
| :--- | :--- | :---: | :--- |
| `id` | `string` | — | ID unik instance layer. |
| `assetId` | `string` | — | Harus terdaftar di `ASSET_REGISTRY` (menghindari path string tersebar). |
| `kind` | `"sprite" \| "tile" \| "procedural"` | `"sprite"` | Jenis renderer layer. |
| `x`, `y` | `number` | — | Koordinat dunia (world coordinates). |
| `depth` | `number` | — | Urutan tumpukan render (`zIndex`, lebih kecil = lebih belakang). |
| `parallax` | `number` | `1` | Faktor gerak relatif (`0` = statis/langit, `1` = mengikuti kamera penuh, `>1` = foreground cepat). |
| `parallaxY` | `number` | sama dgn `parallax` | Opsional bila faktor sumbu Y berbeda dari sumbu X. |
| `scale` | `number` | `1` | Skala seragam (menjaga rasio aspek gambar). |
| `width`, `height` | `number` | opsional | Dimensi target untuk `tile` / `procedural` (atau batas tampilan). |
| `anchor` | `AnchorPreset` | `"bottom-center"` | Titik tumpu (`top-left`, `center`, `bottom-center`, dst.). |
| `alpha` | `number` | `1` | Transparansi `0..1`. |
| `rotation` | `number` | `0` | Rotasi dalam radian. |
| `flipX` | `boolean` | `false` | Membalik orientasi horizontal tanpa merusak file sumber. |
| `tileRepeatX` | `boolean` | `false` | Mengulang tekstur secara horizontal (tanpa celah). |
| `animation` | `LayerAnimationConfig` | opsional | `drift` (awan/burung), `sway` (pohon/bunga), `float` (asap/kelopak), `glow` (lampu). |

## Validasi Runtime
`WorldConfig.validateSceneConfig(config)` memeriksa:
1. Seluruh field wajib ada dan bertipe valid.
2. Nilai `depth >= 0`, `alpha` dalam rentang `[0, 1]`, `scale > 0`.
3. `parallax` dalam rentang `[0, 1.5]`.
4. Setiap `assetId` ada di `ASSET_REGISTRY`.
5. `camera.minZoom <= camera.zoom <= camera.maxZoom`.

Hasil validasi mengembalikan `{ valid: boolean, errors: string[], warnings: string[] }`.
