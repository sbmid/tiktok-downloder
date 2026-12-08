# TikTok Downloader API (Multi-Provider)

REST API ringan untuk mengunduh video & audio TikTok tanpa watermark menggunakan **pure HTTPS JSON request** (tanpa HTML element scraping), dilengkapi dukungan **multi-provider** yang bisa dipilih manual maupun otomatis (*auto-fallback*). Siap dijalankan di lokal maupun di-deploy ke **Vercel** sebagai *Serverless Function*.

---

## 📋 Daftar Isi
- [Fitur Utama](#-fitur-utama)
- [Perbandingan Provider](#-perbandingan-provider)
- [Instalasi & Menjalankan Server](#-instalasi--menjalankan-server)
- [Daftar Endpoint](#-daftar-endpoint)
- [Contoh Response per Provider](#-contoh-response-per-provider)
- [Contoh Response Error](#-contoh-response-error)
- [Deploy ke Vercel](#-deploy-ke-vercel)

---

## ✨ Fitur Utama
- **Pure JSON Request**: Langsung menembak endpoint JSON API dari provider tanpa mengurai elemen HTML.
- **Multi-Provider Selectable**: Pilih sumber lewat query `?provider=...` atau gunakan `auto` agar otomatis pindah ke provider berikutnya jika salah satu gagal.
- **Serverless Ready**: Sudah terkonfigurasi untuk Vercel (`vercel.json`).

---

## 🔍 Perbandingan Provider

| Provider | Deskripsi & Kelebihan | Field `videoInfo` yang Didapat | Field `download` yang Didapat |
| --- | --- | --- | --- |
| `auto` *(default)* | Mencoba berurutan: `tikwm` → `snaptik` → `postowl` | Mengikuti provider yang berhasil | Mengikuti provider yang berhasil |
| `tikwm` | Paling lengkap (support HD, stats, author ID, & slideshow foto) | `id`, `desc`, `duration`, `cover`, `author` (`id`, `username`, `nickname`, `avatar`), `stats` (`plays`, `likes`, `comments`, `shares`) | `video_no_watermark`, `video_hd`, `video_watermark`, `audio_mp3`, *(+ `images` jika slideshow)* |
| `snaptik` | Cepat, lengkap dengan stats & info author | `desc`, `duration`, `cover`, `author` (`username`, `nickname`, `avatar`), `stats` (`plays`, `likes`, `comments`, `shares`) *(tanpa `id`)* | `video_no_watermark`, `video_watermark`, `audio_mp3` |
| `postowl` | Ringan, mendukung video HD & no-watermark | `desc`, `duration`, `cover`, `author` (`nickname`) *(tanpa `id` & `stats`)* | `video_no_watermark`, `video_hd`, `video_watermark`, `audio_mp3` |

---

## 🚀 Instalasi & Menjalankan Server

1. Pastikan **Node.js >= 18** sudah terinstal.
2. Masuk ke folder project dan instal dependency:
   ```bash
   npm install
   ```
3. Jalankan server:
   ```bash
   npm start
   ```
   *(Atau `npm run dev` untuk mode development dengan auto-restart.)*
4. Server berjalan di `http://localhost:3000`.

---

## 📡 Daftar Endpoint

### 1. Cek Status API
```http
GET /
```
```json
{
  "message": "Multi-Provider TikTok Downloader API (Pure JSON Request) aktif.",
  "endpoints": {
    "download": "/api/tiktok?url=YOUR_URL&provider=auto",
    "providers": "/api/providers"
  },
  "availableProviders": ["auto", "tikwm", "snaptik", "postowl"]
}
```

### 2. Daftar Provider
```http
GET /api/providers
```
```json
{
  "status": "success",
  "default": "auto",
  "providers": ["tikwm", "snaptik", "postowl"]
}
```

### 3. Download Video / Audio TikTok
```http
GET /api/tiktok?url=<LINK_TIKTOK>&provider=<PROVIDER>
```

| Parameter | Wajib | Default | Keterangan |
| --- | --- | --- | --- |
| `url` | Ya | - | Link video TikTok (atau Video ID khusus `tikwm`) |
| `provider` | Tidak | `auto` | Pilihan: `auto`, `tikwm`, `snaptik`, `postowl` |

**Contoh Request:**
```bash
# Mode auto (otomatis pilih tikwm, fallback ke snaptik/postowl jika gagal)
curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446"

# Pilih provider spesifik
curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446&provider=snaptik"
curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446&provider=postowl"
```

---

## 📦 Contoh Response per Provider

### 1. Provider `tikwm` (`?provider=tikwm`)
```json
{
  "status": "success",
  "provider": "tikwm",
  "videoInfo": {
    "id": "7716545064733789446",
    "desc": "⚽🎉",
    "duration": 16,
    "cover": "https://...",
    "author": {
      "id": "6840060258523218949",
      "username": "coniijuniorofficiel",
      "nickname": "@conii.junior.officiel",
      "avatar": "https://..."
    },
    "stats": {
      "plays": 31623,
      "likes": 4644,
      "comments": 46,
      "shares": 55
    }
  },
  "download": {
    "video_no_watermark": "https://...",
    "video_hd": "https://...",
    "video_watermark": "https://...",
    "audio_mp3": "https://..."
  }
}
```
*(Catatan: jika konten berupa slideshow/foto, field `download.images` akan otomatis ditambahkan berisi array URL gambar.)*

### 2. Provider `snaptik` (`?provider=snaptik`)
```json
{
  "status": "success",
  "provider": "snaptik",
  "videoInfo": {
    "id": null,
    "desc": "⚽🎉",
    "duration": 16,
    "cover": "https://...",
    "author": {
      "id": null,
      "username": "coniijuniorofficiel",
      "nickname": "@conii.junior.officiel",
      "avatar": "https://..."
    },
    "stats": {
      "plays": 31708,
      "likes": 4660,
      "comments": 46,
      "shares": 55
    }
  },
  "download": {
    "video_no_watermark": "https://...",
    "video_hd": null,
    "video_watermark": "https://...",
    "audio_mp3": "https://..."
  }
}
```

### 3. Provider `postowl` (`?provider=postowl`)
```json
{
  "status": "success",
  "provider": "postowl",
  "videoInfo": {
    "id": null,
    "desc": "⚽🎉",
    "duration": 16,
    "cover": "https://...",
    "author": {
      "id": null,
      "username": null,
      "nickname": "@conii.junior.officiel (@coniijuniorofficiel)",
      "avatar": null
    },
    "stats": null
  },
  "download": {
    "video_no_watermark": "https://...",
    "video_hd": "https://...",
    "video_watermark": "https://...",
    "audio_mp3": "https://..."
  }
}
```

---

## ⚠️ Contoh Response Error

- **Parameter `url` tidak dikirim (`400`):**
  ```json
  {
    "status": "error",
    "message": "Parameter 'url' diperlukan. Contoh: /api/tiktok?url=LINK_TIKTOK&provider=auto"
  }
  ```
- **Nama `provider` salah (`400`):**
  ```json
  {
    "status": "error",
    "code": 400,
    "message": "Provider 'ngasal' tidak tersedia. Pilihan valid: auto, tikwm, snaptik, postowl"
  }
  ```
- **Provider gagal mengambil video (`502`):**
  ```json
  {
    "status": "error",
    "provider": "postowl",
    "message": "Could not fetch this TikTok. Double-check the link, and note that private or region-locked videos cannot be downloaded."
  }
  ```

---

## 🌍 Deploy ke Vercel
1. Push repository ini ke GitHub.
2. Buka [Vercel](https://vercel.com/), pilih **New Project**, lalu import repository ini.
3. Klik **Deploy** (routing sudah dikonfigurasi di `vercel.json`).
