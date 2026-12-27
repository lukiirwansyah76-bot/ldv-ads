# Ads Studio

Website independen untuk layanan digital advertising Ads Studio.

## Website
https://lukiirwansyah76-bot.github.io/ldv-ads/

## Struktur
- `index.html` — landing page bilingual Indonesia/English.
- `privacy.html` — pemberitahuan privasi.
- `robots.txt` — aturan crawling.
- `sitemap.xml` — sitemap halaman publik.

## Hosting
GitHub Pages, branch `main`, folder root.

## Sebelum promosi
1. Uji tombol email dan formulir brief dari ponsel.
2. Pastikan halaman utama, portofolio, FAQ, brief, dan kebijakan privasi dapat dibuka.

Formulir brief hanya menyusun email di aplikasi email pengunjung; situs tidak memproses pembayaran atau menyimpan pengiriman formulir di server. Jangan menambahkan klaim hasil kampanye, testimoni, harga, atau sertifikasi yang belum benar-benar tersedia.


## Sistem penerimaan brief dan dashboard
- `brief.html` — formulir yang dirancang untuk mengirim brief ke API.
- `admin.html` — dashboard internal tanpa tautan publik; login wajib.
- `worker/` — Cloudflare Worker API, skema D1, dan panduan setup.
- Status tindak lanjut: baru, sudah dihubungi, prospek potensial, selesai/ditutup.

**Penting:** backend belum aktif sampai database D1 dibuat, Worker di-deploy, secrets admin diatur, dan URL Worker dimasukkan ke konstanta `API_BASE` pada `brief.html` serta `admin.html`. Jangan mengumumkan formulir sebagai aktif sebelum pengujian kirim dan baca dashboard berhasil.
