# TikTok Downloader API (Multi-Provider)

REST API ringan untuk mengunduh video & audio TikTok tanpa watermark menggunakan **pure HTTPS JSON request** (tanpa HTML element scraping), dengan dukungan multi-provider yang bisa dipilih manual maupun otomatis (*auto-fallback*). Siap dijalankan di lokal maupun di-deploy ke **Vercel** sebagai *Serverless Function*.

## ✨ Fitur Utama
- **Pure JSON Request**: Tidak mengurai elemen HTML (`cheerio` dihapus), langsung menembak endpoint JSON API dari provider.
- **Multi-Provider Selectable**: Pilih sumber provider via query `?provider=...` atau biarkan `auto` agar otomatis mencoba provider berikutnya jika ada yang gagal.
- **Provider Tersedia**:
  - `auto` *(default)* — mencoba berurutan: `tikwm` → `snaptik` → `postowl`
  - `tikwm` — `tikwm.com` (mendukung video HD, watermark, MP3, stats, & slideshow/foto)
  - `snaptik` — `snaptik.fi` (mendukung no-watermark, watermark, audio MP3, & stats)
  - `postowl` — `postowl.io` (mendukung HD, standard, watermark, & MP3)

---

## 🚀 Instalasi & Jalankan di Lokal

1. Pastikan **Node.js >= 18** sudah terinstal.
2. Masuk ke folder project dan instal dependency:
   ```bash
   npm install
   ```
3. Jalankan server:
   ```bash
   npm start
   ```
   Atau mode development (auto-restart saat file diubah):
   ```bash
   npm run dev
   ```
4. Server berjalan di `http://localhost:3000`.

---

## 📡 Endpoint & Cara Pakai

### 1. Cek Status API
```http
GET /
```
**Contoh Response:**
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
**Contoh Response:**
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

| Parameter  | Wajib | Default | Keterangan |
| ---------- | ----- | ------- | ---------- |
| `url`      | Ya    | -       | Link video TikTok (atau Video ID untuk `tikwm`) |
| `provider` | Tidak | `auto`  | Pilihan: `auto`, `tikwm`, `snaptik`, `postowl` |

#### Contoh Request (curl / Browser)
- **Mode Auto (rekomendasi):**
  ```bash
  curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446"
  ```
- **Pilih Provider Spesifik (`snaptik` / `postowl` / `tikwm`):**
  ```bash
  curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446&provider=snaptik"
  ```
  ```bash
  curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446&provider=postowl"
  ```

#### Contoh Response Sukses (`200 OK`)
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
*(Catatan: jika video berupa slideshow/foto pada provider `tikwm`, field `download.images` akan otomatis muncul berisi array URL gambar.)*

#### Contoh Response Error (`400` / `502`)
- **Parameter `url` kosong (`400`):**
  ```json
  {
    "status": "error",
    "message": "Parameter 'url' diperlukan. Contoh: /api/tiktok?url=LINK_TIKTOK&provider=auto"
  }
  ```
- **Provider tidak valid (`400`):**
  ```json
  {
    "status": "error",
    "code": 400,
    "message": "Provider 'ngasal' tidak tersedia. Pilihan valid: auto, tikwm, snaptik, postowl"
  }
  ```

---

## 🌍 Deploy ke Vercel
1. Push repository ini ke GitHub.
2. Buka [Vercel](https://vercel.com/), pilih **New Project**, lalu import repo ini.
3. Klik **Deploy** (konfigurasi sudah siap di `vercel.json`).
