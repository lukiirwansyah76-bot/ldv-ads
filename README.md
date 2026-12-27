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

Formulir brief mengirim permintaan ke API Ads Studio melalui HTTPS. Brief disimpan di Cloudflare D1 untuk ditinjau dan ditindaklanjuti oleh admin. Situs tidak memproses pembayaran. Jangan menambahkan klaim hasil kampanye, testimoni, harga, atau sertifikasi yang belum benar-benar tersedia.


## Sistem penerimaan brief dan dashboard
- `brief.html` — formulir publik yang mengirim brief ke API.
- `admin.html` — dashboard internal tanpa tautan publik; login wajib.
- `worker/` — Cloudflare Worker API, skema D1, dan panduan setup.
- Status tindak lanjut: baru, sudah dihubungi, prospek potensial, selesai/ditutup.

**Status operasional:** Worker `ldv-ads-studio`, binding D1 `DB`, dan secrets `ADMIN_PASSWORD` serta `SESSION_SECRET` telah dikonfigurasi. Endpoint health, login admin, dan pembacaan daftar brief melalui dashboard telah diuji. Pengiriman brief publik dan perubahan status PATCH tetap perlu pengujian terkontrol sebelum dinyatakan lulus end-to-end. Jangan membuat database baru atau menjalankan ulang skema pada database produksi yang sudah berisi data.
