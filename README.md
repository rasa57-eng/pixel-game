# Painted Game World — Undangan Pernikahan (Deploy-Ready)

Repositori React + TypeScript + Vite siap push ke **GitHub** dan deploy langsung ke **Vercel**. Seluruh 33 sprite transparan Fase 1 sudah dioptimalkan menjadi WebP ringan (**0,87 MB** total di `public/assets/`).

## Cara Deploy ke Vercel via GitHub
1. Extract arsip ini lalu push ke repository GitHub baru:
   ```bash
   git init
   git add .
   git commit -m "Initial Painted Game World deploy"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
2. Buka [vercel.com](https://vercel.com) → **Add New Project** → pilih repository tadi.
3. Preset akan otomatis terdeteksi sebagai **Vite** (`npm run build` → output `dist`), klik **Deploy**.

## Menjalankan Lokal
```bash
npm install
npm run dev
```

## Kustomisasi Konten Undangan
- Edit nama mempelai, tanggal, alamat, link Google Maps, kutipan, Our Story, dan nomor rekening di **`src/data/wedding-data.json`**.
- Personalisasi nama tamu otomatis membaca query URL: `?to=Nama+Tamu`.
- Formulir RSVP saat ini berjalan dalam **Mode Simulasi (Mock Mode)** via `src/services/rsvpService.ts`. Lihat `BACKEND_API_SPEC.md` bila ingin menghubungkan ke Supabase.
