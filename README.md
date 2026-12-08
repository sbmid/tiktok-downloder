# TikTok Downloader API (Multi-Provider)

A lightweight REST API to download TikTok videos and audio without watermarks using **pure HTTPS JSON requests** (no HTML element scraping), with **multi-provider** support that can be selected manually or via automatic fallback. Ready to run locally or deploy to **Vercel** as a *Serverless Function*.

---

## <img src="https://api.iconify.design/lucide/list.svg?color=%2364748b" width="20" height="20" align="absmiddle" /> Table of Contents
- [Features](#features)
- [Provider Comparison](#provider-comparison)
- [Installation & Running Locally](#installation--running-locally)
- [API Endpoints](#api-endpoints)
- [Response Examples by Provider](#response-examples-by-provider)
- [Error Response Examples](#error-response-examples)
- [Deploy to Vercel](#deploy-to-vercel)

---

## <img src="https://api.iconify.design/lucide/sparkles.svg?color=%2364748b" width="20" height="20" align="absmiddle" /> Features
- **Pure JSON Requests**: Directly calls provider JSON API endpoints without parsing HTML elements.
- **Selectable Multi-Provider**: Choose a specific source via `?provider=...` or use `auto` to automatically fall back to the next provider if one fails.
- **Serverless Ready**: Pre-configured for Vercel (`vercel.json`).

---

## <img src="https://api.iconify.design/lucide/search.svg?color=%2364748b" width="20" height="20" align="absmiddle" /> Provider Comparison

| Provider | Description & Highlights | `videoInfo` Fields Returned | `download` Fields Returned |
| --- | --- | --- | --- |
| `auto` *(default)* | Tries in order: `tikwm` → `snaptik` → `postowl` | Matches the succeeding provider | Matches the succeeding provider |
| `tikwm` | Most complete (supports HD, stats, author ID, & photo slideshows) | `id`, `desc`, `duration`, `cover`, `author` (`id`, `username`, `nickname`, `avatar`), `stats` (`plays`, `likes`, `comments`, `shares`) | `video_no_watermark`, `video_hd`, `video_watermark`, `audio_mp3`, *(+ `images` for slideshows)* |
| `snaptik` | Fast, includes video stats & author metadata | `desc`, `duration`, `cover`, `author` (`username`, `nickname`, `avatar`), `stats` (`plays`, `likes`, `comments`, `shares`) *(no `id`)* | `video_no_watermark`, `video_watermark`, `audio_mp3` |
| `postowl` | Lightweight, supports HD & no-watermark video | `desc`, `duration`, `cover`, `author` (`nickname`) *(no `id` & `stats`)* | `video_no_watermark`, `video_hd`, `video_watermark`, `audio_mp3` |

---

## <img src="https://api.iconify.design/lucide/rocket.svg?color=%2364748b" width="20" height="20" align="absmiddle" /> Installation & Running Locally

1. Make sure **Node.js >= 18** is installed.
2. Navigate to the project folder and install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   *(Or `npm run dev` for development mode with auto-restart.)*
4. The server will run at `http://localhost:3000`.

---

## <img src="https://api.iconify.design/lucide/radio.svg?color=%2364748b" width="20" height="20" align="absmiddle" /> API Endpoints

### 1. Health / Status Check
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

### 2. List Available Providers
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

### 3. Download TikTok Video / Audio
```http
GET /api/tiktok?url=<TIKTOK_URL>&provider=<PROVIDER>
```

| Parameter | Required | Default | Description |
| --- | --- | --- | --- |
| `url` | Yes | - | TikTok video URL (or Video ID for `tikwm`) |
| `provider` | No | `auto` | Options: `auto`, `tikwm`, `snaptik`, `postowl` |

**Example Requests:**
```bash
# Auto mode (tries tikwm first, falls back to snaptik/postowl on failure)
curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446"

# Specific provider
curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446&provider=snaptik"
curl "http://localhost:3000/api/tiktok?url=https://www.tiktok.com/@coniijuniorofficiel/video/7716545064733789446&provider=postowl"
```

---

## <img src="https://api.iconify.design/lucide/package.svg?color=%2364748b" width="20" height="20" align="absmiddle" /> Response Examples by Provider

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
*(Note: for photo/slideshow posts, `download.images` is automatically included as an array of image URLs.)*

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

## <img src="https://api.iconify.design/lucide/alert-triangle.svg?color=%2364748b" width="20" height="20" align="absmiddle" /> Error Response Examples

- **Missing `url` parameter (`400`):**
  ```json
  {
    "status": "error",
    "message": "Parameter 'url' diperlukan. Contoh: /api/tiktok?url=LINK_TIKTOK&provider=auto"
  }
  ```
- **Invalid `provider` name (`400`):**
  ```json
  {
    "status": "error",
    "code": 400,
    "message": "Provider 'ngasal' tidak tersedia. Pilihan valid: auto, tikwm, snaptik, postowl"
  }
  ```
- **Provider failed to fetch video (`502`):**
  ```json
  {
    "status": "error",
    "provider": "postowl",
    "message": "Could not fetch this TikTok. Double-check the link, and note that private or region-locked videos cannot be downloaded."
  }
  ```

---

## <img src="https://api.iconify.design/lucide/globe.svg?color=%2364748b" width="20" height="20" align="absmiddle" /> Deploy to Vercel
1. Push this repository to GitHub.
2. Open [Vercel](https://vercel.com/), click **New Project**, and import this repository.
3. Click **Deploy** (routing is already configured in `vercel.json`).
