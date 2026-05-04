// YouTube Data API v3 Service

const YT_BASE = 'https://www.googleapis.com/youtube/v3';

function getKey(): string {
  return (process.env.YOUTUBE_API_KEY || '').replace(/"/g, '');
}

export interface YTChannel {
  id: string;
  title: string;
  description: string;
  customUrl: string;
  subscriberCount: number;
  videoCount: number;
  viewCount: number;
  thumbnail: string;
  publishedAt: string;
}

export interface YTVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  duration: string;
  channelTitle: string;
  channelId: string;
  tags: string[];
}

// Search channels by keyword
export async function searchChannels(query: string, maxResults = 10): Promise<YTChannel[]> {
  const key = getKey();
  const searchUrl = `${YT_BASE}/search?part=snippet&q=${encodeURIComponent(query)}&type=channel&maxResults=${maxResults}&regionCode=KR&relevanceLanguage=ko&key=${key}`;
  const res = await fetch(searchUrl);
  const data = await res.json() as any;

  if (!data.items) return [];

  const channelIds = data.items.map((i: any) => i.id.channelId).join(',');
  const statsUrl = `${YT_BASE}/channels?part=statistics,snippet,brandingSettings&id=${channelIds}&key=${key}`;
  const statsRes = await fetch(statsUrl);
  const statsData = await statsRes.json() as any;

  return (statsData.items || []).map((ch: any) => ({
    id: ch.id,
    title: ch.snippet.title,
    description: ch.snippet.description?.slice(0, 200) || '',
    customUrl: ch.snippet.customUrl || '',
    subscriberCount: parseInt(ch.statistics?.subscriberCount || '0'),
    videoCount: parseInt(ch.statistics?.videoCount || '0'),
    viewCount: parseInt(ch.statistics?.viewCount || '0'),
    thumbnail: ch.snippet.thumbnails?.medium?.url || ch.snippet.thumbnails?.default?.url || '',
    publishedAt: ch.snippet.publishedAt || '',
  }));
}

// Get channel details by ID or handle
export async function getChannel(channelId: string): Promise<YTChannel | null> {
  const key = getKey();
  const url = `${YT_BASE}/channels?part=statistics,snippet&id=${channelId}&key=${key}`;
  const res = await fetch(url);
  const data = await res.json() as any;
  const ch = data.items?.[0];
  if (!ch) return null;
  return {
    id: ch.id,
    title: ch.snippet.title,
    description: ch.snippet.description?.slice(0, 200) || '',
    customUrl: ch.snippet.customUrl || '',
    subscriberCount: parseInt(ch.statistics?.subscriberCount || '0'),
    videoCount: parseInt(ch.statistics?.videoCount || '0'),
    viewCount: parseInt(ch.statistics?.viewCount || '0'),
    thumbnail: ch.snippet.thumbnails?.medium?.url || '',
    publishedAt: ch.snippet.publishedAt || '',
  };
}

// Get channel videos (most popular or recent)
export async function getChannelVideos(channelId: string, order: 'date' | 'viewCount' = 'date', maxResults = 12): Promise<YTVideo[]> {
  const key = getKey();
  const searchUrl = `${YT_BASE}/search?part=snippet&channelId=${channelId}&type=video&order=${order}&maxResults=${maxResults}&key=${key}`;
  const res = await fetch(searchUrl);
  const data = await res.json() as any;

  if (!data.items?.length) return [];

  const videoIds = data.items.map((i: any) => i.id.videoId).join(',');
  const statsUrl = `${YT_BASE}/videos?part=statistics,contentDetails,snippet&id=${videoIds}&key=${key}`;
  const statsRes = await fetch(statsUrl);
  const statsData = await statsRes.json() as any;

  return (statsData.items || []).map((v: any) => ({
    id: v.id,
    title: v.snippet.title,
    description: v.snippet.description?.slice(0, 200) || '',
    thumbnail: v.snippet.thumbnails?.medium?.url || v.snippet.thumbnails?.default?.url || '',
    publishedAt: v.snippet.publishedAt,
    viewCount: parseInt(v.statistics?.viewCount || '0'),
    likeCount: parseInt(v.statistics?.likeCount || '0'),
    commentCount: parseInt(v.statistics?.commentCount || '0'),
    duration: v.contentDetails?.duration || '',
    channelTitle: v.snippet.channelTitle,
    channelId: v.snippet.channelId,
    tags: v.snippet.tags?.slice(0, 5) || [],
  }));
}

// Search videos by keyword - trending/popular
export async function searchVideos(query: string, maxResults = 12, order: 'relevance' | 'viewCount' | 'date' = 'relevance'): Promise<YTVideo[]> {
  const key = getKey();
  const searchUrl = `${YT_BASE}/search?part=snippet&q=${encodeURIComponent(query)}&type=video&maxResults=${maxResults}&order=${order}&regionCode=KR&relevanceLanguage=ko&key=${key}`;
  const res = await fetch(searchUrl);
  const data = await res.json() as any;

  if (!data.items?.length) return [];

  const videoIds = data.items.map((i: any) => i.id.videoId).join(',');
  const statsUrl = `${YT_BASE}/videos?part=statistics,contentDetails,snippet&id=${videoIds}&key=${key}`;
  const statsRes = await fetch(statsUrl);
  const statsData = await statsRes.json() as any;

  return (statsData.items || []).map((v: any) => ({
    id: v.id,
    title: v.snippet.title,
    description: v.snippet.description?.slice(0, 200) || '',
    thumbnail: v.snippet.thumbnails?.medium?.url || v.snippet.thumbnails?.default?.url || '',
    publishedAt: v.snippet.publishedAt,
    viewCount: parseInt(v.statistics?.viewCount || '0'),
    likeCount: parseInt(v.statistics?.likeCount || '0'),
    commentCount: parseInt(v.statistics?.commentCount || '0'),
    duration: v.contentDetails?.duration || '',
    channelTitle: v.snippet.channelTitle,
    channelId: v.snippet.channelId,
    tags: v.snippet.tags?.slice(0, 5) || [],
  }));
}

// Get trending/popular videos in Fashion category (ID: 26)
export async function getTrendingFashionVideos(maxResults = 12): Promise<YTVideo[]> {
  // Always search for fashion/style content (category ID 26 = Entertainment, not Fashion)
  // Use keyword search for reliable fashion content
  try {
    const results = await searchVideos('패션 코디 스타일링 OOTD', maxResults, 'viewCount');
    if (results.length > 0) return results;
  } catch {}

  const key = getKey();
  const url = `${YT_BASE}/videos?part=statistics,contentDetails,snippet&chart=mostPopular&regionCode=KR&maxResults=${maxResults}&key=${key}`;
  const res = await fetch(url);
  const data = await res.json() as any;

  return (data.items || []).map((v: any) => ({
    id: v.id,
    title: v.snippet.title,
    description: v.snippet.description?.slice(0, 200) || '',
    thumbnail: v.snippet.thumbnails?.medium?.url || '',
    publishedAt: v.snippet.publishedAt,
    viewCount: parseInt(v.statistics?.viewCount || '0'),
    likeCount: parseInt(v.statistics?.likeCount || '0'),
    commentCount: parseInt(v.statistics?.commentCount || '0'),
    duration: v.contentDetails?.duration || '',
    channelTitle: v.snippet.channelTitle,
    channelId: v.snippet.channelId,
    tags: v.snippet.tags?.slice(0, 5) || [],
  }));
}
