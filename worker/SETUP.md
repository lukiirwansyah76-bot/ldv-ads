# LDV Ads Studio — Brief API

Cloudflare Workers Builds root directory: `worker`.

## Komponen
- Cloudflare Worker: menerima brief, memvalidasi input, membatasi spam, dan menyediakan API admin.
- Cloudflare D1: menyimpan brief dan status tindak lanjut.
- `admin.html`: dashboard privat dengan login kata sandi.
- Formulir publik tidak mengirim data ke email otomatis.

## Persiapan Cloudflare (sekali saja)
1. Buat D1 database bernama `ldv-ads-studio` melalui Cloudflare Dashboard (Workers & Pages → D1) atau `npx wrangler d1 create ldv-ads-studio`.
2. Salin Database ID yang diberikan Cloudflare ke `database_id` pada `worker/wrangler.toml`.
3. Dari folder `worker`, jalankan `npx wrangler d1 execute ldv-ads-studio --remote --file=./schema.sql` untuk membuat tabel.
4. Deploy Worker dari folder `worker` dengan `npx wrangler deploy`.
5. Atur dua secrets Worker dari folder `worker`:
   - Jalankan `npx wrangler secret put ADMIN_PASSWORD`, lalu masukkan kata sandi admin yang kuat.
   - Jalankan `npx wrangler secret put SESSION_SECRET`, lalu masukkan string acak panjang (minimal 32 karakter).
   - Jangan taruh nilai secrets di file repositori atau bagikan lewat chat.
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
