# CHECKLIST PENGUJIAN PHASE 2 (MOBILE & DESKTOP)

## A. Verifikasi Fungsional Engine
- [x] Scene `meadow-intro` tampil tanpa error konsol maupun warning validasi skema.
- [x] Seluruh layer terurut konsisten berdasarkan `depth` (langit → awan → gunung/bukit → pohon belakang → bangunan → aktor ambien → rumput depan → potongan tanah/bawah tanah → partikel).
- [x] Parallax bekerja pada sumbu vertikal dan horizontal dengan rumus `screenY = baseY - cameraY * parallaxFactor` dan `screenX = baseX - cameraX * parallaxFactor`.
- [x] Pergeseran layar (`ResizeObserver` / resize browser / switch viewport preset) tidak membuat layer melompat atau terpotong aneh.
- [x] Kamera selalu terkunci dalam `worldBounds` dan rentang `minZoom`–`maxZoom`.
- [x] Looping drift awan & burung tidak menimbulkan celah visual.
- [x] Foreground rumput tidak menutupi bangunan utama atau papan cerita secara keliru.
- [x] Seluruh path aset bersumber dari `ASSET_REGISTRY` (0 path fiktif).
- [x] Cleanup engine (`destroy(true)` / `cancelAnimationFrame` / disconnect `ResizeObserver`) dipanggil saat komponen dilepas.

## B. Uji Perangkat & Responsivitas
- [ ] **Mobile Portrait (390×844 / 360×800):** Tidak ada horizontal overflow, tombol kontrol HUD mudah disentuh (min 40px), titik fokus cottage & jalan tetap terlihat jelas.
- [ ] **Tablet (768×1024):** Rasio aspek tetap proporsional, tidak ada distorsi sprite, safe area overlay sejajar.
- [ ] **Desktop (1280×720 / 1440×900):** Kamera menampilkan panorama lebih luas tanpa merusak urutan depth atau memperlihatkan tepi kosong dunia.
- [ ] **Performa Mobile Kelas Menengah:** Target stabil ≥55–60 FPS tanpa lonjakan alokasi objek per frame.
- [ ] **React StrictMode (Dev):** Tidak membuat 2 instance `<canvas>` saat double-mount.
