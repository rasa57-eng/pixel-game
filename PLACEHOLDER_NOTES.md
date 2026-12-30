# CATATAN ASET & PLACEHOLDER (PHASE 2)

## 1. Aset Nyata Phase 1 yang Digunakan Langsung
Seluruh 21 aset lingkungan, vegetasi, bawah tanah, efek partikel, dan aktor ambien di bawah ini diambil langsung dari `painted_game_world_phase1_v3.zip` (format PNG RGBA transparan pada source React/Phaser, dan WebP ringan pada pratinjau HTML self-contained):

- **Arsitektur & Properti (`depth 30–50`):** `ARC-CTG-01` (cottage), `ARC-GLS-01` (glasshouse), `ARC-BRG-01` (jembatan kayu), `ARC-TWR-01` (menara batu), `ENV-MBX-01` (kotak pos merah), `ENV-LMP-01` (lampu jalan Victorian), `ENV-BRD-01` (papan cerita kosong), `ENV-GFT-01` (tumpukan hadiah), `UI-FRM-01` (pembatas perkamen botani).
- **Vegetasi (`depth 24–72`):** `ENV-TRE-01` (pohon oak), `ENV-TRE-02` (pohon sakura/blossom), `VEG-SUN-01` (bunga matahari), `VEG-HYD-01` (semak hydrangea), `VEG-GRS-01` (strip rumput foreground).
- **Bawah Tanah (`depth 46–64`):** `UGD-SOL-01` (potongan tanah), `UGD-ROT-01` (akar & batu).
- **Efek (`depth 14–80`):** `FX-SMK-01` (asap cerobong), `FX-PTL-01` (kelopak bunga), `FX-BRD-01` (siluet burung).
- **Aktor Ambien (`depth 54–56`):** `CHR-CAT-01` (kucing tabby), `CHR-NPC-01` (NPC resepsionis).

*(12 aset pose karakter pengantin Melayu `CHR-MAN-*` dan `CHR-WMN-*` tetap tersimpan dan terdaftar di `ASSET_REGISTRY`, namun belum diaktifkan sebagai entitas gameplay hingga Phase 3).*

## 2. Slot yang Masih Prosedural / Placeholder (9 Slot)
Slot berikut **sengaja dirender secara prosedural** di dalam `AssetLoader` (gradien cat air & bentuk berlapis lembut sesuai palet Visual Bible Phase 1), bukan gambar acak:

| Asset ID | Layer | Alasan Prosedural |
| :--- | :--- | :--- |
| `SKY-BG-01` | L0 | Gradien langit pagi yang dapat berubah halus saat scroll. |
| `SKY-BG-02` | L0 | Gradien langit siang/sore (siap untuk transisi waktu). |
| `SKY-BG-03` | L0 | Gradien senja/keemasan (siap untuk transisi waktu). |
| `SKY-SUN-01` | L0 | Matahari lembut dengan halo radial dinamis. |
| `SKY-CLD-01` | L1 | Awan jauh berlapis untuk drift horizontal mulus tanpa sambungan. |
| `SKY-CLD-02` | L1 | Awan tengah tipis semi-transparan untuk kedalaman atmosfer. |
| `LND-MTN-01` | L2 | Siluet pegunungan biru-sage lembut yang responsif terhadap lebar layar. |
| `LND-HIL-01` | L2 | Bukit jauh bertumpuk (gelombang Bézier cat air). |
| `LND-HIL-02` | L3 | Bukit dekat dengan gradasi hijau padang rumput menuju horizon. |

Bila ilustrasi bitmap khusus untuk slot-slot di atas diproduksi pada iterasi seni berikutnya, cukup ubah properti `status` menjadi `"ready"` dan isi `src` pada `src/engine/assetRegistry.ts` tanpa mengubah logika renderer.
