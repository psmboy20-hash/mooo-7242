import { useState } from 'react';
import TopBar from '../components/TopBar';
import KpiCard from '../components/KpiCard';
import { kpiData, monthlyFollowerData, engagementData, trendingHashtags, contentPerformance } from '../lib/mockData';
import { BarChart3, Lightbulb, Users, TrendingUp, Flame } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import DateRangePicker, { DateRange, getDateRangeFromDays, filterByDateRange } from '../components/DateRangePicker';

const COLORS = {
  allincrew: '#C41E3A',
  musinsa: '#6B7280',
  wconcept: '#9CA3AF',
  cm29: '#D1D5DB',
  thebarnet: '#D4AF37',
};

// monthlyFollowerData에 date 추가 (2026년 기준으로 매핑)
const MONTH_MAP: Record<string, string> = {
  Jan:'2026-01-01', Feb:'2026-02-01', Mar:'2026-03-01',
  Apr:'2026-04-01', May:'2026-05-01', Jun:'2026-06-01',
};

export default function Dashboard() {
  const [dateRange, setDateRange] = useState<DateRange>(() => getDateRangeFromDays(0));
  const [activeDays, setActiveDays] = useState<number | null>(0);

  const filteredFollower = monthlyFollowerData.filter(d => {
    const dt = MONTH_MAP[d.month] || '';
    return !dt || (dt >= dateRange.start && dt <= dateRange.end);
  });

  const filteredEngagement = engagementData.filter(d => {
    const dt = MONTH_MAP[d.month] || '';
    return !dt || (dt >= dateRange.start && dt <= dateRange.end);
  });

  const filteredContent = filterByDateRange(contentPerformance, dateRange);

  return (
    <div className="animate-fadeUp">
      <TopBar title="대시보드" subtitle="Allincrew SNS 인텔리전스 — 실시간 현황" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 28 }}>

        {/* Period filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500 }}>기간</span>
          <DateRangePicker
            range={dateRange}
            activeDays={activeDays}
            onChange={(r, days) => { setDateRange(r); setActiveDays(days); }}
          />
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>
            · 콘텐츠 {filteredContent.length}건
          </span>
        </div>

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
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                {filteredFollower.length > 0 ? `${filteredFollower[0].month} – ${filteredFollower[filteredFollower.length-1].month}` : '데이터 없음'} / Instagram
              </p>
            </div>
            {filteredFollower.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={filteredFollower}>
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
            ) : (
              <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>선택 기간 내 데이터 없음</div>
            )}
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
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                {filteredEngagement.length > 0 ? `${filteredEngagement[0].month} – ${filteredEngagement[filteredEngagement.length-1].month}` : '데이터 없음'} / 평균 (%)
              </p>
            </div>
            {filteredEngagement.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={filteredEngagement}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--color-text-muted)' }} unit="%" />
                  <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontSize: 12, borderRadius: 4, border: '1px solid var(--color-border)' }} />
                  <Bar dataKey="allincrew" fill={COLORS.allincrew} name="Allincrew" radius={[2,2,0,0]} />
                  <Bar dataKey="thebarnet" fill={COLORS.thebarnet} name="더바넷" radius={[2,2,0,0]} />
                  <Bar dataKey="wconcept" fill={COLORS.wconcept} name="W컨셉" radius={[2,2,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>선택 기간 내 데이터 없음</div>
            )}
          </div>

          {/* Recent content */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <div style={{ marginBottom: 16 }}>
              <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)' }}>최근 주목 콘텐츠</h2>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>경쟁사 포함 성과 상위 · {filteredContent.length}건</p>
            </div>
            {filteredContent.length === 0 ? (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>선택 기간 내 콘텐츠 없음</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {filteredContent.slice(0,4).map(c => (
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
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
