# PHASE 4 — IMPLEMENTATION PLAN
## Wedding Invitation Content & Functional Modules

### 1. Audit Proyek Phase 2 & 3
- **Engine visual & karakter (dipertahankan penuh):**
  - `src/engine/` (layered renderer, parallax, camera bounds, resize manager, world config).
  - `src/engine/character/` (`CharacterManager`, `CharacterStateMachine`, `InputManager`, `InteractionPointManager`, `animationRegistry`, `characterRegistry`).
  - Seluruh 33 sprite WebP nyata dari Fase 1 tetap digunakan pada `<canvas>`.
- **Status Backend saat ini:**
  - Belum ada server/database Supabase yang terhubung pada sesi ini.
  - Oleh karena itu, `src/services/rsvpService.ts` dibangun dengan **abstraksi interface + Mock Mode berlabel jelas** (`MOCK_MODE = true`), sehingga tidak pernah mengklaim data tersimpan permanen di server.
- **Data pribadi & acara:**
  - Tidak ada data acara/alamat/nomor rekening final yang dikarang. Seluruh field yang belum diisi pengguna memakai token placeholder terstruktur di `src/data/wedding-data.json`.

### 2. Arsitektur Dua Lapisan
1. **Lapisan Canvas (Presentasi):** Landscape, awan/bukit prosedural, parallax, pohon & bangunan Fase 1, karakter pengantin Melayu, serta 5 hotspot interaksi.
2. **Lapisan DOM / React UI (Konten Fungsional):** Teks selectable, accessible, ramah screen reader, navigasi section independen dari animasi, cover dengan personalisasi tamu (`?to=...`), profil mempelai, Our Story, jadwal & countdown, lokasi & link Google Maps, RSVP, buku ucapan, galeri, hadiah digital, dan penutup.

### 3. File yang Dibuat / Diperbarui
- `PHASE_4_IMPLEMENTATION_PLAN.md`
- `BACKEND_API_SPEC.md`
- `src/types/wedding.ts` (schema & validator data undangan)
- `src/data/wedding-data.json` (data terpisah dengan placeholder jujur)
- `src/services/rsvpService.ts` (abstraksi persistence + Mock Mode berlabel jelas)
- `src/components/wedding/WeddingModules.tsx` (modul section responsif & aksesibel)
- Pratinjau interaktif lengkap: `painted_game_world_phase4.html`
- Arsip source lengkap: `painted_game_world_phase4.zip`

### 4. Kriteria Selesai Phase 4
- Undangan dapat dibuka dari cover → transisi → eksplorasi dunia + navigasi 13 section lengkap.
- Seluruh konten tetap terbaca walau canvas dimatikan / mode reduced-motion aktif.
- Formulir RSVP memiliki validasi, loading, success (berlabel Mock Mode), dan error state.
- Link Google Maps, salin nomor hadiah digital, dan personalisasi tamu `?to=` berfungsi penuh.
