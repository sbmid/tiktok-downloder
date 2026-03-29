# TikTok Scraper API

API ringan untuk mengunduh video TikTok tanpa tanda air (watermark) menggunakan server dari situs `ssstik.io`. API ini dibuat dengan ExpressJS dan sudah terkonfigurasi untuk berjalan mulus di **Vercel** sebagai _Serverless Function_. 

Paling cocok dijadikan API perantara agar server utama Anda hemat Memory (RAM).

## 🚀 Instalasi & Jalankan di Lokal (Laptop Anda)

1. Pastikan Node.js terinstal.
2. Buka folder/terminal.
3. Instal library pakai perintah:
   ```bash
   npm install
   ```
4. Jalankan aplikasinya:
   ```bash
   node index.js
   ```
5. Akses API lewat browser atau alat lain (kayak Postman):
   `http://localhost:3000/api/tiktok?url=LINK_TIKTOK_YANG_MAU_DI_DOWNLOAD`

## 🌍 Cara Pasang di Vercel
Karena Anda sudah menghubungkan proyek ke Github (`tiktok-screper`), Anda tinggal:
1. Pergi ke website Vercel: [https://vercel.com/](https://vercel.com/).
2. Buat **New Project** lalu impor (Import) repository `tiktok-screper` Anda dari Github.
3. Klik **Deploy**.
4. Selesai! Anda akan otomatis diberi URL Vercel misalnya `https://tiktok-screper.vercel.app`.

Tinggal ubah alamat tujuan Web API Anda ke URL Vercel tersebut. Selamat mencoba!
