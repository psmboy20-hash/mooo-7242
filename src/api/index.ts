import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { searchChannels, getChannelVideos, searchVideos, getTrendingFashionVideos, getChannel } from './services/youtube';
import { getIGProfile, getIGProfiles } from './services/instagram';
import { getBrandMentions, getKeywordTrends, getBrandReviews, getBrandNews } from './services/naver';

const app = new Hono().basePath('api');

app.use(cors({ origin: '*' }));

app.get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }));

// ─── YOUTUBE ROUTES ──────────────────────────────────────────

// Search influencer channels by keyword
app.get('/youtube/search', async (c) => {
  const q = c.req.query('q') || '패션';
  const maxResults = parseInt(c.req.query('max') || '10');
  try {
    const channels = await searchChannels(q, maxResults);
    return c.json({ ok: true, data: channels });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Get channel details
app.get('/youtube/channel/:id', async (c) => {
  const id = c.req.param('id');
  try {
    const channel = await getChannel(id);
    return c.json({ ok: true, data: channel });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Get channel videos
app.get('/youtube/channel/:id/videos', async (c) => {
  const id = c.req.param('id');
  const order = (c.req.query('order') || 'date') as 'date' | 'viewCount';
  const max = parseInt(c.req.query('max') || '12');
  try {
    const videos = await getChannelVideos(id, order, max);
    return c.json({ ok: true, data: videos });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Search videos by keyword
app.get('/youtube/videos/search', async (c) => {
  const q = c.req.query('q') || '패션';
  const order = (c.req.query('order') || 'relevance') as any;
  const max = parseInt(c.req.query('max') || '12');
  try {
    const videos = await searchVideos(q, max, order);
    return c.json({ ok: true, data: videos });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Trending fashion videos
app.get('/youtube/trending', async (c) => {
  const max = parseInt(c.req.query('max') || '12');
  try {
    const videos = await getTrendingFashionVideos(max);
    return c.json({ ok: true, data: videos });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// ─── INSTAGRAM ROUTES ────────────────────────────────────────

// Get single IG profile
app.get('/instagram/profile/:username', async (c) => {
  const username = c.req.param('username');
  try {
    const profile = await getIGProfile(username);
    if (!profile) return c.json({ ok: false, error: 'Profile not found' }, 404);
    return c.json({ ok: true, data: profile });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Batch get IG profiles (for brand monitoring)
app.post('/instagram/profiles', async (c) => {
  const body = await c.req.json();
  const usernames: string[] = body.usernames || [];
  try {
    const profiles = await getIGProfiles(usernames);
    return c.json({ ok: true, data: profiles });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Similar accounts — placeholder (no longer using RapidAPI)
app.get('/instagram/similar/:username', async (c) => {
  return c.json({ ok: true, data: [] });
});

// ─── NAVER ROUTES ────────────────────────────────────────────

// Brand mentions (blog + cafe)
app.get('/naver/mentions/:brand', async (c) => {
  const brand = c.req.param('brand');
  const display = parseInt(c.req.query('display') || '50');
  try {
    const data = await getBrandMentions(brand, display);
    return c.json({ ok: true, data });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Keyword trends comparison
app.get('/naver/trends', async (c) => {
  const kwRaw = c.req.query('keywords') || '패션,코디,무신사,29CM,W컨셉';
  const keywords = kwRaw.split(',').map(k => k.trim());
  try {
    const data = await getKeywordTrends(keywords);
    return c.json({ ok: true, data });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Brand reviews
app.get('/naver/reviews/:brand', async (c) => {
  const brand = c.req.param('brand');
  const display = parseInt(c.req.query('display') || '20');
  try {
    const data = await getBrandReviews(brand, display);
    return c.json({ ok: true, data });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// Brand news
app.get('/naver/news/:brand', async (c) => {
  const brand = c.req.param('brand');
  try {
    const data = await getBrandNews(brand);
    return c.json({ ok: true, data });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// ─── COMBINED BRAND INTELLIGENCE ─────────────────────────────

// Full brand intel: IG profile + Naver mentions + news
app.get('/brand-intel/:brand', async (c) => {
  const brand = c.req.param('brand');
  const igHandle = c.req.query('ig') || brand;

  try {
    const [igProfile, mentions, reviews] = await Promise.allSettled([
      getIGProfile(igHandle),
      getBrandMentions(brand),
      getBrandReviews(brand, 5),
    ]);

    return c.json({
      ok: true,
      data: {
        ig: igProfile.status === 'fulfilled' ? igProfile.value : null,
        mentions: mentions.status === 'fulfilled' ? mentions.value : null,
        reviews: reviews.status === 'fulfilled' ? reviews.value : null,
      }
    });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

// ─── INFLUENCER SEARCH ───────────────────────────────────────

// Unified keyword search: YouTube channels + IG profiles
app.get('/influencer/search', async (c) => {
  const q = c.req.query('q') || '패션';
  const platform = c.req.query('platform') || 'all';

  try {
    const results: any = { query: q };

    if (platform === 'all' || platform === 'youtube') {
      results.youtube = await searchChannels(q, 8);
    }

    if (platform === 'all' || platform === 'instagram') {
      // Use keyword as IG username search
      const igProfile = await getIGProfile(q.replace(/\s/g, '').toLowerCase());
      results.instagram = igProfile ? [igProfile] : [];
    }

    return c.json({ ok: true, data: results });
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});

export default app;

// ─── Product search routes ────────────────────────────────────
import { searchMusinsa, search29CM, searchAllPlatforms } from './services/products';

app.get('/products/search', async (c) => {
  const keyword = c.req.query('keyword') || '';
  const source = c.req.query('source') || 'all';
  if (!keyword) return c.json({ ok: false, error: 'keyword required' }, 400);
  try {
    if (source === 'musinsa') {
      const data = await searchMusinsa(keyword);
      return c.json({ ok: true, data });
    } else if (source === '29cm') {
      const data = await search29CM(keyword);
      return c.json({ ok: true, data });
    } else {
      const data = await searchAllPlatforms(keyword);
      return c.json({ ok: true, data });
    }
  } catch (e: any) {
    return c.json({ ok: false, error: e.message }, 500);
  }
});
