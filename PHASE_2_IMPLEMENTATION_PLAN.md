# PHASE 2 — IMPLEMENTATION PLAN
## Painted Game World: Game World Engine & Layered Environment Renderer

### 1. Audit Repositori & Aset (Pra-Implementasi)
- **Workspace aktif:** `/working_dir/c_ec637c9e08420ae0`
- **Lingkungan build:** Node.js `v18.20.4`, npm `9.2.0`, Python 3.
- **Sumber aset Phase 1:** `painted_game_world_phase1_v3.zip` (42 file, 63,33 MB).
  - **34 file PNG** terverifikasi:
    - 1 referensi master scene (`master-scene-reference.png`, 1344×756).
    - 33 sprite transparan `RGBA` (`alpha=0` di sudut), meliputi arsitektur, properti, vegetasi, layer tanah/bawah tanah, efek partikel, aktor ambien (kucing, NPC resepsionis), dan 12 frame pose pengantin Melayu (siap untuk Phase 3).
  - **9 slot prosedural (`procedural-in-canvas`):** `SKY-BG-01..03`, `SKY-SUN-01`, `SKY-CLD-01..02`, `LND-MTN-01`, `LND-HIL-01..02`.
- **Implementasi sebelumnya yang dipertahankan:**
  - `painted_game_world_prototype.html` (prototipe awal).
  - `painted_game_world_integrated.html` (demo 27 sprite terintegrasi Phase 1).
  - Seluruh arsip Phase 1 tetap utuh dan tidak dimodifikasi.

### 2. Keputusan Stack Teknis
- **Aplikasi web modular (source deliverable):** **React 18 + TypeScript + Phaser 3 + Vite**.
  - Alasan: Phaser 3 menyediakan satu game loop terkelola, scene lifecycle, texture cache, camera bounds, dan depth sorting bawaan tanpa duplikasi dengan PixiJS.
  - UI HUD/inspector dirender dengan HTML/CSS di luar `<canvas>` agar tetap tajam pada layar DPR tinggi dan ramah sentuhan di perangkat mobile.
- **Pratinjau interaktif Canvas (self-contained HTML):** HTML5 Canvas 2D dengan arsitektur modul identik (`WorldConfig`, `AssetRegistry`, `AssetLoader`, `LayerManager`, `CameraController`, `ParallaxController`, `ResizeManager`, `SceneManager`, `GameWorld`) agar dapat langsung dibuka dan diuji tanpa instalasi atau akses jaringan.

### 3. Pemisahan Tanggung Jawab Modul (`src/engine/`)
| Modul | Tanggung Jawab |
| :--- | :--- |
| `types.ts` | Seluruh interface/type TypeScript untuk world, camera, layer, parallax, animasi, dan hasil validasi. |
| `assetRegistry.ts` | Registry terpusat berisi mapping `assetId` → path aset nyata Phase 1 + metadata ukuran/anchor/status prosedural. |
| `WorldConfig.ts` | Loader dan validator skema JSON scene (field wajib, keberadaan `assetId`, `depth`, `scale`, `alpha`, `anchor`, `parallax`). |
| `AssetLoader.ts` | Pemuatan & caching tekstur Phaser, plus generator placeholder/prosedural terlabel untuk 9 slot langit/bukit. |
| `LayerManager.ts` | Pengurutan layer berbasis `depth`, pembuatan sprite/tileSprite/multiple instances, `anchor/origin`, `alpha`, `rotation`, serta clipping/bounds. |
| `CameraController.ts` | Pengelolaan posisi dunia (`worldX`, `worldY`), batas dunia (`worldBounds`), zoom `min/max`, mode `vertical`/`horizontal`/`free`, dan konversi world ↔ screen. |
| `ParallaxController.ts` | Algoritma `screenY = baseY - cameraY * parallaxFactor` dan `screenX = baseX - cameraX * parallaxFactor`, animasi drift awan berbasis `deltaTime`, tanpa lompatan saat resize. |
| `ResizeManager.ts` | `ResizeObserver` responsif, perhitungan viewport/aspect-ratio framing (mobile portrait utama), dan awareness safe area. |
| `SceneManager.ts` | Registrasi, pergantian, dan pembersihan scene aktif. |
| `GameWorld.ts` | Host instance Phaser 3 tunggal (anti double-init React StrictMode), single game loop, delta time, dan cleanup penuh saat unmount. |

### 4. File yang Akan Dibuat
- `PHASE_2_IMPLEMENTATION_PLAN.md` (dokumen ini)
- `CONFIG_DOCUMENTATION.md`
- `PLACEHOLDER_NOTES.md`
- `TESTING_CHECKLIST.md`
- `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- `src/engine/*.ts` (10 modul engine)
- `src/scenes/PaintedWorldScene.ts`
- `src/data/scenes/meadow-intro.json`
- `src/components/GameWorldHost.tsx`, `src/components/DebugHud.tsx`
- `src/App.tsx`, `src/main.tsx`, `src/index.css`
- Output runnable preview: `painted_game_world_phase2_engine.html`
- Arsip source lengkap: `painted_game_world_phase2.zip`

### 5. Batasan Ruang Lingkup Phase 2
- Fokus pada **engine lingkungan 2D berlapis**, kamera responsif, parallax, validasi konfigurasi berbasis data, dan kesiapan integrasi karakter.
- **Belum masuk** ke sistem pergerakan/dialog karakter pemain penuh (Phase 3), RSVP, atau konten undangan final.
