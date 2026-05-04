import { useState, useEffect, useRef } from 'react';
import TopBar from '../components/TopBar';
import { TrendingUp, MessageSquare, Star, Newspaper, RefreshCw, ExternalLink, ChevronDown, ChevronUp, ShoppingBag, Search, X, Trophy, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import DateRangePicker, { DateRange, getDateRangeFromDays, filterByDateRange } from '../components/DateRangePicker';

// ─── Constants ────────────────────────────────────────────────
const DEFAULT_BRANDS = [
  { id: 'thebarnnet',    name: '더바넷',     ig: 'thebarnnet',    color: '#1a1a1a' },
  { id: 'facadepattern', name: '파사드패턴',  ig: 'facade_pattern', color: '#2d4a3e' },
];

const BRAND_COLORS = ['#C41E3A','#2d4a3e','#6366f1','#0ea5e9','#f59e0b','#8B5CF6','#ec4899','#14b8a6','#f97316','#84cc16'];

function loadBrands() {
  try {
    const saved = localStorage.getItem('bi_brands');
    if (saved) return JSON.parse(saved);
  } catch {}
  return DEFAULT_BRANDS;
}
function saveBrands(brands: typeof DEFAULT_BRANDS) {
  localStorage.setItem('bi_brands', JSON.stringify(brands));
}

// PERIOD_OPTIONS moved to DateRangePicker component

// Korean fashion/product keywords for product extraction
const PRODUCT_KEYWORDS = [
  '자켓','재킷','코트','패딩','점퍼','바람막이',
  '셔츠','블라우스','티셔츠','니트','스웨터','후드',
  '원피스','드레스','스커트','치마','바지','팬츠','슬랙스','청바지','데님',
  '가디건','베스트','조끼','레깅스','수트',
  '운동화','스니커즈','로퍼','부츠','샌들','플랫','힐','구두',
  '백','가방','숄더백','크로스백','토트백','클러치','파우치',
  '벨트','스카프','모자','캡','비니','양말','장갑','선글라스',
];

// ─── Product types ────────────────────────────────────────────
interface Product {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  discountRate: number;
  thumbnail: string;
  url: string;
  reviewCount: number;
  reviewScore: number;
  isSoldOut: boolean;
  source: 'musinsa' | '29cm' | 'wconcept';
  category?: string;
}

// ─── Types ────────────────────────────────────────────────────
interface NaverItem {
  title: string;
  link: string;
  description: string;
  bloggername?: string;
  cafename?: string;
  postdate?: string;
  pubDate?: string;
}

interface MentionData {
  totalMentions: number;
  blog: { total: number; items: NaverItem[] };
  cafe: { total: number; items: NaverItem[] };
  recentItems: NaverItem[];
}

interface ProductRank {
  name: string;
  count: number;
  pct: number;
}

// ─── Helpers ──────────────────────────────────────────────────
function parseItemDate(item: NaverItem): Date | null {
  const d = item.postdate || item.pubDate || '';
  if (!d) return null;
  // postdate: "20260127"
  if (/^\d{8}$/.test(d)) return new Date(`${d.slice(0,4)}-${d.slice(4,6)}-${d.slice(6)}`);
  // pubDate: "Mon, 27 Jan 2026 ..." rss format
  try { return new Date(d); } catch { return null; }
}

function filterByPeriod(items: NaverItem[], days: number): NaverItem[] {
  if (days === 0) return items;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return items.filter(item => {
    const d = parseItemDate(item);
    return d ? d >= cutoff : true; // keep undated items
  });
}

function extractProductRanking(items: NaverItem[]): ProductRank[] {
  const counts: Record<string, number> = {};
  items.forEach(item => {
    const text = (item.title + ' ' + item.description).toLowerCase();
    PRODUCT_KEYWORDS.forEach(kw => {
      if (text.includes(kw)) {
        counts[kw] = (counts[kw] || 0) + 1;
      }
    });
  });
  const total = items.length || 1;
  return Object.entries(counts)
    .map(([name, count]) => ({ name, count, pct: Math.round((count / total) * 100) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
}

function dateRangeLabel(days: number): string {
  if (days === 0) return '전체 기간';
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  const fmt = (d: Date) => `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
  return `${fmt(start)} ~ ${fmt(end)}`;
}

// ─── IGProfile type (matching service) ──────────────────────
interface IGPost {
  id: string; shortcode: string; url: string; thumbnail: string;
  likes: number; comments: number; caption: string; isVideo: boolean;
  timestamp: number; takenAt: string;
}
interface IGProfile {
  username: string; fullName: string; biography: string;
  followers: number; following: number; posts: number;
  isVerified: boolean; isBusiness: boolean; category: string | null;
  profilePic: string; externalUrl: string | null;
  recentPosts: IGPost[];
}

// ─── Component ────────────────────────────────────────────────
export default function BrandIntel() {
  const [brands, setBrands] = useState<typeof DEFAULT_BRANDS>(() => loadBrands());
  const [selectedBrand, setSelectedBrand] = useState<typeof DEFAULT_BRANDS[0]>(() => loadBrands()[0]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [addName, setAddName] = useState('');
  const [addIg, setAddIg] = useState('');
  const addNameRef = useRef<HTMLInputElement>(null);
  // legacy - keep for compat
  const [customInput, setCustomInput] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const customRef = useRef<HTMLInputElement>(null);

  const [dateRange, setDateRange] = useState<DateRange>(() => getDateRangeFromDays(0));
  const [activeDays, setActiveDays] = useState<number | null>(0); // 0 = 전체
  const [mentionData, setMentionData] = useState<MentionData | null>(null);
  const [reviews, setReviews] = useState<NaverItem[]>([]);
  const [newsItems, setNewsItems] = useState<NaverItem[]>([]);
  const [kwTrends, setKwTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedItem, setExpandedItem] = useState<number | null>(null);

  // Instagram
  const [igProfile, setIgProfile] = useState<IGProfile | null>(null);
  const [igLoading, setIgLoading] = useState(false);

  // Filtered/derived — use full blog+cafe items arrays, not the sliced recentItems
  const allItems = mentionData
    ? [...(mentionData.blog.items || []), ...(mentionData.cafe.items || [])]
        .sort((a, b) => {
          const da = a.postdate || a.pubDate || '';
          const db = b.postdate || b.pubDate || '';
          return db.localeCompare(da);
        })
    : [];
  const filteredMentions = filterByDateRange(allItems, dateRange);
  const productRanking = extractProductRanking(filteredMentions);

  // Product search state
  const [products, setProducts] = useState<Product[]>([]);
  const [productSource, setProductSource] = useState<'all' | 'musinsa' | '29cm'>('all');
  const [productLoading, setProductLoading] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);
  const [productCounts, setProductCounts] = useState({ musinsa: 0, cm29: 0 });
  const [sortBy, setSortBy] = useState<'popular' | 'price_asc' | 'price_desc' | 'review'>('popular');

  const fetchIGProfile = async (brand: typeof selectedBrand) => {
    const igHandle = (brand as any).ig as string | undefined;
    if (!igHandle) { setIgProfile(null); return; }
    setIgLoading(true);
    try {
      const res = await fetch(`/api/instagram/profile/${encodeURIComponent(igHandle)}`).then(r => r.json());
      if (res.ok) setIgProfile(res.data);
      else setIgProfile(null);
    } catch { setIgProfile(null); }
    setIgLoading(false);
  };

  const fetchBrandData = async (brand: typeof selectedBrand) => {
    setLoading(true);
    setMentionData(null);
    setReviews([]);
    setNewsItems([]);
    setExpandedItem(null);
    fetchIGProfile(brand);
    try {
      const [mentionRes, reviewRes, newsRes] = await Promise.all([
        fetch(`/api/naver/mentions/${encodeURIComponent(brand.name)}?display=100`).then(r => r.json()),
        fetch(`/api/naver/reviews/${encodeURIComponent(brand.name)}?display=10`).then(r => r.json()),
        fetch(`/api/naver/news/${encodeURIComponent(brand.name)}`).then(r => r.json()),
      ]);
      // Only update state if this fetch returned actual data (guard against race)
      if (mentionRes.ok && mentionRes.data?.blog?.items?.length > 0) setMentionData(mentionRes.data);
      else if (mentionRes.ok && !mentionRes.data?.blog?.items?.length) {
        // Retry once after short delay (Naver rate limit / StrictMode double-invoke)
        setTimeout(async () => {
          try {
            const retry = await fetch(`/api/naver/mentions/${encodeURIComponent(brand.name)}?display=100`).then(r => r.json());
            if (retry.ok) setMentionData(retry.data);
          } catch {}
        }, 1500);
      }
      if (reviewRes.ok) setReviews(reviewRes.data?.items || []);
      if (newsRes.ok) setNewsItems(newsRes.data?.items || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const fetchKeywordTrends = async () => {
    try {
      const res = await fetch('/api/naver/trends?keywords=패션코디,무신사,29CM,W컨셉,알인크루').then(r => r.json());
      if (res.ok) setKwTrends(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchBrandData(selectedBrand);
    fetchKeywordTrends();
    fetchProducts(selectedBrand);
  }, []);

  const handleBrandSelect = (brand: typeof selectedBrand) => {
    setSelectedBrand(brand);
    setShowCustomInput(false);
    setCustomInput('');
    fetchBrandData(brand);
    fetchProducts(brand);
  };

  const handleCustomSearch = () => {
    const name = customInput.trim();
    if (!name) return;
    const brand = { id: `custom_${name}`, name, color: '#8B5CF6', ig: '' };
    setSelectedBrand(brand);
    setShowCustomInput(false);
    fetchBrandData(brand);
    fetchProducts(brand);
  };

  const handleAddBrand = () => {
    const name = addName.trim();
    const ig = addIg.trim();
    if (!name) return;
    const id = `brand_${name.replace(/\s+/g, '_').toLowerCase()}`;
    if (brands.find(b => b.id === id)) return;
    const color = BRAND_COLORS[brands.length % BRAND_COLORS.length];
    const newBrand = { id, name, ig, color };
    const next = [...brands, newBrand];
    setBrands(next);
    saveBrands(next);
    setAddName(''); setAddIg(''); setShowAddForm(false);
    handleBrandSelect(newBrand);
  };

  const handleDeleteBrand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const next = brands.filter(b => b.id !== id);
    // prevent deleting all
    if (next.length === 0) return;
    setBrands(next);
    saveBrands(next);
    if (selectedBrand.id === id) {
      handleBrandSelect(next[0]);
    }
  };

  const fetchProducts = async (brand: typeof selectedBrand, source: typeof productSource = productSource) => {
    setProductLoading(true);
    setProductError(null);
    setProducts([]);
    try {
      if (source === 'all') {
        const [musinsaRes, cm29Res] = await Promise.all([
          fetch(`/api/products/search?keyword=${encodeURIComponent(brand.name)}&source=musinsa`).then(r => r.json()),
          fetch(`/api/products/search?keyword=${encodeURIComponent(brand.name)}&source=29cm`).then(r => r.json()),
        ]);
        const allProds: Product[] = [
          ...(musinsaRes.ok ? musinsaRes.data.products : []),
          ...(cm29Res.ok ? cm29Res.data.products : []),
        ];
        setProducts(allProds);
        setProductCounts({
          musinsa: musinsaRes.ok ? musinsaRes.data.products.length : 0,
          cm29: cm29Res.ok ? cm29Res.data.products.length : 0,
        });
      } else {
        const res = await fetch(`/api/products/search?keyword=${encodeURIComponent(brand.name)}&source=${source}`).then(r => r.json());
        if (res.ok) {
          setProducts(res.data.products);
          setProductCounts(prev => ({ ...prev, [source === '29cm' ? 'cm29' : source]: res.data.products.length }));
        } else {
          setProductError(res.error || '검색 실패');
        }
      }
    } catch (e: any) {
      setProductError(e.message);
    }
    setProductLoading(false);
  };

  // period-filtered blog/cafe counts
  const filteredBlogCount = mentionData
    ? filterByDateRange(mentionData.blog.items, dateRange).length
    : 0;
  const filteredCafeCount = mentionData
    ? filterByDateRange(mentionData.cafe.items, dateRange).length
    : 0;
  const filteredTotal = filteredBlogCount + filteredCafeCount;
  // raw API totals (for reference)
  const rawBlogTotal = mentionData?.blog.total || 0;
  const rawCafeTotal = mentionData?.cafe.total || 0;

  const isCustomBrand = !brands.find(b => b.id === selectedBrand.id);

  return (
    <div className="animate-fadeUp">
      <TopBar title="브랜드 인텔리전스" subtitle="언급량 · 제품 순위 · 리뷰 — 실시간 데이터" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* ── Brand selector row ── */}
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {brands.map(b => (
            <div key={b.id} style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <button onClick={() => handleBrandSelect(b)} style={{
                padding: '8px 20px', paddingRight: brands.length > 1 ? 32 : 20, borderRadius: 4,
                border: `1px solid ${selectedBrand.id === b.id ? b.color : 'var(--color-border)'}`,
                background: selectedBrand.id === b.id ? b.color : 'var(--color-bg-card)',
                color: selectedBrand.id === b.id ? '#fff' : 'var(--color-text-muted)',
                cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.15s',
              }}>
                {b.name}
              </button>
              {brands.length > 1 && (
                <button
                  onClick={e => handleDeleteBrand(b.id, e)}
                  title="브랜드 삭제"
                  style={{
                    position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', padding: 2,
                    color: selectedBrand.id === b.id ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)',
                    display: 'flex', alignItems: 'center',
                  }}
                >
                  <X size={11} />
                </button>
              )}
            </div>
          ))}

          {/* 브랜드 추가 */}
          {!showAddForm ? (
            <button onClick={() => { setShowAddForm(true); setTimeout(() => addNameRef.current?.focus(), 50); }} style={{
              padding: '8px 14px', borderRadius: 4, border: '1px dashed var(--color-border)',
              background: 'transparent', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 12,
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              + 브랜드 추가
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                ref={addNameRef}
                value={addName}
                onChange={e => setAddName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addIg ? handleAddBrand() : undefined}
                placeholder="브랜드명 (예: 더바넷)"
                style={{
                  padding: '8px 12px', border: '1px solid var(--color-primary)', borderRadius: 4,
                  fontSize: 13, outline: 'none', background: 'var(--color-bg-card)', color: 'var(--color-text)', width: 150,
                }}
              />
              <input
                value={addIg}
                onChange={e => setAddIg(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAddBrand()}
                placeholder="IG username (예: thebarnnet)"
                style={{
                  padding: '8px 12px', border: '1px solid var(--color-primary)', borderRadius: 4,
                  fontSize: 13, outline: 'none', background: 'var(--color-bg-card)', color: 'var(--color-text)', width: 180,
                }}
              />
              <button onClick={handleAddBrand} style={{ padding: '8px 14px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>추가</button>
              <button onClick={() => { setShowAddForm(false); setAddName(''); setAddIg(''); }} style={{ padding: '8px', background: 'transparent', border: '1px solid var(--color-border)', borderRadius: 4, cursor: 'pointer', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center' }}>
                <X size={13} />
              </button>
            </div>
          )}

          <button onClick={() => { fetchBrandData(selectedBrand); fetchProducts(selectedBrand); }} style={{
            marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', border: '1px solid var(--color-border)', borderRadius: 4,
            background: 'transparent', cursor: 'pointer', fontSize: 12, color: 'var(--color-text-muted)',
          }}>
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {loading ? '불러오는 중...' : '새로고침'}
          </button>
        </div>

        {/* ── Period filter ── */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500 }}>수집 기간</span>
          <DateRangePicker
            range={dateRange}
            activeDays={activeDays}
            onChange={(r, days) => { setDateRange(r); setActiveDays(days); }}
          />
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
            · 필터 적용 언급 {filteredTotal}건
          </span>
        </div>

        {/* ── KPI row ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: '블로그 언급 (기간)', value: loading ? '...' : filteredBlogCount.toLocaleString(), sub: `전체 ${rawBlogTotal.toLocaleString()}건`, icon: MessageSquare, color: '#C41E3A', accent: false },
            { label: '카페 언급 (기간)',   value: loading ? '...' : filteredCafeCount.toLocaleString(), sub: `전체 ${rawCafeTotal.toLocaleString()}건`, icon: MessageSquare, color: '#D4AF37', accent: false },
            { label: '총 언급 (기간)',      value: loading ? '...' : filteredTotal.toLocaleString(), sub: `전체 ${(rawBlogTotal+rawCafeTotal).toLocaleString()}건`, icon: TrendingUp, color: '#16A34A', accent: true },
            { label: '리뷰 수집',           value: loading ? '...' : reviews.length.toString(), sub: '네이버 블로그', icon: Star, color: '#6B7280', accent: false },
          ].map(k => (
            <div key={k.label} style={{
              background: k.accent ? 'var(--color-primary)' : 'var(--color-bg-card)',
              border: `1px solid ${k.accent ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 4, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14,
            }}>
              <div style={{ width: 40, height: 40, borderRadius: 4, background: k.accent ? 'rgba(255,255,255,0.15)' : `${k.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <k.icon size={18} color={k.accent ? '#fff' : k.color} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: k.accent ? 'rgba(255,255,255,0.7)' : 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k.label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-mono)', color: k.accent ? '#fff' : 'var(--color-text)' }}>{k.value}</div>
                <div style={{ fontSize: 10, color: k.accent ? 'rgba(255,255,255,0.5)' : 'var(--color-text-muted)', marginTop: 2 }}>{k.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Instagram Profile Card ── */}
        {((igProfile && !igLoading) || igLoading) && (
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
            <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#E1306C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
              <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>Instagram — @{(selectedBrand as any).ig || selectedBrand.name}</h2>
              {igLoading && <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>로딩 중...</span>}
            </div>
            {igLoading ? (
              <div style={{ padding: '30px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>Instagram 데이터 불러오는 중...</div>
            ) : igProfile ? (
              <div style={{ padding: '20px', display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                {/* Left: profile info */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 220 }}>
                  {igProfile.profilePic ? (
                    <img src={igProfile.profilePic} alt="" style={{ width: 64, height: 64, borderRadius: '50%', border: '2px solid #E1306C', objectFit: 'cover', flexShrink: 0 }}
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  ) : (
                    <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(225,48,108,0.1)', border: '2px solid #E1306C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: '#E1306C', flexShrink: 0 }}>
                      {igProfile.username[0].toUpperCase()}
                    </div>
                  )}
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 2 }}>{igProfile.fullName || igProfile.username}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 4 }}>@{igProfile.username}</div>
                    {igProfile.category && <div style={{ fontSize: 11, color: '#E1306C' }}>{igProfile.category}</div>}
                    <a href={`https://www.instagram.com/${igProfile.username}/`} target="_blank" rel="noreferrer"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'var(--color-text-muted)', textDecoration: 'none', marginTop: 4 }}>
                      <ExternalLink size={10} /> 프로필 보기
                    </a>
                  </div>
                </div>
                {/* Stats */}
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  {[
                    { label: '팔로워', value: igProfile.followers >= 1_000_000 ? `${(igProfile.followers/1_000_000).toFixed(1)}M` : igProfile.followers >= 1_000 ? `${Math.round(igProfile.followers/1_000)}K` : String(igProfile.followers) },
                    { label: '게시물', value: igProfile.posts.toLocaleString() },
                    { label: '팔로잉', value: igProfile.following.toLocaleString() },
                  ].map(s => (
                    <div key={s.label} style={{ background: 'var(--color-surface)', borderRadius: 4, padding: '12px 16px', textAlign: 'center', minWidth: 80 }}>
                      <div style={{ fontSize: 20, fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
                      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
                {/* Bio */}
                {igProfile.biography && (
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 4 }}>소개</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text)', lineHeight: 1.6, whiteSpace: 'pre-line' }}>{igProfile.biography}</div>
                  </div>
                )}
                {/* Recent posts */}
                {igProfile.recentPosts?.length > 0 && (
                  <div style={{ width: '100%' }}>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8 }}>최근 게시물 ({igProfile.recentPosts.length})</div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 4 }}>
                      {igProfile.recentPosts.map((post) => (
                        <a key={post.id} href={post.url} target="_blank" rel="noreferrer"
                          style={{ position: 'relative', aspectRatio: '1/1', display: 'block', borderRadius: 3, overflow: 'hidden', background: 'var(--color-surface)' }}
                          title={`♥${post.likes.toLocaleString()} 💬${post.comments} · ${post.takenAt}`}>
                          <img src={post.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        </a>
                      ))}
                    </div>
                    {igProfile.recentPosts.length > 0 && (
                      <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 8 }}>
                        평균 좋아요: <strong>{Math.round(igProfile.recentPosts.reduce((s,p) => s+p.likes, 0) / igProfile.recentPosts.length).toLocaleString()}</strong> ·
                        평균 댓글: <strong>{Math.round(igProfile.recentPosts.reduce((s,p) => s+p.comments, 0) / igProfile.recentPosts.length).toLocaleString()}</strong> ·
                        인게이지먼트율: <strong>{igProfile.followers > 0 ? ((igProfile.recentPosts.reduce((s,p) => s+p.likes+p.comments, 0) / igProfile.recentPosts.length / igProfile.followers) * 100).toFixed(2) : '0.00'}%</strong>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        )}

        {/* ── Main grid: mentions + product ranking ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20 }}>

          {/* Recent mentions */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={14} color="var(--color-primary)" />
              <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>최근 언급 — {selectedBrand.name}</h2>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
                {filteredMentions.length}건 · 네이버 블로그/카페
              </span>
            </div>
            <div style={{ padding: '8px 0', maxHeight: 420, overflowY: 'auto' }}>
              {loading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>데이터 불러오는 중...</div>
              ) : filteredMentions.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                  {mentionData ? '해당 기간 언급 없음' : '언급 데이터 없음'}
                </div>
              ) : (
                filteredMentions.map((item, i) => (
                  <div key={i}
                    style={{ padding: '12px 20px', borderBottom: '1px solid var(--color-border)', cursor: 'pointer' }}
                    onClick={() => setExpandedItem(expandedItem === i ? null : i)}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.cafename ? '#D4AF37' : '#C41E3A', marginTop: 5, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, color: item.cafename ? '#D4AF37' : '#C41E3A', fontWeight: 600 }}>
                            {item.cafename ? '카페' : '블로그'}
                          </span>
                          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{item.bloggername || item.cafename}</span>
                          <span style={{ fontSize: 11, color: 'var(--color-text-muted)', marginLeft: 'auto', flexShrink: 0 }}>
                            {item.postdate
                              ? `${item.postdate.slice(0,4)}.${item.postdate.slice(4,6)}.${item.postdate.slice(6)}`
                              : item.pubDate?.slice(0, 16) || ''}
                          </span>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)', marginTop: 3 }}>{item.title}</div>
                        {expandedItem === i && (
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 6, lineHeight: 1.6 }}>{item.description}</div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                        {expandedItem === i ? <ChevronUp size={13} color="var(--color-text-muted)" /> : <ChevronDown size={13} color="var(--color-text-muted)" />}
                        <a href={item.link} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()}>
                          <ExternalLink size={13} color="var(--color-text-muted)" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right column: product ranking + keyword chart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Product ranking TOP 10 */}
            <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Trophy size={14} color="#D4AF37" />
                <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>제품 언급 순위 TOP 10</h2>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{selectedBrand.name}</span>
              </div>
              <div style={{ padding: '8px 0' }}>
                {loading ? (
                  <div style={{ padding: '30px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>불러오는 중...</div>
                ) : productRanking.length === 0 ? (
                  <div style={{ padding: '30px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>
                    {filteredMentions.length === 0 ? '언급 데이터 없음' : '제품 언급 없음'}
                  </div>
                ) : (
                  productRanking.map((p, i) => {
                    const medals = ['🥇','🥈','🥉'];
                    const rank = i < 3 ? medals[i] : `${i+1}`;
                    const barColor = i === 0 ? '#C41E3A' : i === 1 ? '#D4AF37' : i === 2 ? '#0ea5e9' : 'var(--color-border)';
                    return (
                      <div key={p.name} style={{ padding: '9px 20px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: i < productRanking.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                        <span style={{ fontSize: i < 3 ? 15 : 12, minWidth: 22, textAlign: 'center', fontWeight: 700, color: 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>{rank}</span>
                        <span style={{ fontSize: 13, fontWeight: 600, flex: 1, color: 'var(--color-text)' }}>{p.name}</span>
                        <div style={{ width: 80, height: 4, background: 'var(--color-surface)', borderRadius: 2, overflow: 'hidden' }}>
                          <div style={{ height: '100%', background: barColor, width: `${(p.count / productRanking[0].count) * 100}%`, borderRadius: 2, transition: 'width 0.4s' }} />
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--color-text)', minWidth: 28, textAlign: 'right' }}>{p.count}</span>
                        <span style={{ fontSize: 10, color: 'var(--color-text-muted)', minWidth: 30, textAlign: 'right' }}>{p.pct}%</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Keyword trend bar chart */}
            <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '16px 20px' }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>키워드 언급량 비교 (네이버)</h2>
              {kwTrends.length > 0 ? (
                <ResponsiveContainer width="100%" height={150}>
                  <BarChart data={kwTrends.slice(0, 5)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}K` : String(v)} />
                    <YAxis type="category" dataKey="keyword" tick={{ fontSize: 11 }} width={60} />
                    <Tooltip formatter={(v: number) => v.toLocaleString()} contentStyle={{ fontSize: 11, borderRadius: 3 }} />
                    <Bar dataKey="total" fill="#C41E3A" radius={[0, 2, 2, 0]} name="총 언급수" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>불러오는 중...</div>
              )}
            </div>
          </div>
        </div>

        {/* ── News + Reviews row ── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20 }}>

          {/* News */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
            <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Newspaper size={13} color="var(--color-primary)" />
              <h2 style={{ fontSize: 13, fontWeight: 600 }}>뉴스 언급 — {selectedBrand.name}</h2>
            </div>
            <div style={{ padding: '8px 0', maxHeight: 260, overflowY: 'auto' }}>
              {newsItems.length === 0 ? (
                <div style={{ padding: '20px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>
                  {loading ? '불러오는 중...' : '뉴스 없음'}
                </div>
              ) : newsItems.map((n, i) => (
                <div key={i} style={{ padding: '10px 16px', borderBottom: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text)', marginBottom: 3 }}>{n.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{n.pubDate?.slice(0, 16)}</span>
                    <a href={n.link} target="_blank" rel="noreferrer" style={{ marginLeft: 'auto' }}>
                      <ExternalLink size={11} color="var(--color-text-muted)" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Reviews */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Star size={14} color="#D4AF37" />
              <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>블로그 리뷰 — {selectedBrand.name}</h2>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>네이버 블로그 최신 리뷰</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)' }}>
              {loading ? (
                <div style={{ gridColumn: '1/-1', padding: '30px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>불러오는 중...</div>
              ) : reviews.slice(0, 6).map((r, i) => (
                <div key={i} style={{
                  padding: '14px 18px',
                  borderRight: i % 3 < 2 ? '1px solid var(--color-border)' : 'none',
                  borderBottom: i < 3 ? '1px solid var(--color-border)' : 'none',
                }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6, lineHeight: 1.4 }}>{r.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.5, marginBottom: 8 }}>{r.description?.slice(0, 80)}...</div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{r.bloggername}</span>
                    <a href={r.link} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'var(--color-primary)', textDecoration: 'none' }}>
                      <ExternalLink size={10} /> 보기
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── 보유 자산 — 플랫폼별 상품 조회 ── */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
          {/* Header */}
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <ShoppingBag size={14} color="var(--color-primary)" />
            <h2 style={{ fontSize: 14, fontWeight: 600 }}>보유 자산 — 플랫폼 상품 현황</h2>

            {/* Source tabs */}
            <div style={{ display: 'flex', gap: 6, marginLeft: 12 }}>
              {([
                { key: 'all',     label: '전체', count: productCounts.musinsa + productCounts.cm29 },
                { key: 'musinsa', label: '무신사', count: productCounts.musinsa },
                { key: '29cm',    label: '29CM',   count: productCounts.cm29 },
              ] as const).map(s => (
                <button key={s.key} onClick={() => {
                  setProductSource(s.key);
                  fetchProducts(selectedBrand, s.key);
                }} style={{
                  padding: '4px 12px', borderRadius: 20, fontSize: 11, fontWeight: 600, cursor: 'pointer',
                  border: `1px solid ${productSource === s.key ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  background: productSource === s.key ? 'var(--color-primary)' : 'var(--color-bg-card)',
                  color: productSource === s.key ? '#fff' : 'var(--color-text-muted)',
                }}>
                  {s.label} {s.count > 0 && <span style={{ opacity: 0.8 }}>({s.count})</span>}
                </button>
              ))}
            </div>

            {/* Sort */}
            <div style={{ display: 'flex', gap: 6, marginLeft: 'auto', alignItems: 'center' }}>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>정렬</span>
              {([
                { key: 'popular',    label: '인기순' },
                { key: 'review',     label: '리뷰순' },
                { key: 'price_asc',  label: '낮은가격' },
                { key: 'price_desc', label: '높은가격' },
              ] as const).map(s => (
                <button key={s.key} onClick={() => setSortBy(s.key)} style={{
                  padding: '3px 10px', borderRadius: 3, fontSize: 11, cursor: 'pointer',
                  border: `1px solid ${sortBy === s.key ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  background: sortBy === s.key ? 'rgba(196,30,58,0.1)' : 'transparent',
                  color: sortBy === s.key ? 'var(--color-primary)' : 'var(--color-text-muted)',
                }}>
                  {s.label}
                </button>
              ))}
              <button onClick={() => fetchProducts(selectedBrand)} style={{
                marginLeft: 6, display: 'flex', alignItems: 'center', gap: 4,
                padding: '4px 10px', border: '1px solid var(--color-border)', borderRadius: 3,
                background: 'transparent', cursor: 'pointer', fontSize: 11, color: 'var(--color-text-muted)',
              }}>
                <RefreshCw size={11} className={productLoading ? 'animate-spin' : ''} />
                새로고침
              </button>
            </div>
          </div>

          {/* Product grid */}
          <div style={{ padding: '16px 20px' }}>
            {productLoading ? (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                {Array(10).fill(0).map((_, i) => (
                  <div key={i} style={{ background: 'var(--color-surface)', borderRadius: 4, height: 200, opacity: 0.5 + (i % 3) * 0.15 }} />
                ))}
              </div>
            ) : productError ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <AlertCircle size={24} color="var(--color-text-muted)" />
                <div style={{ fontSize: 13 }}>상품 조회 실패: {productError}</div>
              </div>
            ) : products.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                {selectedBrand.name} 상품 없음 — 무신사·29CM에 미입점 브랜드일 수 있습니다
              </div>
            ) : (
              <>
                {/* Summary stats */}
                <div style={{ display: 'flex', gap: 20, marginBottom: 16, padding: '10px 16px', background: 'var(--color-surface)', borderRadius: 4 }}>
                  {[
                    { label: '총 상품', value: products.length },
                    { label: '판매중', value: products.filter(p => !p.isSoldOut).length },
                    { label: '품절', value: products.filter(p => p.isSoldOut).length },
                    { label: '최저가', value: `${Math.min(...products.filter(p=>p.price>0).map(p=>p.price)).toLocaleString()}원` },
                    { label: '최고가', value: `${Math.max(...products.map(p=>p.price)).toLocaleString()}원` },
                    { label: '평균가', value: `${Math.round(products.reduce((s,p)=>s+p.price,0)/products.length).toLocaleString()}원` },
                    { label: '평균 리뷰', value: `${Math.round(products.reduce((s,p)=>s+p.reviewCount,0)/products.length)}개` },
                  ].map(s => (
                    <div key={s.label} style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 10, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
                      <div style={{ fontSize: 16, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>{s.value}</div>
                    </div>
                  ))}
                </div>

                {/* Product cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12 }}>
                  {[...products]
                    .sort((a, b) => {
                      if (sortBy === 'review') return b.reviewCount - a.reviewCount;
                      if (sortBy === 'price_asc') return a.price - b.price;
                      if (sortBy === 'price_desc') return b.price - a.price;
                      return b.reviewCount - a.reviewCount; // popular = review count
                    })
                    .map((p, i) => (
                    <a key={`${p.source}-${p.id}-${i}`} href={p.url} target="_blank" rel="noreferrer"
                      style={{ textDecoration: 'none', color: 'inherit', display: 'flex', flexDirection: 'column', gap: 0,
                        border: '1px solid var(--color-border)', borderRadius: 4, overflow: 'hidden',
                        transition: 'border-color 0.15s', cursor: 'pointer',
                        opacity: p.isSoldOut ? 0.5 : 1,
                      }}>
                      {/* Thumbnail */}
                      <div style={{ position: 'relative', aspectRatio: '1', background: 'var(--color-surface)', overflow: 'hidden' }}>
                        {p.thumbnail ? (
                          <img src={p.thumbnail} alt={p.name}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                          />
                        ) : (
                          <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ShoppingBag size={24} color="var(--color-border)" />
                          </div>
                        )}
                        {/* Source badge */}
                        <div style={{
                          position: 'absolute', top: 6, left: 6,
                          padding: '2px 6px', borderRadius: 3, fontSize: 9, fontWeight: 700,
                          background: p.source === 'musinsa' ? '#000' : p.source === '29cm' ? '#1a1a1a' : '#333',
                          color: p.source === 'musinsa' ? '#fff' : '#fff',
                        }}>
                          {p.source === 'musinsa' ? '무신사' : p.source === '29cm' ? '29CM' : 'W컨셉'}
                        </div>
                        {p.isSoldOut && (
                          <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span style={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>품절</span>
                          </div>
                        )}
                        {p.discountRate > 0 && (
                          <div style={{ position: 'absolute', top: 6, right: 6, padding: '2px 6px', borderRadius: 3, fontSize: 9, fontWeight: 700, background: '#C41E3A', color: '#fff' }}>
                            -{p.discountRate}%
                          </div>
                        )}
                      </div>
                      {/* Info */}
                      <div style={{ padding: '8px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <div style={{ fontSize: 11, color: 'var(--color-text-muted)', fontWeight: 600 }}>{p.brand}</div>
                        <div style={{ fontSize: 11, color: 'var(--color-text)', fontWeight: 500, lineHeight: 1.3, WebkitLineClamp: 2, display: '-webkit-box', WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {p.name}
                        </div>
                        <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                          <div style={{ fontSize: 13, fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>
                            {p.price > 0 ? `${p.price.toLocaleString()}원` : '가격 미표시'}
                          </div>
                          {p.originalPrice > p.price && p.originalPrice > 0 && (
                            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', textDecoration: 'line-through', fontFamily: 'var(--font-mono)' }}>
                              {p.originalPrice.toLocaleString()}원
                            </div>
                          )}
                          {p.reviewCount > 0 && (
                            <div style={{ fontSize: 10, color: 'var(--color-text-muted)', marginTop: 2 }}>
                              ★ {p.reviewScore > 0 ? p.reviewScore.toFixed(1) : '-'} ({p.reviewCount})
                            </div>
                          )}
                        </div>
                      </div>
                    </a>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
