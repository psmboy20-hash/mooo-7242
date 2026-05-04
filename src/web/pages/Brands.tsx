import TopBar from '../components/TopBar';
import { brands, monthlyFollowerData, engagementData } from '../lib/mockData';
import { TrendingUp, TrendingDown, Instagram, ExternalLink } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';

const COLORS = ['#C41E3A','#D4AF37','#6B7280','#9CA3AF','#D1D5DB'];

const platformIcon = (p: string) => {
  if (p === 'Instagram') return '📸';
  if (p === 'YouTube') return '▶️';
  if (p === 'Pinterest') return '📌';
  return '🔗';
};

const radarData = [
  { subject: '팔로워',    allincrew: 30, musinsa: 100, wconcept: 21, cm29: 22 },
  { subject: 'ER',        allincrew: 100, musinsa: 41,  wconcept: 55, cm29: 63 },
  { subject: '성장률',    allincrew: 100, musinsa: 52, wconcept: 19, cm29: 29 },
  { subject: '콘텐츠량',  allincrew: 50,  musinsa: 100,  wconcept: 35, cm29: 32 },
  { subject: '해시태그',  allincrew: 72,  musinsa: 88,  wconcept: 60, cm29: 75 },
];

export default function Brands() {
  return (
    <div className="animate-fadeUp">
      <TopBar title="브랜드 모니터링" subtitle="경쟁사 SNS 계정 실시간 추적" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Brand cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14 }}>
          {brands.map((b, i) => (
            <div key={b.id} style={{
              background: b.isOwn ? 'var(--color-primary)' : 'var(--color-bg-card)',
              border: `1px solid ${b.isOwn ? 'var(--color-primary)' : 'var(--color-border)'}`,
              borderRadius: 4, padding: '18px 16px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: '50%', background: b.isOwn ? 'rgba(255,255,255,0.2)' : 'var(--color-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: b.isOwn ? '#fff' : COLORS[i], border: `2px solid ${b.isOwn ? 'rgba(255,255,255,0.3)' : 'var(--color-border)'}` }}>
                  {b.name[0]}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: b.isOwn ? '#fff' : 'var(--color-text)' }}>{b.name}</div>
                  <div style={{ fontSize: 10, color: b.isOwn ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)' }}>{platformIcon(b.platform)} {b.handle}</div>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 10, color: b.isOwn ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)', marginBottom: 2 }}>팔로워</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: b.isOwn ? '#fff' : 'var(--color-text)', fontFamily: 'var(--font-mono)' }}>
                    {b.followers >= 1000000 ? `${(b.followers/1000000).toFixed(1)}M` : `${(b.followers/1000).toFixed(0)}K`}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: b.isOwn ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)', marginBottom: 2 }}>ER</div>
                  <div style={{ fontSize: 15, fontWeight: 700, color: b.isOwn ? '#fff' : 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>{b.er}%</div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: b.isOwn ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)', marginBottom: 2 }}>MoM 성장</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: b.growth > 0 ? '#16A34A' : '#DC2626', display: 'flex', alignItems: 'center', gap: 3 }}>
                    {b.growth > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    +{b.growth}%
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: 10, color: b.isOwn ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)', marginBottom: 2 }}>게시물</div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: b.isOwn ? '#fff' : 'var(--color-text)' }}>{b.posts.toLocaleString()}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20 }}>
          {/* Follower line */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>팔로워 증가 추이</h2>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 16 }}>최근 6개월 (Allincrew 제외 — 우축)</p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyFollowerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000000).toFixed(1)}M`} />
                <Tooltip formatter={(v: number) => v.toLocaleString()} contentStyle={{ fontSize: 12, borderRadius: 4 }} />
                <Line yAxisId="left" type="monotone" dataKey="allincrew" stroke="#C41E3A" strokeWidth={3} dot={false} name="Allincrew" />
                <Line yAxisId="left" type="monotone" dataKey="thebarnet" stroke="#D4AF37" strokeWidth={1.5} dot={false} name="더바넷" strokeDasharray="4 2" />
                <Line yAxisId="left" type="monotone" dataKey="wconcept" stroke="#9CA3AF" strokeWidth={1.5} dot={false} name="W컨셉" strokeDasharray="4 2" />
                <Line yAxisId="left" type="monotone" dataKey="cm29" stroke="#D1D5DB" strokeWidth={1.5} dot={false} name="29CM" strokeDasharray="4 2" />
                <Line yAxisId="right" type="monotone" dataKey="musinsa" stroke="#6B7280" strokeWidth={1.5} dot={false} name="무신사" strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Radar */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>브랜드 역량 레이더</h2>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>Allincrew vs 주요 경쟁사 (점수화)</p>
            <ResponsiveContainer width="100%" height={230}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <Radar name="Allincrew" dataKey="allincrew" stroke="#C41E3A" fill="#C41E3A" fillOpacity={0.25} />
                <Radar name="무신사" dataKey="musinsa" stroke="#6B7280" fill="#6B7280" fillOpacity={0.1} />
                <Radar name="29CM" dataKey="cm29" stroke="#D1D5DB" fill="#D1D5DB" fillOpacity={0.1} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Brand detail table */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border)' }}>
            <h2 style={{ fontSize: 14, fontWeight: 600 }}>브랜드 상세 현황</h2>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: 'var(--color-surface)' }}>
                {['브랜드','플랫폼','팔로워','팔로잉','게시물','ER','MoM 성장',''].map(h => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', borderBottom: '1px solid var(--color-border)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {brands.map((b, i) => (
                <tr key={b.id} style={{ borderBottom: '1px solid var(--color-border)', background: b.isOwn ? 'rgba(139,26,26,0.03)' : 'transparent' }}>
                  <td style={{ padding: '12px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: COLORS[i], display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 11, fontWeight: 700 }}>{b.name[0]}</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600 }}>{b.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{b.handle}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13 }}>{platformIcon(b.platform)} {b.platform}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{b.followers.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{b.following.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, fontFamily: 'var(--font-mono)' }}>{b.posts.toLocaleString()}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: b.er >= 5 ? 'var(--color-primary)' : b.er >= 3 ? '#D4AF37' : 'var(--color-text-muted)', fontFamily: 'var(--font-mono)' }}>{b.er}%</span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#16A34A', display: 'flex', alignItems: 'center', gap: 3 }}>
                      <TrendingUp size={12} />+{b.growth}%
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <button style={{ padding: '5px 12px', border: '1px solid var(--color-border)', borderRadius: 4, background: 'transparent', cursor: 'pointer', fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <ExternalLink size={11} />상세
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
