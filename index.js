/**
 * @file index.js
 * @description Multi-Provider TikTok Downloader REST API via pure HTTPS JSON requests (tanpa HTML element scraping), siap deploy di Vercel Serverless.
 * @requires Node.js >= 18, express, axios, cors
 * @author Azrial Galih Prasetyo
 * @instagram @al.sebirumatahari_
 * @telegram @sbmshop
 */

const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const TIMEOUT = 15000;

app.use(cors());
app.use(express.json());

const extractPostowlUrl = (href) => {
    if (!href) return null;
    try {
        const parsed = new URL(href, 'https://postowl.io');
        return parsed.searchParams.get('u') || parsed.href;
    } catch {
        return href;
    }
};

// R.I.P ssstik.io + cheerio, semua provider di bawah murni JSON API tanpa ngemis elemen HTML.
const PROVIDERS = {
    async tikwm(url) {
        const { data: res } = await axios.get('https://www.tikwm.com/api/', {
            params: { url, hd: 1 },
            timeout: TIMEOUT,
            headers: { 'Accept': 'application/json', 'User-Agent': UA }
        });

        if (res?.code !== 0 || !res?.data) {
            throw new Error(res?.msg || 'TikWM mengembalikan response kosong');
        }

        const d = res.data;
        return {
            status: 'success',
            provider: 'tikwm',
            videoInfo: {
                id: d.id || null,
                desc: d.title || 'Tidak ada deskripsi',
                duration: d.duration ?? null,
                cover: d.cover || null,
                author: d.author ? {
                    id: d.author.id,
                    username: d.author.unique_id,
                    nickname: d.author.nickname,
                    avatar: d.author.avatar
                } : null,
                stats: {
                    plays: d.play_count ?? null,
                    likes: d.digg_count ?? null,
                    comments: d.comment_count ?? null,
                    shares: d.share_count ?? null
                }
            },
            download: {
                video_no_watermark: d.play || null,
                video_hd: d.hdplay || null,
                video_watermark: d.wmplay || null,
                audio_mp3: d.music || null,
                ...(Array.isArray(d.images) && d.images.length ? { images: d.images } : {})
            }
        };
    },

    async snaptik(url) {
        const { data: d } = await axios.post('https://snaptik.fi/api/tiktok', { url, prefetch: true }, {
            timeout: TIMEOUT,
            headers: {
                'Content-Type': 'application/json',
                'Origin': 'https://snaptik.fi',
                'Referer': 'https://snaptik.fi/id',
                'User-Agent': UA
            }
        });

        if (!d?.download_link?.no_watermark) {
            throw new Error(d?.message || d?.error || 'Snaptik gagal mengambil link video');
        }

        return {
            status: 'success',
            provider: 'snaptik',
            videoInfo: {
                id: null,
                desc: d.title || d.description || 'Tidak ada deskripsi',
                duration: d.duration ?? null,
                cover: d.cover || null,
                author: d.author ? {
                    id: null,
                    username: d.author.uniqueId || null,
                    nickname: d.author.nickname || d.artist || null,
                    avatar: d.author.avatar || null
                } : null,
                stats: d.statistics ? {
                    plays: d.statistics.play_count ?? null,
                    likes: d.statistics.digg_count ?? null,
                    comments: d.statistics.comment_count ?? null,
                    shares: d.statistics.share_count ?? null
                } : null
            },
            download: {
                video_no_watermark: d.download_link.no_watermark || null,
                video_hd: d.download_link.no_watermark_hd || null,
                video_watermark: d.download_link.watermark || null,
                audio_mp3: d.audio || d.download_link.mp3 || null
            }
        };
    },

    async postowl(url) {
        const { data: res } = await axios.post('https://postowl.io/api/free-tools/video-downloader', { platform: 'tiktok', url }, {
            timeout: TIMEOUT,
            headers: {
                'Content-Type': 'application/json',
                'Origin': 'https://postowl.io',
                'Referer': 'https://postowl.io/tools/tiktok-video-downloader',
                'User-Agent': UA
            }
        });

        const v = res?.video;
        const downloads = Array.isArray(v?.downloads) ? v.downloads : [];
        if (!v || !downloads.length) {
            throw new Error(res?.error || 'PostOwl gagal mengambil data video');
        }

        const findLink = (pred) => extractPostowlUrl(downloads.find(pred)?.href);

        return {
            status: 'success',
            provider: 'postowl',
            videoInfo: {
                id: null,
                desc: v.title || 'Tidak ada deskripsi',
                duration: v.durationSec ?? null,
                cover: extractPostowlUrl(v.thumbnail),
                author: v.author ? { id: null, username: null, nickname: v.author, avatar: null } : null,
                stats: null
            },
            download: {
                video_no_watermark: findLink((x) => x.kind === 'video' && x.noWatermark && !/hd/i.test(x.quality))
                    || findLink((x) => x.kind === 'video' && x.noWatermark),
                video_hd: findLink((x) => x.kind === 'video' && x.noWatermark && /hd/i.test(x.quality)),
                video_watermark: findLink((x) => x.kind === 'video' && !x.noWatermark),
                audio_mp3: findLink((x) => x.kind === 'audio')
            }
        };
    }
};

const PROVIDER_NAMES = Object.keys(PROVIDERS);

async function fetchTikTok(url, provider = 'auto') {
    const target = provider.toLowerCase();

    if (target !== 'auto') {
        if (!PROVIDERS[target]) {
            return {
                status: 'error',
                code: 400,
                message: `Provider '${provider}' tidak tersedia. Pilihan valid: auto, ${PROVIDER_NAMES.join(', ')}`
            };
        }
        try {
            return await PROVIDERS[target](url);
        } catch (error) {
            const detail = error.response?.data?.msg || error.response?.data?.error || error.message;
            console.error(`[index.js -> fetchTikTok] Provider '${target}' failed | url=${url} | status=${error.response?.status || 'ERR'} | error=${detail}`);
            return { status: 'error', provider: target, message: detail };
        }
    }

    const errors = [];
    for (const name of PROVIDER_NAMES) {
        try {
            return await PROVIDERS[name](url);
        } catch (error) {
            const detail = error.response?.data?.msg || error.response?.data?.error || error.message;
            console.error(`[index.js -> fetchTikTok] Fallback '${name}' failed | url=${url} | status=${error.response?.status || 'ERR'} | error=${detail}`);
            errors.push(`${name}: ${detail}`);
        }
    }

    return { status: 'error', message: `Semua provider gagal (${errors.join(' | ')})` };
}

app.get('/api/tiktok', async (req, res) => {
    const { url, provider = 'auto' } = req.query;
    if (!url) {
        return res.status(400).json({
            status: 'error',
            message: "Parameter 'url' diperlukan. Contoh: /api/tiktok?url=LINK_TIKTOK&provider=auto"
        });
    }

    const data = await fetchTikTok(url, provider);
    if (data.status === 'error') {
        return res.status(data.code || 502).json(data);
    }
    return res.json(data);
});

app.get('/api/providers', (req, res) => {
    res.json({
        status: 'success',
        default: 'auto',
        providers: PROVIDER_NAMES
    });
});

app.get('/', (req, res) => {
    res.json({
        message: 'Multi-Provider TikTok Downloader API (Pure JSON Request) aktif.',
        endpoints: {
            download: '/api/tiktok?url=YOUR_URL&provider=auto',
            providers: '/api/providers'
        },
        availableProviders: ['auto', ...PROVIDER_NAMES]
    });
});

if (require.main === module) {
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => console.log(`TikTok API Service On at http://localhost:${PORT}`));
}

module.exports = app;
