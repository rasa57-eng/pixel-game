# DOKUMENTASI KONFIGURASI KARAKTER & INTERAKSI (PHASE 3)

## 1. CharacterDefinition
Setiap karakter didefinisikan secara deklaratif di `src/engine/character/characterRegistry.ts` (atau JSON):
- `id`: `"male" | "female"`
- `displayName`: Label ramah pengguna (mis. `"Pengantin Pria (Melayu)"`).
- `animations`: Pemetaan state ke ID di `ANIMATION_REGISTRY` (`idle`, `walk`, `turn`, `greeting`, `interaction`).
- `scale`: Skala visual proporsional terhadap baseline dunia.
- `anchor`: Ground anchor `{ x: 0.5, y: 1 }` agar kaki selalu menempel pada `groundLineY`.
- `defaultFacing`: `"left" | "right"`.
- `hitArea`: Dimensi kotak sentuh `{ width, height }`.
- `defaultPosition`: Koordinat awal `{ x, y }` dalam walkable bounds.
- `moveSpeed`: Kecepatan jalan dunia (`px/detik`, dikalikan `deltaTime`).

## 2. Aturan Finite State Machine (FSM)
| State | Dapat Transisi Ke | Perilaku |
| :--- | :--- | :--- |
| `idle` | `walking`, `turning`, `greeting`, `interacting`, `switching` | Loop diam lembut, siap menerima input. |
| `walking` | `idle`, `turning`, `greeting`, `interacting`, `switching` | Memutar siklus 4 frame `walk-01..04` (7 FPS) sambil bergerak ke target X. |
| `turning` | `walking`, `idle`, `switching` | Flip horizontal singkat (180ms) sebelum melanjutkan arah baru. |
| `greeting` | `idle`, `switching` | Animasi satu kali (`greeting`, 900ms), otomatis kembali ke `idle`. |
| `interacting` | `idle`, `switching` | Memicu event interaksi titik terdekat (1100ms), otomatis kembali ke `idle`. |
| `switching` | `idle` | Exit fade/slide karakter lama → swap → enter karakter baru → `idle`. |

## 3. Interaction Points (Data-Driven JSON)
Didefinisikan pada `src/data/scenes/meadow-interactions.json`:
- `id`: Identifier unik titik interaksi.
- `label`: Nama pendek indikator.
- `x`, `y`: Posisi dunia.
- `radius`: Radius deteksi/hit area.
- `trigger`: `"tap" | "proximity" | "both"`.
- `allowedCharacters`: `["male", "female"]`.
- `eventName`: Nama event generik (contoh: `"portal:open"`, `"board:inspect"`, `"npc:talk"`) agar konten undangan tetap terpisah dari core engine.
