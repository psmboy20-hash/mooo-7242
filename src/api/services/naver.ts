// Naver Search API Service
// Covers: Blog, Cafe, News mentions

const NAVER_BASE = 'https://openapi.naver.com/v1/search';

function getHeaders() {
  return {
    'X-Naver-Client-Id': (process.env.NAVER_CLIENT_ID || '').replace(/"/g, ''),
    'X-Naver-Client-Secret': (process.env.NAVER_CLIENT_SECRET || '').replace(/"/g, ''),
  };
}

export interface NaverItem {
  title: string;
  link: string;
  description: string;
  bloggername?: string;
  bloggerlink?: string;
  postdate?: string;
  cafename?: string;
  cafeurl?: string;
  pubDate?: string;
}

export interface NaverSearchResult {
  total: number;
  items: NaverItem[];
  query: string;
  type: string;
}

async function naverSearch(type: 'blog' | 'cafearticle' | 'news', query: string, display = 10, sort: 'sim' | 'date' = 'date', start = 1): Promise<NaverSearchResult> {
  const url = `${NAVER_BASE}/${type}?query=${encodeURIComponent(query)}&display=${display}&start=${start}&sort=${sort}`;
  const res = await fetch(url, { headers: getHeaders() });
  const data = await res.json() as any;

  return {
    total: data.total || 0,
    items: (data.items || []).map((item: any) => ({
      ...item,
      title: item.title.replace(/<[^>]*>/g, ''),
      description: item.description?.replace(/<[^>]*>/g, '') || '',
    })),
    query,
    type,
  };
}

// Get brand mentions across blog + cafe (display: how many items to fetch, max 100)
export async function getBrandMentions(brandName: string, display = 30): Promise<{
  blog: NaverSearchResult;
  cafe: NaverSearchResult;
  totalMentions: number;
  recentItems: NaverItem[];
}> {
  const fetchCount = Math.min(display, 100);
  const [blog, cafe] = await Promise.all([
    naverSearch('blog', brandName, fetchCount, 'date'),
    naverSearch('cafearticle', brandName, fetchCount, 'date'),
  ]);

  const allItems = [...blog.items, ...cafe.items]
    .sort((a, b) => {
      const da = a.postdate || a.pubDate || '';
      const db = b.postdate || b.pubDate || '';
      return db.localeCompare(da);
    });

  return {
    blog,
    cafe,
    totalMentions: blog.total + cafe.total,
    recentItems: allItems,
  };
}

// Get keyword trends by comparing mention counts
export async function getKeywordTrends(keywords: string[]): Promise<Array<{
  keyword: string;
  blogCount: number;
  cafeCount: number;
  total: number;
}>> {
  const results = await Promise.all(
    keywords.map(async (kw) => {
      const [blog, cafe] = await Promise.all([
        naverSearch('blog', kw, 1),
        naverSearch('cafearticle', kw, 1),
      ]);
      return {
        keyword: kw,
        blogCount: blog.total,
        cafeCount: cafe.total,
        total: blog.total + cafe.total,
      };
    })
  );
  return results.sort((a, b) => b.total - a.total);
}

// Get brand review/sentiment from recent mentions
export async function getBrandReviews(brandName: string, display = 20): Promise<NaverSearchResult> {
  return naverSearch('blog', `${brandName} 리뷰`, display, 'date');
}

// News mentions
export async function getBrandNews(brandName: string, display = 10): Promise<NaverSearchResult> {
  return naverSearch('news', brandName, display, 'date');
}
