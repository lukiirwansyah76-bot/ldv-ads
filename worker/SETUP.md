# LDV Ads Studio — Brief API

Cloudflare Workers Builds root directory: `worker`.

## Komponen
- Cloudflare Worker: menerima brief, memvalidasi input, membatasi spam, dan menyediakan API admin.
- Cloudflare D1: menyimpan brief dan status tindak lanjut.
- `admin.html`: dashboard privat dengan login kata sandi.
- Formulir publik tidak mengirim data ke email otomatis.

## Lingkungan yang sudah berjalan — baca sebelum melakukan perubahan
Ads Studio sudah memiliki Worker `ldv-ads-studio`, D1 `ldv-ads-studio`, dan binding `DB`. Database produksi sudah berisi data submission. **Jangan membuat database baru, jangan menjalankan ulang `schema.sql` pada database produksi, dan jangan mengganti database ID atau secrets** untuk pekerjaan pemeliharaan biasa.

Sebelum deployment perubahan kode:
1. Periksa bahwa akun Wrangler yang aktif adalah akun yang benar.
2. Pastikan `worker/wrangler.toml` tetap menunjuk ke database yang sudah ada dan binding tetap bernama `DB`.
3. Jalankan pemeriksaan sintaks dan uji lokal terlebih dahulu.
4. Lakukan deployment hanya setelah perubahan ditinjau dan disetujui.
5. Setelah deployment, uji `GET /api/health`, login admin, pembacaan daftar brief, dan endpoint yang berubah. Jangan gunakan data klien sungguhan untuk pengujian tulis.

## Provisioning instalasi baru saja
Bagian ini hanya untuk lingkungan baru yang memang belum memiliki Worker atau D1. Jangan jalankan pada lingkungan Ads Studio yang sudah aktif.
1. Buat D1 database bernama `ldv-ads-studio` hanya jika belum ada.
2. Salin Database ID yang benar ke `database_id` pada `worker/wrangler.toml`.
3. Jalankan `schema.sql` hanya pada database baru yang kosong dan sudah dipastikan bukan database produksi.
4. Deploy Worker dari folder `worker` dengan `npx wrangler deploy`.
5. Atur secrets `ADMIN_PASSWORD` dan `SESSION_SECRET` melalui Wrangler. Gunakan kata sandi kuat dan string acak panjang minimal 32 karakter. Jangan taruh nilai secrets di file repositori atau bagikan lewat chat.
6. Pastikan binding D1 bernama `DB`.
7. Pastikan `API_BASE` di `brief.html` dan `admin.html` menunjuk ke URL Worker yang benar.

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
- Form publik memakai validasi server dan honeypot. Ukuran body dibatasi saat dibaca: login 1 KB, brief publik 12 KB, dan PATCH admin 4 KB.
- Endpoint JSON mewajibkan `Content-Type: application/json`; PATCH hanya menerima `status` dan `internal_note` dengan status yang diizinkan.
- Rate limit login dan brief: maksimal 5 percobaan per IP hash dalam bucket 10 menit. Catatan rate limit lama dibersihkan berkala.
- Token diverifikasi dengan tanda tangan HMAC-SHA256, header JWT `HS256`, peran admin, dan waktu kedaluwarsa.
- Jangan pernah memasukkan password admin atau SESSION_SECRET ke file repositori.
