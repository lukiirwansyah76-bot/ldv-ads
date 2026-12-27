# LDV Ads Studio — Brief API

## Komponen
- Cloudflare Worker: menerima brief, memvalidasi input, membatasi spam, dan menyediakan API admin.
- Cloudflare D1: menyimpan brief dan status tindak lanjut.
- `admin.html`: dashboard privat dengan login kata sandi.
- Formulir publik tidak mengirim data ke email otomatis.

## Persiapan Cloudflare (sekali saja)
1. Buat D1 database bernama `ldv-ads-studio`.
2. Jalankan isi `schema.sql` pada D1 Console.
3. Salin Database ID ke `worker/wrangler.toml`.
4. Dari folder `worker`, deploy Worker menggunakan Wrangler.
5. Buat secrets Worker:
   - `ADMIN_PASSWORD`: kata sandi admin kuat dan unik.
   - `SESSION_SECRET`: string acak panjang (minimal 32 karakter).
6. Pastikan binding D1 bernama `DB` sesuai wrangler.toml.
7. Setelah deploy, salin URL Worker (contoh: `https://ldv-ads-studio-api.<subdomain>.workers.dev`) ke konstanta `API_BASE` di `brief.html` dan `admin.html`.

## Endpoint
- `GET /api/health` — cek layanan.
- `POST /api/submissions` — menerima brief publik.
- `POST /api/admin/login` — membuat sesi admin selama 8 jam.
- `GET /api/admin/submissions` — daftar brief (Bearer token).
- `PATCH /api/admin/submissions/:id` — memperbarui status dan catatan internal (Bearer token).

## Status
`new`, `contacted`, `qualified`, `closed`.

## Keamanan
- CORS dibatasi ke origin GitHub Pages LDV.
- Admin memakai token bertanda tangan HMAC, berlaku 8 jam.
- Token dashboard hanya disimpan di memori halaman (muat ulang = login ulang).
- Password tidak disimpan di browser.
- IP pengunjung tidak disimpan mentah; hash dipakai untuk pembatasan 5 brief per 10 menit.
- Form publik memakai validasi server dan honeypot.
- Jangan pernah memasukkan password admin atau SESSION_SECRET ke file repositori.
