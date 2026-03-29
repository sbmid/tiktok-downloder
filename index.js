const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Logika Scraper ssstik.io
async function scraperTiktok(url) {
    try {
        const formData = new URLSearchParams();
        formData.append('id', url);
        formData.append('locale', 'id');
        formData.append('tt', '');

        // Mengirim request ke web API ssstik.io
        const response = await axios.post('https://ssstik.io/abc?url=dl', formData, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36',
                'Content-Type': 'application/x-www-form-urlencoded',
                'Origin': 'https://ssstik.io',
                'Referer': 'https://ssstik.io/id',
            }
        });

        const $ = cheerio.load(response.data);
        
        const result = {
            status: "success",
            videoInfo: {
                desc: $('p.maintext').text().trim() || "Tidak ada deskripsi",
            },
            download: {}
        };

        // Mengekstrak tombol download dari hasil html ssstik.io
        $('a').each((i, el) => {
            const href = $(el).attr('href');
            const text = $(el).text().trim();
            if (href && href !== '#') {
                if (text.toLowerCase().includes('tanpa tanda air') || text.toLowerCase().includes('without watermark')) {
                    if (!result.download.video_no_watermark) {
                        result.download.video_no_watermark = href; // Mengambil link MP4 tanpa watermark pertama
                    }
                }
                if (text.toLowerCase().includes('unduh mp3') || text.toLowerCase().includes('mp3')) {
                    result.download.audio_mp3 = href; // Mengambil link Audio MP3
                }
            }
        });

        // Validasi jika gagal / video tidak ada
        if (!result.download.video_no_watermark) {
            return { status: "error", message: "Gagal mengambil data atau video mungkin error/dihapus." };
        }

        return result;
    } catch (error) {
        return { status: "error", message: error.message };
    }
}

// Endpoint utama API kita
app.get('/api/tiktok', async (req, res) => {
    const url = req.query.url;
    
    if (!url) {
        return res.status(400).json({ status: "error", message: "Parameter 'url' diperlukan. Contoh: /api/tiktok?url=LINK_TIKTOK" });
    }

    const data = await scraperTiktok(url);
    if (data.status === "error") {
        return res.status(500).json(data);
    }

    res.json(data);
});

// Endpoint dasar buat cek jalan tidaknya API
app.get('/', (req, res) => {
    res.json({ message: "API TikTok Scraper via ssstik.io berjalan lancar. Gunakan /api/tiktok?url=YOUR_URL" });
});

// Server listener (untuk test di laptop/PC lokal saja, kalo di Vercel akan otomatis dihandle)
if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
        console.log(`TikTok Scraper API Service On at http://localhost:${PORT}`);
    });
}

// Export supaya bisa dipakai oleh serverless function Vercel
module.exports = app;
