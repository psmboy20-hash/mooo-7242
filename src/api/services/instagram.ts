// Instagram Internal API Service
// Uses authenticated session cookies (from .env) to bypass IP rate limits

const IG_APP_ID = '936619743392459';
const IG_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// In-memory cache (6hr TTL)
const cache = new Map<string, { data: any; ts: number }>();
const CACHE_TTL = 6 * 60 * 60 * 1000;

function fromCache(key: string) {
  const e = cache.get(key);
  if (e && Date.now() - e.ts < CACHE_TTL) return e.data;
  return null;
}
function toCache(key: string, data: any) {
  cache.set(key, { data, ts: Date.now() });
}

function buildHeaders(refererUsername: string) {
  const sessionId = process.env.IG_SESSION_ID;
  const csrfToken = process.env.IG_CSRF_TOKEN || '';
  const dsUserId  = process.env.IG_DS_USER_ID || '';

  const cookieParts: string[] = [];
  if (sessionId) cookieParts.push(`sessionid=${decodeURIComponent(sessionId)}`);
  if (csrfToken)  cookieParts.push(`csrftoken=${csrfToken}`);
  if (dsUserId)   cookieParts.push(`ds_user_id=${dsUserId}`);

  return {
    'User-Agent': IG_UA,
    'X-IG-App-ID': IG_APP_ID,
    'X-CSRFToken': csrfToken,
    'Accept': '*/*',
    'Accept-Language': 'ko-KR,ko;q=0.9',
    'Referer': `https://www.instagram.com/${refererUsername}/`,
    ...(cookieParts.length ? { 'Cookie': cookieParts.join('; ') } : {}),
  };
}

export interface IGProfile {
  username: string;
  fullName: string;
  biography: string;
  followers: number;
  following: number;
  posts: number;
  profilePic: string;
  isVerified: boolean;
  isBusiness: boolean;
  category: string | null;
  externalUrl: string | null;
  recentPosts: IGPost[];
}

export interface IGPost {
  id: string;
  shortcode: string;
  url: string;
  thumbnail: string;
  likes: number;
  comments: number;
  caption: string;
  isVideo: boolean;
  timestamp: number;
  takenAt: string;
}

async function fetchRecentPosts(userId: string, username: string): Promise<IGPost[]> {
  const cacheKey = `posts:${userId}`;
  const cached = fromCache(cacheKey);
  if (cached) return cached;

  const res = await fetch(
    `https://www.instagram.com/api/v1/feed/user/${userId}/?count=12`,
    { headers: buildHeaders(username) }
  );

  if (!res.ok) return [];

  const json = await res.json() as any;
  const items: IGPost[] = (json.items || []).slice(0, 12).map((item: any) => {
    const ts = (item.taken_at ?? 0) * 1000;
    const thumbnail =
      item.image_versions2?.candidates?.[0]?.url ||
      item.carousel_media?.[0]?.image_versions2?.candidates?.[0]?.url ||
      '';
    return {
      id: item.pk ?? item.id ?? '',
      shortcode: item.code ?? item.shortcode ?? '',
      url: `https://www.instagram.com/p/${item.code ?? item.shortcode ?? ''}/`,
      thumbnail,
      likes: item.like_count ?? 0,
      comments: item.comment_count ?? 0,
      caption: item.caption?.text ?? '',
      isVideo: item.media_type === 2,
      timestamp: ts,
      takenAt: new Date(ts).toLocaleDateString('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }),
    };
  });

  toCache(cacheKey, items);
  return items;
}

export async function getIGProfile(username: string): Promise<IGProfile> {
  const cacheKey = `profile:${username}`;
  const cached = fromCache(cacheKey);
  if (cached) return cached;

  const res = await fetch(
    `https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
    { headers: buildHeaders(username) }
  );

  if (!res.ok) {
    throw new Error(`Instagram API ${res.status}: ${res.statusText}`);
  }

  const json = await res.json() as any;
  const u = json?.data?.user;
  if (!u) throw new Error('Profile not found or private');

  // Fetch recent posts via feed/user endpoint (works with session cookies)
  await new Promise(r => setTimeout(r, 400));
  const recentPosts = await fetchRecentPosts(u.id, username);

  const profile: IGProfile = {
    username: u.username,
    fullName: u.full_name ?? '',
    biography: u.biography ?? '',
    followers: u.edge_followed_by?.count ?? 0,
    following: u.edge_follow?.count ?? 0,
    posts: u.edge_owner_to_timeline_media?.count ?? 0,
    profilePic: u.profile_pic_url ?? '',
    isVerified: u.is_verified ?? false,
    isBusiness: u.is_business_account ?? false,
    category: u.category_name ?? null,
    externalUrl: u.external_url ?? null,
    recentPosts,
  };

  toCache(cacheKey, profile);
  return profile;
}

export async function getIGProfiles(usernames: string[]): Promise<Record<string, IGProfile | { error: string }>> {
  const results: Record<string, IGProfile | { error: string }> = {};
  for (const username of usernames) {
    try {
      results[username] = await getIGProfile(username);
    } catch (e: any) {
      results[username] = { error: e.message };
    }
    if (usernames.indexOf(username) < usernames.length - 1) {
      await new Promise(r => setTimeout(r, 500));
    }
  }
  return results;
}
