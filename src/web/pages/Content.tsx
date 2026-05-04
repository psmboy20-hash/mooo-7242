import { useState } from 'react';
import TopBar from '../components/TopBar';
import { contentPerformance } from '../lib/mockData';
import { Heart, MessageCircle, Share2, Eye, Filter } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import DateRangePicker, { DateRange, getDateRangeFromDays, filterByDateRange } from '../components/DateRangePicker';

const platformColors: Record<string, string> = { Instagram: '#C41E3A', Pinterest: '#D4AF37', YouTube: '#6B7280' };
const PIE_COLORS = ['#C41E3A','#D4AF37','#6B7280','#9CA3AF','#D1D5DB'];

const erByType = [
  { type: '릴스', er: 6.8 },
  { type: '피드', er: 4.2 },
  { type: '카드뉴스', er: 3.9 },
  { type: '스토리', er: 2.1 },
  { type: '쇼츠', er: 7.4 },
  { type: '핀', er: 3.2 },
];

export default function Content() {
  const [filter, setFilter] = useState('전체');
  const [dateRange, setDateRange] = useState<DateRange>(() => getDateRangeFromDays(0));
  const [activeDays, setActiveDays] = useState<number | null>(0);

  const platforms = ['전체','Instagram','Pinterest','YouTube'];

  const dateFiltered = filterByDateRange(contentPerformance, dateRange);
  const filtered = filter === '전체' ? dateFiltered : dateFiltered.filter(c => c.platform === filter);

  // 기간별 통계
  const totalLikes = filtered.reduce((s, c) => s + c.likes, 0);
  const totalComments = filtered.reduce((s, c) => s + c.comments, 0);
  const totalShares = filtered.reduce((s, c) => s + c.shares, 0);
  const totalViews = filtered.reduce((s, c) => s + c.views, 0);

  // 기간 내 유형 분포
  const typeCount: Record<string, number> = {};
  filtered.forEach(c => { typeCount[c.type] = (typeCount[c.type] || 0) + 1; });
  const typeDistData = Object.entries(typeCount).map(([name, value]) => ({ name, value }));

  return (
    <div className="animate-fadeUp">
      <TopBar title="콘텐츠 성과 분석" subtitle="Instagram · Pinterest · YouTube 성과 통합 분석" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Period filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500 }}>기간</span>
          <DateRangePicker
            range={dateRange}
            activeDays={activeDays}
            onChange={(r, days) => { setDateRange(r); setActiveDays(days); }}
          />
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>· {filtered.length}건</span>
        </div>

        {/* Summary KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: '총 좋아요', value: totalLikes >= 1000 ? `${(totalLikes/1000).toFixed(1)}K` : totalLikes.toLocaleString(), icon: Heart, color: '#C41E3A' },
            { label: '총 댓글', value: totalComments.toLocaleString(), icon: MessageCircle, color: '#D4AF37' },
            { label: '총 공유', value: totalShares >= 1000 ? `${(totalShares/1000).toFixed(1)}K` : totalShares.toLocaleString(), icon: Share2, color: '#6B7280' },
            { label: '총 조회수', value: totalViews >= 1000000 ? `${(totalViews/1000000).toFixed(1)}M` : totalViews >= 1000 ? `${(totalViews/1000).toFixed(0)}K` : totalViews.toLocaleString(), icon: Eye, color: '#9CA3AF' },
          ].map(k => (
            <div key={k.label} style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 40, height: 40, borderRadius: 4, background: `${k.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <k.icon size={18} color={k.color} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>{k.value}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20 }}>
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>콘텐츠 유형별 평균 ER</h2>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 16 }}>포맷 성과 비교</p>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={erByType} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} unit="%" />
                <YAxis type="category" dataKey="type" tick={{ fontSize: 12 }} width={55} />
                <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontSize: 12, borderRadius: 4 }} />
                <Bar dataKey="er" fill="#C41E3A" radius={[0,2,2,0]} name="평균 ER" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>콘텐츠 유형 분포</h2>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>기간 내 게시물 기준 · {filtered.length}건</p>
            {typeDistData.length > 0 ? (
              <ResponsiveContainer width="100%" height={210}>
                <PieChart>
                  <Pie data={typeDistData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} dataKey="value" paddingAngle={2}>
                    {typeDistData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => `${v}건`} contentStyle={{ fontSize: 12, borderRadius: 4 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 210, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>선택 기간 내 데이터 없음</div>
            )}
          </div>
        </div>

        {/* Content table */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>콘텐츠 목록 <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--color-text-muted)' }}>({filtered.length}건)</span></h2>
            <Filter size={14} color="var(--color-text-muted)" />
            <div style={{ display: 'flex', gap: 6 }}>
              {platforms.map(p => (
                <button key={p} onClick={() => setFilter(p)} style={{
                  padding: '5px 12px', borderRadius: 4, border: '1px solid var(--color-border)',
                  background: filter === p ? 'var(--color-primary)' : 'transparent',
                  color: filter === p ? '#fff' : 'var(--color-text-muted)',
                  fontSize: 12, cursor: 'pointer', fontWeight: filter === p ? 600 : 400
                }}>{p}</button>
              ))}
            </div>
          </div>
          {filtered.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>선택 기간 내 콘텐츠 없음</div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--color-surface)' }}>
                  {['','제목','브랜드','플랫폼','유형','좋아요','댓글','공유','조회수','ER','날짜'].map(h => (
                    <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', borderBottom: '1px solid var(--color-border)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                    <td style={{ padding: '10px 14px' }}>
                      <img src={c.img} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 2 }} />
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 13, maxWidth: 200 }}>{c.title}</td>
                    <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--color-text-muted)' }}>{c.brand}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: platformColors[c.platform] || '#666', background: `${platformColors[c.platform] || '#666'}18`, padding: '2px 8px', borderRadius: 3 }}>{c.platform}</span>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--color-text-muted)' }}>{c.type}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{c.likes.toLocaleString()}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{c.comments.toLocaleString()}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{c.shares.toLocaleString()}</td>
                    <td style={{ padding: '10px 14px', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{c.views > 0 ? c.views.toLocaleString() : '—'}</td>
                    <td style={{ padding: '10px 14px' }}>
                      <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', fontSize: 13, color: c.er >= 5 ? 'var(--color-primary)' : c.er >= 3 ? '#D4AF37' : 'var(--color-text-muted)' }}>{c.er}%</span>
                    </td>
                    <td style={{ padding: '10px 14px', fontSize: 12, color: 'var(--color-text-muted)' }}>{c.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
