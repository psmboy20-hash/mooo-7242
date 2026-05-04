import { useState } from 'react';
import TopBar from '../components/TopBar';
import { brands, engagementData } from '../lib/mockData';
import { FileBarChart, Download, Printer, Share2, TrendingUp, Award } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import DateRangePicker, { DateRange, getDateRangeFromDays } from '../components/DateRangePicker';

const radarData = [
  { subject: '팔로워 규모', allincrew: 30, avg: 65 },
  { subject: '인게이지먼트', allincrew: 100, avg: 55 },
  { subject: '성장 속도', allincrew: 100, avg: 42 },
  { subject: '콘텐츠 다양성', allincrew: 68, avg: 72 },
  { subject: '해시태그 최적화', allincrew: 72, avg: 70 },
  { subject: '인플루언서 활용', allincrew: 45, avg: 60 },
];

const monthlyComparison = [
  { month: 'Apr', allincrew: 5.2, industry: 3.1 },
  { month: 'May', allincrew: 4.7, industry: 3.2 },
  { month: 'Jun', allincrew: 5.1, industry: 3.3 },
];

const swotData = {
  strengths: ['업계 최고 수준 ER (5.1%)', '빠른 팔로워 성장률 (+7.3% MoM)', '릴스 포맷 강점 (ER 6.2%)'],
  weaknesses: ['절대적 팔로워 규모 열세', '콘텐츠 발행 빈도 부족', 'Pinterest 활용 미흡'],
  opportunities: ['#2025SS 트렌드 선점 기회', '나노 인플루언서 협업 확대', 'Pinterest 무드보드 틈새 공략'],
  threats: ['무신사 예산 우위', '29CM/W컨셉 콘텐츠 고도화', '알고리즘 변화 리스크'],
};

export default function Reports() {
  const [dateRange, setDateRange] = useState<DateRange>(() => getDateRangeFromDays(0));
  const [activeDays, setActiveDays] = useState<number | null>(0);

  const reportPeriodLabel = activeDays === 0
    ? '전체 기간'
    : `${dateRange.start.replace(/-/g,'.')} – ${dateRange.end.replace(/-/g,'.')}`;

  return (
    <div className="animate-fadeUp">
      <TopBar title="벤치마킹 리포트" subtitle="경쟁사 대비 Allincrew SNS 성과 분석" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* Report header */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 28px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <FileBarChart size={24} color="var(--color-primary)" />
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600 }}>SNS 벤치마킹 리포트</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>분석 대상: 더바넷, 파사드패턴 | 기간: {reportPeriodLabel}</span>
              <DateRangePicker
                range={dateRange}
                activeDays={activeDays}
                onChange={(r, days) => { setDateRange(r); setActiveDays(days); }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: '1px solid var(--color-border)', borderRadius: 3, background: 'transparent', cursor: 'pointer', fontSize: 12 }}>
              <Printer size={13} /> 인쇄
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: '1px solid var(--color-border)', borderRadius: 3, background: 'transparent', cursor: 'pointer', fontSize: 12 }}>
              <Share2 size={13} /> 공유
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', border: 'none', borderRadius: 3, background: 'var(--color-primary)', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
              <Download size={13} /> PDF 다운로드
            </button>
          </div>
        </div>

        {/* Key findings */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          <div style={{ background: 'var(--color-primary)', borderRadius: 4, padding: '18px 20px' }}>
            <Award size={20} color="rgba(255,255,255,0.8)" style={{ marginBottom: 8 }} />
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: '#fff' }}>ER 업계 1위</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>5.1% — 경쟁사 평균 3.3% 대비 +55% 우위</div>
          </div>
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '18px 20px' }}>
            <TrendingUp size={20} color="#16A34A" style={{ marginBottom: 8 }} />
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600 }}>성장률 최고</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>+7.3% MoM — 더바넷(+5.2%) 대비 2.1%p 앞서</div>
          </div>
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '18px 20px' }}>
            <div style={{ fontSize: 20, marginBottom: 8 }}>⚠️</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600 }}>팔로워 규모 격차</div>
            <div style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 4 }}>무신사 대비 3% 수준 — 콘텐츠 볼륨 확대 필요</div>
          </div>
        </div>

        {/* Charts */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>역량 레이더 — vs 업계 평균</h2>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>6개 핵심 지표 점수 (100점 만점)</p>
            <ResponsiveContainer width="100%" height={240}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
                <Radar name="Allincrew" dataKey="allincrew" stroke="#C41E3A" fill="#C41E3A" fillOpacity={0.3} />
                <Radar name="업계평균" dataKey="avg" stroke="#9CA3AF" fill="#9CA3AF" fillOpacity={0.15} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>ER 트렌드 — Allincrew vs 업계평균</h2>
            <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginBottom: 8 }}>최근 3개월</p>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthlyComparison}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip formatter={(v: number) => `${v}%`} contentStyle={{ fontSize: 12, borderRadius: 4 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="allincrew" fill="#C41E3A" name="Allincrew" radius={[2,2,0,0]} />
                <Bar dataKey="industry" fill="#D1D5DB" name="업계 평균" radius={[2,2,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SWOT */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, overflow: 'hidden' }}>
          <div style={{ padding: '14px 24px', borderBottom: '1px solid var(--color-border)' }}>
            <h2 style={{ fontSize: 14, fontWeight: 600 }}>SWOT 분석 — SNS 관점</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
            {[
              { key: 'strengths', label: '강점 (Strengths)', color: '#16A34A', bg: '#f0fdf4' },
              { key: 'weaknesses', label: '약점 (Weaknesses)', color: '#DC2626', bg: '#fef2f2' },
              { key: 'opportunities', label: '기회 (Opportunities)', color: '#2563EB', bg: '#eff6ff' },
              { key: 'threats', label: '위협 (Threats)', color: '#D97706', bg: '#fffbeb' },
            ].map((s, i) => (
              <div key={s.key} style={{ padding: '18px 24px', borderRight: i % 2 === 0 ? '1px solid var(--color-border)' : 'none', borderBottom: i < 2 ? '1px solid var(--color-border)' : 'none', background: s.bg }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: s.color, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {swotData[s.key as keyof typeof swotData].map((item, j) => (
                    <li key={j} style={{ fontSize: 13, color: 'var(--color-text)', display: 'flex', gap: 8 }}>
                      <span style={{ color: s.color, flexShrink: 0 }}>•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 28px' }}>
          <h2 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14 }}>AI 전략 제언</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {[
              { priority: '즉시', title: '#2025SS 해시태그 선점', desc: '현재 +55.7% 급등 중. 신상 콘텐츠에 즉시 적용하여 알고리즘 노출 극대화.' },
              { priority: '단기 (1개월)', title: '릴스 발행 주 3회 이상', desc: '현재 릴스 ER 6.2% — 알고리즘 가중치 유지를 위해 최소 주 3회 필요.' },
              { priority: '중기 (3개월)', title: '나노 인플루언서 5명 협업', desc: 'ER 9–11%, 단가 14–18만원대. ROI 최적. 패션 카테고리 집중 발굴.' },
              { priority: '장기 (6개월)', title: 'Pinterest 무드보드 시리즈', desc: 'W컨셉 벤치마킹. 텍스처 클로즈업 + 시즌 무드보드 → 저장율 2.4배 기대.' },
            ].map(r => (
              <div key={r.title} style={{ padding: '14px 16px', border: '1px solid var(--color-border)', borderRadius: 3, borderLeft: '3px solid var(--color-primary)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--color-primary)', background: 'rgba(196,30,58,0.1)', padding: '2px 8px', borderRadius: 3, textTransform: 'uppercase' }}>{r.priority}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{r.title}</span>
                </div>
                <p style={{ fontSize: 12, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{r.desc}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
