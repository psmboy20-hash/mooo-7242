import TopBar from '../components/TopBar';
import KpiCard from '../components/KpiCard';
import { kpiData, monthlyFollowerData, engagementData, trendingHashtags, contentPerformance } from '../lib/mockData';
import { BarChart3, Lightbulb, Users, TrendingUp, Flame } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const COLORS = {
  allincrew: '#C41E3A',
  musinsa: '#6B7280',
  wconcept: '#9CA3AF',
  cm29: '#D1D5DB',
  thebarnet: '#D4AF37',
};

export default function Dashboard() {
  return (
    <div className="animate-fadeUp">
      <TopBar title="대시보드" subtitle="Allincrew SNS 인텔리전스 — 실시간 현황" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 28 }}>

        {/* KPI Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          <KpiCard label="인게이지먼트율" value={`${kpiData.allincrewER}%`} sub="경쟁사 평균 3.3%" trend={1.8} icon={BarChart3} accent />
          <KpiCard label="팔로워 증가율 MoM" value={`+${kpiData.allincrewGrowthMoM}%`} sub="전월 대비" trend={kpiData.allincrewGrowthMoM} icon={TrendingUp} />
          <KpiCard label="AI 아이디어" value={kpiData.aiIdeasGenerated} sub="이번 달 생성" icon={Lightbulb} />
          <KpiCard label="인플루언서 풀" value={kpiData.influencerPool} sub="검증된 협업 후보" icon={Users} />
        </div>

        {/* Charts row */}
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20 }}>
          {/* Follower trend */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>팔로워 추이 — 경쟁사 비교</h2>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>최근 6개월 / Instagram</p>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyFollowerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} tickFormatter={v => v >= 1000000 ? `${(v/1000000).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}K` : v} />
                <Tooltip formatter={(v: number) => v.toLocaleString()} contentStyle={{ fontFamily: 'var(--font-body)', fontSize: 12, borderRadius: 4, border: '1px solid var(--color-border)' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="allincrew" stroke={COLORS.allincrew} strokeWidth={2.5} dot={false} name="Allincrew" />
                <Line type="monotone" dataKey="thebarnet" stroke={COLORS.thebarnet} strokeWidth={1.5} dot={false} name="더바넷" strokeDasharray="4 2" />
                <Line type="monotone" dataKey="wconcept" stroke={COLORS.wconcept} strokeWidth={1.5} dot={false} name="W컨셉" strokeDasharray="4 2" />
                <Line type="monotone" dataKey="cm29" stroke={COLORS.cm29} strokeWidth={1.5} dot={false} name="29CM" strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Trending hashtags */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Flame size={16} color="var(--color-primary)" />
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>급상승 해시태그</h2>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {trendingHashtags.slice(0,6).map((h, i) => (
                <div key={h.tag} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)', width: 16, textAlign: 'right' }}>{i+1}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)' }}>{h.tag}</span>
                      <span style={{ fontSize: 11, color: '#16A34A', fontWeight: 600 }}>+{h.growth}%</span>
                    </div>
                    <div style={{ height: 3, background: 'var(--color-surface)', borderRadius: 2 }}>
                      <div style={{ height: '100%', background: i === 0 ? 'var(--color-primary)' : 'var(--color-border)', borderRadius: 2, width: `${Math.min(100, (h.volume / 1500000) * 100)}%`, transition: 'width 0.4s' }} />
                    </div>
                  </div>
                  <span style={{ fontSize: 10, color: 'var(--color-text-muted)', minWidth: 60, textAlign: 'right' }}>{(h.volume/1000).toFixed(0)}K</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Engagement chart + Recent content */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: 20 }}>
          {/* ER chart */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>인게이지먼트율 비교</h2>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>최근 6개월 평균 (%)</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} unit="%" />
                <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontSize: 12, borderRadius: 4, border: '1px solid var(--color-border)' }} />
                <Bar dataKey="allincrew" fill={COLORS.allincrew} name="Allincrew" radius={[2,2,0,0]} />
                <Bar dataKey="thebarnet" fill={COLORS.thebarnet} name="더바넷" radius={[2,2,0,0]} />
                <Bar dataKey="wconcept" fill={COLORS.wconcept} name="W컨셉" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Recent content */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>최근 주목 콘텐츠</h2>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>경쟁사 포함 성과 상위</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {contentPerformance.slice(0,4).map(c => (
                <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderBottom: '1px solid var(--color-border)' }}>
                  <img src={c.img} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 2 }} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
                      {c.brand} · {c.platform} · {c.type}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-primary)', fontFamily: 'var(--font-mono)' }}>ER {c.er}%</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>❤ {c.likes.toLocaleString()}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
