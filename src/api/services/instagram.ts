// Instagram Scraper Stable API (RapidAPI) Service
// Endpoint: ig_get_fb_profile.php (POST)

const IG_HOST = 'instagram-scraper-stable-api.p.rapidapi.com';
const IG_BASE = `https://${IG_HOST}`;

function getKey(): string {
  return (process.env.RAPIDAPI_KEY || '').replace(/"/g, '');
}

// In-memory cache to preserve monthly quota
const cache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL = 3 * 60 * 60 * 1000; // 3 hours

function fromCache(key: string) {
  const entry = cache.get(key);
  if (entry && Date.now() - entry.ts < CACHE_TTL) return entry.data;
  return null;
}
function toCache(key: string, data: any) {
  cache.set(key, { data, ts: Date.now() });
}

async function igPost(endpoint: string, body: Record<string, string>): Promise<any> {
  const cacheKey = `${endpoint}:${JSON.stringify(body)}`;
  const cached = fromCache(cacheKey);
  if (cached) return cached;

  const params = new URLSearchParams(body).toString();
  const res = await fetch(`${IG_BASE}/${endpoint}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'X-RapidAPI-Key': getKey(),
      'X-RapidAPI-Host': IG_HOST,
    },
    body: params,
  });
  const data = await res.json();
  if (!data?.error && !data?.message) toCache(cacheKey, data);
  return data;
}

async function igGet(endpoint: string, params: Record<string, string>): Promise<any> {
  const qs = new URLSearchParams(params).toString();
  const cacheKey = `GET:${endpoint}:${qs}`;
  const cached = fromCache(cacheKey);
  if (cached) return cached;

  const res = await fetch(`${IG_BASE}/${endpoint}?${qs}`, {
    method: 'GET',
    headers: {
      'X-RapidAPI-Key': getKey(),
      'X-RapidAPI-Host': IG_HOST,
    },
  });
  const data = await res.json();
  if (!data?.error && !data?.message) toCache(cacheKey, data);
  return data;
}

export interface IGProfile {
  username: string;
  fullName: string;
  biography: string;
  followers: number;
  following: number;
  posts: number;
  reels: number;
  isVerified: boolean;
  isPrivate: boolean;
  isBusiness: boolean;
  category: string;
  profilePicUrl: string;
  externalUrl: string;
  email: string;
  phone: string;
  pk: string;
}

// Get profile basic info
export async function getIGProfile(username: string): Promise<IGProfile | null> {
  const data = await igPost('ig_get_fb_profile.php', {
    username_or_url: username,
    data: 'basic',
  });

  if (data?.error || data?.message || !data?.username) return null;

  return {
    username: data.username,
    fullName: data.full_name || '',
    biography: data.biography || '',
    followers: data.follower_count || 0,
    following: data.following_count || 0,
    posts: data.media_count || 0,
    reels: data.total_clips_count || 0,
    isVerified: data.is_verified || false,
    isPrivate: data.is_private || false,
    isBusiness: data.is_business || false,
    category: data.category || '',
    profilePicUrl: data.profile_pic_url || '',
    externalUrl: data.external_url || '',
    email: data.email_from_biography || '',
    phone: data.phone_from_biography || '',
    pk: data.pk || data.id || '',
  };
}

// Search users + hashtags
export async function searchIG(query: string): Promise<any> {
  return igPost('ig_get_fb_profile.php', {
    username_or_url: query,
    data: 'search',
  });
}

// Get user stories (checks if published)
export async function getUserStories(username: string): Promise<any> {
  return igPost('ig_get_fb_profile.php', {
    username_or_url: username,
    data: 'has_stories_published',
  });
}

// Get user bio links
export async function getUserBioLinks(username: string): Promise<any> {
  return igPost('ig_get_fb_profile.php', {
    username_or_url: username,
    data: 'bio_links',
  });
}

// Get similar accounts
export async function getSimilarAccounts(username: string): Promise<IGProfile[]> {
  const data = await igGet('get_ig_user_about.php', { username_or_url: username });
  if (data?.error || !data) return [];
  return data;
}

// Batch get profiles (with quota protection)
export async function getBatchProfiles(usernames: string[]): Promise<IGProfile[]> {
  const results: IGProfile[] = [];
  for (const username of usernames) {
    try {
      const profile = await getIGProfile(username);
      if (profile) results.push(profile);
      // Small delay to avoid rate limiting
      await new Promise(r => setTimeout(r, 300));
    } catch (e) {
      console.error(`Failed to fetch ${username}:`, e);
    }
  }
  return results;
}
