# SPESIFIKASI API & SKEMA BACKEND (SUPABASE / REST)

Karena belum ada backend produksi yang dihubungkan pada Phase 4, seluruh penyimpanan RSVP & ucapan berjalan dalam **Mock Mode lokal sementara**. Berikut kontrak API & kebijakan keamanan yang direkomendasikan untuk migrasi produksi:

## Tabel 1: `guests`
- `id` (uuid, PK)
- `slug` (text, unique, non-PII)
- `display_name` (text, required)
- `max_guests` (int, default 2)
- `invitation_status` (text: `pending | opened | rsvp_submitted`)

## Tabel 2: `rsvps`
- `id` (uuid, PK)
- `guest_name` (text, required, min 2 max 100 char)
- `attendance` (text: `attending | declined`)
- `guest_count` (int, `0..5`)
- `message` (text, optional, max 500 char)
- `created_at` (timestamptz)

## Kebijakan Keamanan (RLS Supabase)
- Aktifkan **Row Level Security** pada semua tabel.
- Izinkan `INSERT` anonim pada `rsvps` melalui Edge Function / RPC dengan validasi server-side dan rate limit per IP.
- Batasi `SELECT` pada `guests` hanya berdasarkan `slug` yang cocok (jangan izinkan dump daftar seluruh tamu).
- Simpan seluruh secret key (`SERVICE_ROLE_KEY`) hanya di server/Edge Function, **tidak pernah** di bundle frontend Vite.
