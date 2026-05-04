import { useState, useEffect } from 'react';
import TopBar from '../components/TopBar';
import { TrendingUp, TrendingDown, MessageSquare, Star, ShoppingBag, Newspaper, RefreshCw, ExternalLink, ChevronDown, ChevronUp, Package } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

const BRANDS = [
  { id: 'allincrew', name: 'Allincrew', ig: 'allincrew_kr', own: true, color: '#C41E3A' },
  { id: '29cm',      name: '29CM',      ig: '29cm_style',  own: false, color: '#6B7280' },
  { id: 'wconcept',  name: 'W컨셉',     ig: 'wconcept_kr', own: false, color: '#9CA3AF' },
  { id: 'musinsa',   name: '무신사',    ig: 'musinsa.store',own: false, color: '#D1D5DB' },
];

interface MentionData {
  totalMentions: number;
  blog: { total: number; items: any[] };
  cafe: { total: number; items: any[] };
  recentItems: any[];
}

// Inventory mock data (자사몰 재고흐름)
const inventoryData = [
  { week: '4/28', stock: 120, sold: 32, remaining: 88 },
  { week: '5/5',  stock: 88,  sold: 41, remaining: 47 },
  { week: '5/12', stock: 180, sold: 55, remaining: 125 },
  { week: '5/19', stock: 125, sold: 48, remaining: 77 },
  { week: '5/26', stock: 200, sold: 67, remaining: 133 },
  { week: '6/2',  stock: 133, sold: 29, remaining: 104 },
];

export default function BrandIntel() {
  const [selectedBrand, setSelectedBrand] = useState(BRANDS[0]);
  const [mentionData, setMentionData] = useState<MentionData | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [newsItems, setNewsItems] = useState<any[]>([]);
  const [kwTrends, setKwTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [expandedItem, setExpandedItem] = useState<number | null>(null);

  // Inventory state
  const [inventoryInput, setInventoryInput] = useState({ item: '', stock: '', note: '' });
  const [inventoryLog, setInventoryLog] = useState([
    { item: '린넨 오버셔츠 (아이보리 M)', stock: 45, sold: 12, date: '2025-05-31', note: '주간 모니터링' },
    { item: '슬림 슬랙스 (블랙 S)', stock: 30, sold: 18, date: '2025-05-29', note: '재입고 예정' },
    { item: '크롭 자켓 (베이지 L)', stock: 62, sold: 8, date: '2025-05-28', note: '' },
  ]);

  const fetchBrandData = async (brand: typeof BRANDS[0]) => {
    setLoading(true);
    setMentionData(null);
    setReviews([]);
    setNewsItems([]);
    try {
      const [mentionRes, reviewRes, newsRes] = await Promise.all([
        fetch(`/api/naver/mentions/${encodeURIComponent(brand.name)}`).then(r => r.json()),
        fetch(`/api/naver/reviews/${encodeURIComponent(brand.name)}?display=10`).then(r => r.json()),
        fetch(`/api/naver/news/${encodeURIComponent(brand.name)}`).then(r => r.json()),
      ]);
      if (mentionRes.ok) setMentionData(mentionRes.data);
      if (reviewRes.ok) setReviews(reviewRes.data?.items || []);
      if (newsRes.ok) setNewsItems(newsRes.data?.items || []);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  const fetchKeywordTrends = async () => {
    try {
      const res = await fetch('/api/naver/trends?keywords=패션코디,무신사,29CM,W컨셉,알인크루').then(r => r.json());
      if (res.ok) setKwTrends(res.data);
    } catch (e) {}
  };

  useEffect(() => {
    fetchBrandData(selectedBrand);
    fetchKeywordTrends();
  }, []);

  const handleBrandChange = (brand: typeof BRANDS[0]) => {
    setSelectedBrand(brand);
    fetchBrandData(brand);
  };

  const addInventory = () => {
    if (!inventoryInput.item || !inventoryInput.stock) return;
    setInventoryLog(prev => [{
      item: inventoryInput.item,
      stock: parseInt(inventoryInput.stock),
      sold: 0,
      date: new Date().toISOString().slice(0, 10),
      note: inventoryInput.note,
    }, ...prev]);
    setInventoryInput({ item: '', stock: '', note: '' });
  };

  return (
    <div className="animate-fadeUp">
      <TopBar title="브랜드 인텔리전스" subtitle="언급량 · 예상 판매 · 리뷰 — 실시간 데이터" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Brand selector */}
        <div style={{ display: 'flex', gap: 10 }}>
          {BRANDS.map(b => (
            <button key={b.id} onClick={() => handleBrandChange(b)} style={{
              padding: '8px 20px', borderRadius: 4,
              border: `1px solid ${selectedBrand.id === b.id ? b.color : 'var(--color-border)'}`,
              background: selectedBrand.id === b.id ? b.color : 'var(--color-bg-card)',
              color: selectedBrand.id === b.id ? '#fff' : 'var(--color-text-muted)',
              cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.15s',
            }}>
              {b.own ? '★ ' : ''}{b.name}
            </button>
          ))}
          <button onClick={() => fetchBrandData(selectedBrand)} style={{
            marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6,
            padding: '8px 14px', border: '1px solid var(--color-border)', borderRadius: 4,
            background: 'transparent', cursor: 'pointer', fontSize: 12, color: 'var(--color-text-muted)'
          }}>
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {loading ? '불러오는 중...' : '새로고침'}
          </button>
        </div>

        {/* KPI row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: '네이버 블로그 언급', value: loading ? '...' : (mentionData?.blog.total || 0).toLocaleString(), icon: MessageSquare, color: '#C41E3A' },
            { label: '카페 언급',           value: loading ? '...' : (mentionData?.cafe.total || 0).toLocaleString(), icon: MessageSquare, color: '#D4AF37' },
            { label: '총 언급수',            value: loading ? '...' : (mentionData?.totalMentions || 0).toLocaleString(), icon: TrendingUp, color: '#16A34A', accent: true },
            { label: '리뷰 수집',             value: loading ? '...' : reviews.length.toString(), icon: Star, color: '#6B7280' },
          ].map(k => (
            <div key={k.label} style={{
              background: k.accent ? 'var(--color-primary)' : 'var(--color-bg-card)',
              border: `1px solid ${k.accent ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 4, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14
            }}>
              <div style={{ width: 40, height: 40, borderRadius: 4, background: k.accent ? 'rgba(255,255,255,0.15)' : `${k.color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <k.icon size={18} color={k.accent ? '#fff' : k.color} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: k.accent ? 'rgba(255,255,255,0.7)' : 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k.label}</div>
                <div style={{ fontSize: 24, fontWeight: 800, fontFamily: 'var(--font-mono)', color: k.accent ? '#fff' : 'var(--color-text)' }}>{k.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Main content grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20 }}>

          {/* Recent mentions */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={14} color="var(--color-primary)" />
              <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>최근 언급 — {selectedBrand.name}</h2>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>네이버 블로그/카페 실시간</span>
            </div>
            <div style={{ padding: '8px 0', maxHeight: 380, overflowY: 'auto' }}>
              {loading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>데이터 불러오는 중...</div>
              ) : mentionData?.recentItems?.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>언급 데이터 없음</div>
              ) : (
                mentionData?.recentItems?.map((item, i) => (
                  <div key={i} style={{ padding: '12px 20px', borderBottom: '1px solid var(--color-border)', cursor: 'pointer' }}
                    onClick={() => setExpandedItem(expandedItem === i ? null : i)}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.cafename ? '#D4AF37' : '#C41E3A', marginTop: 5, flexShrink: 0 }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 12, color: item.cafename ? '#D4AF37' : '#C41E3A', fontWeight: 600 }}>
                            {item.cafename ? '카페' : '블로그'}
                          </span>
                          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{item.bloggername || item.cafename}</span>
                          <span style={{ fontSize: 11, color: 'var(--color-text-muted)', marginLeft: 'auto' }}>
                            {item.postdate ? `${item.postdate.slice(0,4)}.${item.postdate.slice(4,6)}.${item.postdate.slice(6)}` : item.pubDate?.slice(0,16) || ''}
                          </span>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)', marginTop: 3 }}>{item.title}</div>
                        {expandedItem === i && (
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 6, lineHeight: 1.6 }}>{item.description}</div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 4 }}>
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

          {/* Right column: keyword trends + news */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Keyword trends */}
            <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '16px 20px' }}>
              <h2 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>키워드 언급량 비교 (네이버)</h2>
              {kwTrends.length > 0 ? (
                <ResponsiveContainer width="100%" height={160}>
                  <BarChart data={kwTrends.slice(0, 5)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                    <YAxis type="category" dataKey="keyword" tick={{ fontSize: 11 }} width={60} />
                    <Tooltip formatter={(v: number) => v.toLocaleString()} contentStyle={{ fontSize: 11, borderRadius: 3 }} />
                    <Bar dataKey="total" fill="#C41E3A" radius={[0, 2, 2, 0]} name="총 언급수" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 12 }}>불러오는 중...</div>
              )}
            </div>

            {/* News */}
            <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, flex: 1 }}>
              <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Newspaper size={13} color="var(--color-primary)" />
                <h2 style={{ fontSize: 13, fontWeight: 600 }}>뉴스 언급</h2>
              </div>
              <div style={{ padding: '8px 0', maxHeight: 220, overflowY: 'auto' }}>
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
          </div>
        </div>

        {/* Reviews row */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Star size={14} color="#D4AF37" />
            <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>블로그 리뷰 — {selectedBrand.name}</h2>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>네이버 블로그 최신 리뷰</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 0 }}>
            {loading ? (
              <div style={{ gridColumn: '1/-1', padding: '30px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>불러오는 중...</div>
            ) : reviews.slice(0, 6).map((r, i) => (
              <div key={i} style={{ padding: '14px 18px', borderRight: i % 3 < 2 ? '1px solid var(--color-border)' : 'none', borderBottom: i < 3 ? '1px solid var(--color-border)' : 'none' }}>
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

        {/* Inventory tracking */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <Package size={14} color="var(--color-primary)" />
            <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>재고 흐름 — 예상 판매 추적</h2>
            <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>자사몰 직접 입력</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: 0 }}>
            {/* Input form */}
            <div style={{ padding: '16px 20px', borderRight: '1px solid var(--color-border)' }}>
              <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 12 }}>재고 입력</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input value={inventoryInput.item} onChange={e => setInventoryInput(p => ({...p, item: e.target.value}))}
                  placeholder="상품명 (예: 린넨 오버셔츠 M)"
                  style={{ padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 3, fontSize: 12, outline: 'none', background: 'var(--color-surface)' }} />
                <input value={inventoryInput.stock} onChange={e => setInventoryInput(p => ({...p, stock: e.target.value}))}
                  type="number" placeholder="현재 재고 수량"
                  style={{ padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 3, fontSize: 12, outline: 'none', background: 'var(--color-surface)' }} />
                <input value={inventoryInput.note} onChange={e => setInventoryInput(p => ({...p, note: e.target.value}))}
                  placeholder="메모 (선택)"
                  style={{ padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 3, fontSize: 12, outline: 'none', background: 'var(--color-surface)' }} />
                <button onClick={addInventory} style={{ padding: '9px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 3, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                  + 재고 추가
                </button>
              </div>

              {/* Chart */}
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 8 }}>주간 판매 추이</div>
                <ResponsiveContainer width="100%" height={100}>
                  <LineChart data={inventoryData}>
                    <XAxis dataKey="week" tick={{ fontSize: 9 }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ fontSize: 10, borderRadius: 3 }} />
                    <Line type="monotone" dataKey="sold" stroke="#C41E3A" strokeWidth={2} dot={false} name="판매량" />
                    <Line type="monotone" dataKey="remaining" stroke="#D4AF37" strokeWidth={1.5} dot={false} name="잔여" strokeDasharray="3 2" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Log table */}
            <div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'var(--color-surface)' }}>
                    {['상품명', '재고', '판매(추정)', '판매율', '날짜', '메모'].map(h => (
                      <th key={h} style={{ padding: '8px 14px', textAlign: 'left', fontSize: 10, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--color-border)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {inventoryLog.map((row, i) => {
                    const sellRate = row.stock > 0 ? Math.round((row.sold / row.stock) * 100) : 0;
                    return (
                      <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                        <td style={{ padding: '10px 14px', fontSize: 12, fontWeight: 500 }}>{row.item}</td>
                        <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{row.stock}</td>
                        <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--font-mono)', color: '#C41E3A' }}>{row.sold}</td>
                        <td style={{ padding: '10px 14px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <div style={{ height: 4, width: 60, background: 'var(--color-surface)', borderRadius: 2 }}>
                              <div style={{ height: '100%', background: sellRate > 50 ? '#C41E3A' : '#D4AF37', borderRadius: 2, width: `${sellRate}%` }} />
                            </div>
                            <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)' }}>{sellRate}%</span>
                          </div>
                        </td>
                        <td style={{ padding: '10px 14px', fontSize: 11, color: 'var(--color-text-muted)' }}>{row.date}</td>
                        <td style={{ padding: '10px 14px', fontSize: 11, color: 'var(--color-text-muted)' }}>{row.note}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
