# PHASE 3 — IMPLEMENTATION PLAN
## Interactive Character, Input, Navigation & Animation

### 1. Audit Implementasi Phase 2 & Aset Karakter Phase 1
- **Basis engine yang dipertahankan (tidak ditulis ulang):**
  - `GameWorld`, `SceneManager`, `AssetLoader`, `LayerManager`, `CameraController`, `ParallaxController`, `ResizeManager`, dan `WorldConfig` di `src/engine/`.
  - `painted_game_world_phase2_engine.html` dan `painted_game_world_phase2.zip` tetap utuh.
- **Aset karakter nyata dari Phase 1 (`painted_game_world_phase1_v3.zip`):**
  - `male` (Pengantin Pria Melayu): `man-melayu-idle.png`, `man-melayu-greet.png`, `man-melayu-walk-01..04.png` (6 frame, 864×1152 RGBA).
  - `female` (Pengantin Wanita Melayu): `woman-melayu-idle.png`, `woman-melayu-greet.png`, `woman-melayu-walk-01..04.png` (6 frame, 864×1152 RGBA).
  - Aktor ambien yang sudah aktif di scene: `cat-tabby-idle.png`, `npc-receptionist.png`.
- **Aset yang belum tersedia (dicatat eksplisit):**
  - Frame `turn` khusus belum diproduksi → menggunakan transisi horizontal scale flip (`turning` state) berdurasi singkat (`180ms`) dengan orientasi aman.
  - Frame `interaction` khusus belum diproduksi → menggunakan pose `greet` sebagai fallback visual terpetakan pada `animationRegistry` hingga aset pose interaksi khusus tersedia.

### 2. Arsitektur Modul Tambahan (`src/engine/character/`)
| Modul | Tanggung Jawab |
| :--- | :--- |
| `types.ts` | Definisi tipe `CharacterId`, `CharacterState`, `CharacterDefinition`, `AnimationDefinition`, `InteractionPointConfig`, dan event bus karakter. |
| `animationRegistry.ts` | Mapping frame aktual Phase 1 → `frameRate`, `repeat`, `yoyo`, `onComplete`, dan `origin`. |
| `characterRegistry.ts` | Data konfigurasi karakter `male` & `female` (scale, ground anchor, default facing, hit area, walkable bounds, default position). |
| `CharacterStateMachine.ts` | Finite State Machine ketat (`idle`, `walking`, `turning`, `greeting`, `interacting`, `switching`) dengan validasi transisi, anti re-trigger animasi sama, auto-return ke `idle`, dan cancel saat destroy. |
| `InputManager.ts` | Menangani tap/click-to-walk, keyboard desktop (`A/D`, `ArrowLeft/Right`, `G` greet, `E`/`Enter` interact, `Q`/`Tab` switch), dan cleanup listener. |
| `InteractionPointManager.ts` | Titik interaksi berbasis JSON (`cottage-door`, `story-board`, `mailbox-rsvp`, `receptionist-npc`, `glasshouse-gate`) terpisah dari konten pernikahan. |
| `CharacterManager.ts` | Pengelolaan 1 karakter aktif, navigasi `previous` / `next` / `switch` wrap-around dengan transisi `exit → swap → enter`, ground clamping, dan sinkronisasi sprite. |

### 3. Komponen UI Kontrol (`src/components/CharacterControls.tsx`)
- Tombol **Previous**, **Next**, **Switch Character**, **Sapa (Greeting)**, dan **Interaksi** dengan state `hover`, `focus`, `active`, `disabled`, ukuran sentuh minimal `40px`, label teks + ikon, dan dukungan keyboard/screen reader (`aria-label`, `aria-live`).

### 4. Kriteria Selesai Phase 3
- Pergantian `male ↔ female` mulus tanpa duplikasi/overlap sprite.
- Navigasi wrap-around Previous/Next bekerja stabil.
- Animasi `idle` stabil, `walk` 4-frame halus pada 7 FPS, `greeting` otomatis kembali ke `idle`.
- Interaksi berbasis data JSON terpisah dari logika konten undangan.
- Tidak ada update setelah scene/engine dihancurkan.
