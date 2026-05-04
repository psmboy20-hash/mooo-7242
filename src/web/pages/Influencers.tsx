import { useState } from 'react';
import TopBar from '../components/TopBar';
import { influencers } from '../lib/mockData';
import { Users, Star, TrendingUp, DollarSign, CheckCircle, Filter } from 'lucide-react';

const platformColors: Record<string, string> = { Instagram: '#C41E3A', TikTok: '#000', YouTube: '#6B7280', Pinterest: '#D4AF37' };
const tierColors: Record<string, string> = { 메가: '#8B1A1A', 매크로: '#C41E3A', 마이크로: '#D4AF37', 나노: '#6B7280' };

export default function Influencers() {
  const [selectedTier, setSelectedTier] = useState('전체');
  const [selectedPlatform, setSelectedPlatform] = useState('전체');
  const tiers = ['전체','메가','매크로','마이크로','나노'];
  const platforms = ['전체','Instagram','TikTok','YouTube','Pinterest'];

  const filtered = influencers.filter(inf =>
    (selectedTier === '전체' || inf.tier === selectedTier) &&
    (selectedPlatform === '전체' || inf.platform === selectedPlatform)
  );

  return (
    <div className="animate-fadeUp">
      <TopBar title="인플루언서 발굴·분석" subtitle="패션 카테고리 협업 후보 탐색" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: '총 후보', value: '142', sub: '검증된 패션 인플루언서', icon: Users },
            { label: '평균 ER', value: '7.3%', sub: '업계 평균 대비 +2.1%', icon: TrendingUp },
            { label: '상위 추천', value: '8명', sub: '관련성 80+ 필터', icon: Star },
            { label: '예상 협업 비용', value: '₩180K~', sub: '나노 기준 최저가', icon: DollarSign },
          ].map(k => (
            <div key={k.label} style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '18px 20px', display: 'flex', gap: 14, alignItems: 'center' }}>
              <div style={{ width: 40, height: 40, borderRadius: 4, background: 'rgba(139,26,26,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <k.icon size={18} color="var(--color-primary)" />
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{k.label}</div>
                <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>{k.value}</div>
                <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{k.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '12px 20px', background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
          <Filter size={14} color="var(--color-text-muted)" />
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 600 }}>티어</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {tiers.map(t => (
              <button key={t} onClick={() => setSelectedTier(t)} style={{
                padding: '4px 12px', borderRadius: 3, border: '1px solid var(--color-border)',
                background: selectedTier === t ? 'var(--color-primary)' : 'transparent',
                color: selectedTier === t ? '#fff' : 'var(--color-text-muted)',
                fontSize: 12, cursor: 'pointer', fontWeight: selectedTier === t ? 600 : 400
              }}>{t}</button>
            ))}
          </div>
          <div style={{ width: 1, height: 20, background: 'var(--color-border)' }} />
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 600 }}>플랫폼</span>
          <div style={{ display: 'flex', gap: 6 }}>
            {platforms.map(p => (
              <button key={p} onClick={() => setSelectedPlatform(p)} style={{
                padding: '4px 12px', borderRadius: 3, border: '1px solid var(--color-border)',
                background: selectedPlatform === p ? 'var(--color-primary)' : 'transparent',
                color: selectedPlatform === p ? '#fff' : 'var(--color-text-muted)',
                fontSize: 12, cursor: 'pointer', fontWeight: selectedPlatform === p ? 600 : 400
              }}>{p}</button>
            ))}
          </div>
        </div>

        {/* Influencer cards grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {filtered.map(inf => (
            <div key={inf.id} style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--color-surface)', border: '2px solid var(--color-border)', overflow: 'hidden', flexShrink: 0 }}>
                  <img src={inf.avatar} alt={inf.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{inf.name}</span>
                    {inf.verified && <CheckCircle size={13} color="#16A34A" />}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{inf.handle}</div>
                </div>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#fff', background: tierColors[inf.tier] || '#666', padding: '2px 7px', borderRadius: 3, flexShrink: 0 }}>{inf.tier}</span>
              </div>

              {/* Platform + category */}
              <div style={{ display: 'flex', gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: platformColors[inf.platform], background: `${platformColors[inf.platform]}14`, padding: '2px 8px', borderRadius: 3 }}>{inf.platform}</span>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)', background: 'var(--color-surface)', padding: '2px 8px', borderRadius: 3 }}>{inf.category}</span>
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div style={{ background: 'var(--color-surface)', borderRadius: 3, padding: '8px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>팔로워</div>
                  <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--color-text)' }}>
                    {inf.followers >= 1000000 ? `${(inf.followers/1000000).toFixed(1)}M` : `${(inf.followers/1000).toFixed(0)}K`}
                  </div>
                </div>
                <div style={{ background: 'var(--color-surface)', borderRadius: 3, padding: '8px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>ER</div>
                  <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-mono)', color: inf.er >= 8 ? 'var(--color-primary)' : inf.er >= 5 ? '#D4AF37' : 'var(--color-text)' }}>{inf.er}%</div>
                </div>
              </div>

              {/* Relevance bar */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>Allincrew 관련성</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: inf.relevance >= 90 ? 'var(--color-primary)' : 'var(--color-text-muted)' }}>{inf.relevance}%</span>
                </div>
                <div style={{ height: 4, background: 'var(--color-surface)', borderRadius: 2 }}>
                  <div style={{ height: '100%', background: inf.relevance >= 90 ? 'var(--color-primary)' : inf.relevance >= 80 ? '#D4AF37' : 'var(--color-border)', borderRadius: 2, width: `${inf.relevance}%`, transition: 'width 0.4s' }} />
                </div>
              </div>

              {/* Price + CTA */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid var(--color-border)', paddingTop: 10 }}>
                <div>
                  <div style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>협업 예상 단가</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--color-text)', fontFamily: 'var(--font-mono)' }}>₩{(inf.price/10000).toFixed(0)}만</div>
                </div>
                <button style={{ padding: '6px 14px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 3, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                  컨택하기
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
