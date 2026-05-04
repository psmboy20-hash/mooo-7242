import { useState, useEffect, useRef } from 'react';
import TopBar from '../components/TopBar';
import { Search, TrendingUp, Eye, Heart, MessageCircle, Users, Play, RefreshCw, ExternalLink, Star, Zap, Camera } from 'lucide-react';
import DateRangePicker, { DateRange, getDateRangeFromDays, filterByDateRange } from '../components/DateRangePicker';

// Platform icon components
const YoutubeIcon = ({ size = 14, color = '#FF0000' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
    <path d="M23.5 6.2s-.2-1.7-1-2.4c-.9-1-1.9-1-2.4-1.1C17.1 2.5 12 2.5 12 2.5s-5.1 0-8.1.2c-.5.1-1.5.1-2.4 1.1-.8.7-1 2.4-1 2.4S.3 8.1.3 10v1.8c0 1.9.2 3.8.2 3.8s.2 1.7 1 2.4c.9 1 2.1.9 2.6 1 1.9.2 8 .2 8 .2s5.1 0 8.1-.2c.5-.1 1.5-.1 2.4-1.1.8-.7 1-2.4 1-2.4s.2-1.9.2-3.8V10c0-1.9-.2-3.8-.2-3.8zM9.7 15.5V8.4l6.6 3.6-6.6 3.5z"/>
  </svg>
);
const InstagramIcon = ({ size = 14, color = '#E1306C' }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
    <circle cx="12" cy="12" r="4"/>
    <circle cx="17.5" cy="6.5" r="1" fill={color} stroke="none"/>
  </svg>
);

// ─── Types ────────────────────────────────────────────────────
interface YTChannel {
  id: string; title: string; description: string;
  subscriberCount: number; videoCount: number; viewCount: number;
  thumbnail: string; customUrl: string;
}
interface YTVideo {
  id: string; title: string; thumbnail: string;
  publishedAt: string; viewCount: number; likeCount: number;
  commentCount: number; channelTitle: string; channelId: string;
  duration: string; tags: string[];
}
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

// ─── Helpers ──────────────────────────────────────────────────
const fmt = (n: number) => n >= 1_000_000 ? `${(n/1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n/1_000).toFixed(0)}K` : String(n);
const ytUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
const ytChannelUrl = (id: string) => `https://www.youtube.com/channel/${id}`;
const igUrl = (u: string) => `https://www.instagram.com/${u}/`;

const PRESET_QUERIES = ['패션', '코디', '스타일링', '오피스룩', '미니멀', '데일리룩', '무신사', '29CM', 'OOTD', '패션하울'];
const PLATFORM_TABS = ['전체', 'YouTube', 'Instagram'];

export default function InfluencerHub() {
  const [query, setQuery] = useState('패션');
  const [igQuery, setIgQuery] = useState('');
  const [platform, setPlatform] = useState('전체');
  const [dateRange, setDateRange] = useState<DateRange>(() => getDateRangeFromDays(0));
  const [activeDays, setActiveDays] = useState(0);
  const [ytChannels, setYtChannels] = useState<YTChannel[]>([]);
  const [ytVideos, setYtVideos] = useState<YTVideo[]>([]);
  const [igProfiles, setIgProfiles] = useState<IGProfile[]>([]);
  const [trendingVideos, setTrendingVideos] = useState<YTVideo[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [selectedChannel, setSelectedChannel] = useState<YTChannel | null>(null);
  const [channelVideos, setChannelVideos] = useState<YTVideo[]>([]);
  const [loading, setLoading] = useState(false);
  const [channelLoading, setChannelLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'influencers' | 'content' | 'trending'>('trending');
  const [videoOrder, setVideoOrder] = useState<'viewCount' | 'date'>('viewCount');
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // 초기 로딩: 트렌딩 + 기본 패션 채널 검색
  useEffect(() => {
    setTrendingLoading(true);
    fetch('/api/youtube/trending?max=12')
      .then(r => r.json())
      .then(d => {
        if (d.ok) setTrendingVideos(d.data);
      })
      .finally(() => setTrendingLoading(false));

    // 기본 패션 채널도 미리 로드
    doSearch('패션', '전체', '', true);
  }, []);

  const doSearch = async (q = query, plt = platform, igHandle = igQuery, silent = false) => {
    if (!q.trim() && !igHandle.trim()) return;
    if (!silent) setLoading(true);
    else { setLoading(true); }
    if (!silent) {
      setYtChannels([]); setYtVideos([]); setIgProfiles([]);
      setSelectedChannel(null); setChannelVideos([]);
    }
    setHasSearched(true);

    try {
      const tasks: Promise<any>[] = [];

      if (plt === '전체' || plt === 'YouTube') {
        const ytQ = q.trim() || igHandle.trim();
        tasks.push(
          fetch(`/api/youtube/search?q=${encodeURIComponent(ytQ)}&max=8`).then(r => r.json()),
          fetch(`/api/youtube/videos/search?q=${encodeURIComponent(ytQ)}&max=12&order=viewCount`).then(r => r.json()),
        );
      } else {
        tasks.push(Promise.resolve({ ok: false }), Promise.resolve({ ok: false }));
      }

      if (plt === '전체' || plt === 'Instagram') {
        const handle = (igHandle.trim() || '').replace(/^@/, '');
        if (handle) {
          tasks.push(
            fetch(`/api/instagram/profile/${encodeURIComponent(handle)}`).then(r => r.json()),
          );
        } else {
          tasks.push(Promise.resolve({ ok: false }));
        }
      } else {
        tasks.push(Promise.resolve({ ok: false }));
      }

      const [ytCh, ytVid, igRes] = await Promise.all(tasks);
      if (ytCh?.ok) setYtChannels(ytCh.data || []);
      if (ytVid?.ok) setYtVideos(ytVid.data || []);
      if (igRes?.ok && igRes.data) setIgProfiles([igRes.data]);
      else if (!silent) setIgProfiles([]);

    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const refreshTrending = async () => {
    setTrendingLoading(true);
    try {
      const d = await fetch('/api/youtube/trending?max=12').then(r => r.json());
      if (d.ok) setTrendingVideos(d.data);
    } catch {}
    setTrendingLoading(false);
  };

  const loadChannelVideos = async (channel: YTChannel) => {
    setSelectedChannel(channel);
    setChannelLoading(true);
    setChannelVideos([]);
    setActiveTab('content');
    try {
      const res = await fetch(`/api/youtube/channel/${channel.id}/videos?order=${videoOrder}&max=12`).then(r => r.json());
      if (res.ok) setChannelVideos(res.data || []);
    } catch (e) {}
    setChannelLoading(false);
  };

  const durationFmt = (d: string) => d.replace('PT','').replace('H','시간 ').replace('M','분 ').replace('S','초').trim();

  return (
    <div className="animate-fadeUp">
      <TopBar title="인플루언서 허브" subtitle="YouTube · Instagram 실시간 탐색 · 키워드 검색 · 콘텐츠 분석" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* ─── Search bar ─────────────────────────────────── */}
        <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '20px 24px' }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12 }}>
            {/* YouTube 키워드 */}
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '10px 16px' }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#FF0000', whiteSpace: 'nowrap', letterSpacing: '0.05em' }}>YT</span>
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && doSearch()}
                placeholder="YouTube 키워드 — 패션, 코디, OOTD..."
                style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontSize: 13, color: 'var(--color-text)' }}
              />
            </div>
            {/* Instagram username */}
            <div style={{ width: 240, display: 'flex', alignItems: 'center', gap: 8, background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '10px 16px' }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#E1306C', whiteSpace: 'nowrap' }}>IG</span>
              <span style={{ color: 'var(--color-text-muted)', fontSize: 13 }}>@</span>
              <input
                value={igQuery}
                onChange={e => setIgQuery(e.target.value.replace(/^@/, ''))}
                onKeyDown={e => e.key === 'Enter' && doSearch()}
                placeholder="인스타그램 아이디"
                style={{ flex: 1, border: 'none', background: 'transparent', outline: 'none', fontSize: 13, color: 'var(--color-text)', minWidth: 0 }}
              />
            </div>
            {/* Platform filter */}
            <div style={{ display: 'flex', gap: 6 }}>
              {PLATFORM_TABS.map(p => (
                <button key={p} onClick={() => setPlatform(p)} style={{
                  padding: '10px 14px', borderRadius: 4, border: '1px solid var(--color-border)',
                  background: platform === p ? 'var(--color-primary)' : 'transparent',
                  color: platform === p ? '#fff' : 'var(--color-text-muted)',
                  fontSize: 12, cursor: 'pointer', fontWeight: platform === p ? 600 : 400
                }}>{p}</button>
              ))}
            </div>
            <button onClick={() => doSearch()} disabled={loading} style={{
              padding: '10px 24px', background: 'var(--color-primary)', color: '#fff',
              border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14, fontWeight: 700,
              display: 'flex', alignItems: 'center', gap: 8, opacity: loading ? 0.7 : 1, whiteSpace: 'nowrap'
            }}>
              {loading ? <><RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} /> 검색 중...</> : <><Search size={14} /> 검색</>}
            </button>
          </div>

          {/* Date range + Preset tags */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <DateRangePicker
              range={dateRange}
              activeDays={activeDays}
              onChange={(range, days) => { setDateRange(range); setActiveDays(days ?? 0); }}
            />
            <div style={{ width: 1, height: 20, background: 'var(--color-border)', flexShrink: 0 }} />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {PRESET_QUERIES.map(pq => (
                <button key={pq} onClick={() => { setQuery(pq); doSearch(pq); setActiveTab('influencers'); }} style={{
                  padding: '4px 12px', border: '1px solid var(--color-border)', borderRadius: 20,
                  background: query === pq ? 'var(--color-surface)' : 'transparent',
                  cursor: 'pointer', fontSize: 12, color: query === pq ? 'var(--color-text)' : 'var(--color-text-muted)',
                  fontWeight: query === pq ? 600 : 400,
                }}>#{pq}</button>
              ))}
            </div>
          </div>
        </div>

        {/* ─── Tab nav ────────────────────────────────────── */}
        <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--color-border)' }}>
          {[
            { key: 'trending', label: '트렌딩', icon: Zap },
            { key: 'influencers', label: '인플루언서', icon: Users },
            { key: 'content', label: '콘텐츠 분석', icon: Play },
          ].map(t => (
            <button key={t.key} onClick={() => setActiveTab(t.key as any)} style={{
              padding: '10px 20px', border: 'none', background: 'transparent', cursor: 'pointer',
              fontSize: 13, fontWeight: activeTab === t.key ? 700 : 400,
              color: activeTab === t.key ? 'var(--color-primary)' : 'var(--color-text-muted)',
              borderBottom: activeTab === t.key ? '2px solid var(--color-primary)' : '2px solid transparent',
              display: 'flex', alignItems: 'center', gap: 6, marginBottom: -1, transition: 'all 0.15s'
            }}>
              <t.icon size={14} />
              {t.label}
            </button>
          ))}
        </div>

        {/* ══ TAB: TRENDING ══════════════════════════════════ */}
        {activeTab === 'trending' && (
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
            <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Zap size={14} color="#D4AF37" />
              <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>패션 트렌딩 YouTube 콘텐츠</h2>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)', marginRight: 8 }}>조회수 기준 상위 영상</span>
              <button onClick={refreshTrending} disabled={trendingLoading} style={{
                display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px',
                border: '1px solid var(--color-border)', borderRadius: 3, background: 'transparent',
                cursor: 'pointer', fontSize: 11, color: 'var(--color-text-muted)'
              }}>
                <RefreshCw size={11} style={trendingLoading ? { animation: 'spin 1s linear infinite' } : {}} />
                새로고침
              </button>
            </div>
            {trendingLoading ? (
              <div style={{ padding: '60px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 10px', display: 'block' }} />
                트렌딩 영상 불러오는 중...
              </div>
            ) : (() => {
              const filtered = filterByDateRange(trendingVideos, dateRange);
              return filtered.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                  선택한 기간에 해당하는 영상이 없습니다
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
                  {filtered.map((v, i) => (
                    <a key={v.id} href={ytUrl(v.id)} target="_blank" rel="noreferrer" style={{
                      padding: '16px', textDecoration: 'none', color: 'inherit', display: 'block',
                      borderRight: i % 4 < 3 ? '1px solid var(--color-border)' : 'none',
                      borderBottom: i < filtered.length - 4 ? '1px solid var(--color-border)' : 'none',
                    }}>
                      <div style={{ position: 'relative', marginBottom: 10 }}>
                        <img src={v.thumbnail} alt={v.title} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 2 }} />
                        <div style={{ position: 'absolute', top: 6, left: 6, background: '#D4AF37', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 2 }}>
                          #{i+1}
                        </div>
                        {v.duration && (
                          <div style={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(0,0,0,0.8)', color: '#fff', fontSize: 9, padding: '2px 5px', borderRadius: 2 }}>
                            {durationFmt(v.duration)}
                          </div>
                        )}
                      </div>
                      <div style={{ fontSize: 11, color: '#FF0000', fontWeight: 600, marginBottom: 4 }}>{v.channelTitle}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4, marginBottom: 8, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{v.title}</div>
                      <div style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--color-text-muted)' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontWeight: 600, color: 'var(--color-primary)' }}>
                          <Eye size={10} />{fmt(v.viewCount)}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Heart size={10} />{fmt(v.likeCount)}</span>
                        <span style={{ marginLeft: 'auto', fontSize: 10, color: 'var(--color-text-muted)' }}>
                          {new Date(v.publishedAt).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              );
            })()}
          </div>
        )}

        {/* ══ TAB: INFLUENCERS ═══════════════════════════════ */}
        {activeTab === 'influencers' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* YouTube Channels */}
            {(platform === '전체' || platform === 'YouTube') && (
              <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
                <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <YoutubeIcon size={14} color="#FF0000" />
                  <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>YouTube 채널 — "{query}"</h2>
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{ytChannels.length}개</span>
                </div>
                {loading ? (
                  <div style={{ padding: '60px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                    <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 10px', display: 'block' }} />
                    YouTube 채널 검색 중...
                  </div>
                ) : ytChannels.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                    위 검색창에서 키워드를 입력하고 검색하세요
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
                    {ytChannels.map((ch, i) => (
                      <div key={ch.id} style={{
                        padding: '16px', cursor: 'pointer',
                        borderRight: i % 4 < 3 ? '1px solid var(--color-border)' : 'none',
                        borderBottom: i < ytChannels.length - 4 ? '1px solid var(--color-border)' : 'none',
                        background: selectedChannel?.id === ch.id ? 'rgba(196,30,58,0.04)' : 'transparent',
                        transition: 'background 0.1s',
                      }} onClick={() => loadChannelVideos(ch)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                          <img src={ch.thumbnail} alt={ch.title} style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-border)' }}
                            onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{ch.title}</div>
                            <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{ch.customUrl || ''}</div>
                          </div>
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                          {[
                            { label: '구독자', value: fmt(ch.subscriberCount) },
                            { label: '동영상', value: fmt(ch.videoCount) },
                            { label: '총 조회수', value: fmt(ch.viewCount) },
                          ].map(s => (
                            <div key={s.label} style={{ background: 'var(--color-surface)', borderRadius: 3, padding: '6px 8px', gridColumn: s.label === '총 조회수' ? '1/-1' : 'auto' }}>
                              <div style={{ fontSize: 9, color: 'var(--color-text-muted)', textTransform: 'uppercase' }}>{s.label}</div>
                              <div style={{ fontSize: 14, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.value}</div>
                            </div>
                          ))}
                        </div>
                        <div style={{ marginTop: 8, display: 'flex', gap: 6 }}>
                          <a href={ytChannelUrl(ch.id)} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{
                            flex: 1, padding: '5px', border: '1px solid var(--color-border)', borderRadius: 3,
                            background: 'transparent', cursor: 'pointer', fontSize: 11, color: 'var(--color-text-muted)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, textDecoration: 'none'
                          }}>
                            <ExternalLink size={10} /> YouTube
                          </a>
                          <button onClick={(e) => { e.stopPropagation(); loadChannelVideos(ch); }} style={{
                            flex: 1, padding: '5px', border: '1px solid var(--color-primary)', borderRadius: 3,
                            background: selectedChannel?.id === ch.id ? 'var(--color-primary)' : 'transparent',
                            cursor: 'pointer', fontSize: 11,
                            color: selectedChannel?.id === ch.id ? '#fff' : 'var(--color-primary)',
                            fontWeight: 600
                          }}>
                            콘텐츠 분석 →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Instagram profiles */}
            {(platform === '전체' || platform === 'Instagram') && (
              <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
                <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <InstagramIcon size={14} color="#E1306C" />
                  <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>Instagram 프로필</h2>
                  <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>IG @ 입력 후 검색</span>
                </div>
                {loading ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>Instagram 프로필 검색 중...</div>
                ) : igProfiles.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center' }}>
                    <Camera size={28} style={{ margin: '0 auto 10px', display: 'block', opacity: 0.3 }} />
                    <div style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 4 }}>상단 IG @ 입력창에 인스타그램 아이디를 입력하세요</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)', opacity: 0.7 }}>예: thebarnnet, facade_pattern</div>
                  </div>
                ) : (
                  igProfiles.map((p) => (
                    <div key={p.username} style={{ padding: '20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
                        {p.profilePic ? (
                          <img src={p.profilePic} alt="" style={{ width: 56, height: 56, borderRadius: '50%', border: '2px solid #E1306C', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--color-surface)', border: '2px solid #E1306C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, color: '#E1306C' }}>
                            {p.username[0].toUpperCase()}
                          </div>
                        )}
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                            <span style={{ fontSize: 15, fontWeight: 700 }}>{p.fullName || p.username}</span>
                            {p.isVerified && <Star size={13} color="#D4AF37" fill="#D4AF37" />}
                            {p.isBusiness && <span style={{ fontSize: 9, background: 'rgba(225,48,108,0.1)', color: '#E1306C', padding: '1px 5px', borderRadius: 2, fontWeight: 600 }}>비즈니스</span>}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>@{p.username}</div>
                          {p.category && <div style={{ fontSize: 11, color: '#E1306C', marginTop: 2 }}>{p.category}</div>}
                        </div>
                        <a href={igUrl(p.username)} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '6px 10px', border: '1px solid var(--color-border)', borderRadius: 3, fontSize: 11, color: 'var(--color-text-muted)', textDecoration: 'none' }}>
                          <ExternalLink size={10} /> 프로필
                        </a>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6, marginBottom: 12 }}>
                        {[{ label: '팔로워', v: fmt(p.followers) }, { label: '게시물', v: fmt(p.posts) }, { label: '팔로잉', v: fmt(p.following) }].map(s => (
                          <div key={s.label} style={{ background: 'var(--color-surface)', borderRadius: 3, padding: '8px', textAlign: 'center' }}>
                            <div style={{ fontSize: 15, fontWeight: 700, fontFamily: 'var(--font-mono)' }}>{s.v}</div>
                            <div style={{ fontSize: 9, color: 'var(--color-text-muted)', marginTop: 1 }}>{s.label}</div>
                          </div>
                        ))}
                      </div>
                      {p.biography && (
                        <div style={{ fontSize: 11, color: 'var(--color-text-muted)', lineHeight: 1.5, marginBottom: 12 }}>
                          {p.biography}
                        </div>
                      )}
                      {p.recentPosts && p.recentPosts.length > 0 && (
                        <div>
                          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', marginBottom: 6 }}>최근 게시물</div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 3 }}>
                            {p.recentPosts.slice(0, 12).map((post) => (
                              <a key={post.id} href={post.url} target="_blank" rel="noreferrer" style={{ position: 'relative', aspectRatio: '1/1', display: 'block', borderRadius: 2, overflow: 'hidden', background: 'var(--color-surface)' }}>
                                <img src={post.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                                <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0, transition: 'all 0.15s' }}
                                  onMouseEnter={e => { const el = e.currentTarget as HTMLDivElement; el.style.background = 'rgba(0,0,0,0.55)'; el.style.opacity = '1'; }}
                                  onMouseLeave={e => { const el = e.currentTarget as HTMLDivElement; el.style.background = 'rgba(0,0,0,0)'; el.style.opacity = '0'; }}>
                                  <span style={{ color: '#fff', fontSize: 9, fontWeight: 600 }}>♥{fmt(post.likes)}</span>
                                </div>
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

        {/* ══ TAB: CONTENT ANALYSIS ═══════════════════════════ */}
        {activeTab === 'content' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* 채널 콘텐츠 분석 — 인플루언서 탭에서 선택 시 */}
            {selectedChannel && (
              <div style={{ background: 'var(--color-bg-card)', border: '2px solid var(--color-primary)', borderRadius: 4 }}>
                <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 10 }}>
                  <img src={selectedChannel.thumbnail} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{selectedChannel.title} — 채널 콘텐츠 분석</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>구독자 {fmt(selectedChannel.subscriberCount)} · 영상 {fmt(selectedChannel.videoCount)}개</div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {(['viewCount','date'] as const).map(o => (
                      <button key={o} onClick={() => { setVideoOrder(o); loadChannelVideos(selectedChannel); }} style={{
                        padding: '5px 12px', borderRadius: 3, border: '1px solid var(--color-border)',
                        background: videoOrder === o ? 'var(--color-primary)' : 'transparent',
                        color: videoOrder === o ? '#fff' : 'var(--color-text-muted)',
                        fontSize: 11, cursor: 'pointer'
                      }}>{o === 'viewCount' ? '조회순' : '최신순'}</button>
                    ))}
                  </div>
                </div>
                {channelLoading ? (
                  <div style={{ padding: '60px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                    <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 10px', display: 'block' }} />
                    채널 영상 불러오는 중...
                  </div>
                ) : channelVideos.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>영상이 없습니다</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
                    {channelVideos.map((v, i) => (
                      <a key={v.id} href={ytUrl(v.id)} target="_blank" rel="noreferrer" style={{
                        padding: '12px', textDecoration: 'none', color: 'inherit', display: 'block',
                        borderRight: i % 4 < 3 ? '1px solid var(--color-border)' : 'none',
                        borderBottom: i < channelVideos.length - 4 ? '1px solid var(--color-border)' : 'none',
                      }}>
                        <div style={{ position: 'relative', marginBottom: 8 }}>
                          <img src={v.thumbnail} alt={v.title} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 2 }} />
                          {v.duration && (
                            <div style={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(0,0,0,0.8)', color: '#fff', fontSize: 9, padding: '2px 5px', borderRadius: 2 }}>
                              {durationFmt(v.duration)}
                            </div>
                          )}
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.4, marginBottom: 6, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{v.title}</div>
                        <div style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--color-text-muted)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Eye size={10} />{fmt(v.viewCount)}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Heart size={10} />{fmt(v.likeCount)}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><MessageCircle size={10} />{fmt(v.commentCount)}</span>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 키워드 검색 결과 콘텐츠 */}
            <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4 }}>
              <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Play size={14} color="#FF0000" />
                <h2 style={{ fontSize: 14, fontWeight: 600, flex: 1 }}>
                  {hasSearched ? `키워드 상위 콘텐츠 — "${query}"` : '키워드 콘텐츠 분석'}
                </h2>
                <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>조회수 기준</span>
                <button onClick={() => doSearch()} disabled={loading} style={{
                  display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px',
                  border: '1px solid var(--color-border)', borderRadius: 3, background: 'transparent',
                  cursor: 'pointer', fontSize: 11, color: 'var(--color-text-muted)'
                }}>
                  <RefreshCw size={10} style={loading ? { animation: 'spin 1s linear infinite' } : {}} />
                  재검색
                </button>
              </div>

              {loading ? (
                <div style={{ padding: '60px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>
                  <RefreshCw size={20} style={{ animation: 'spin 1s linear infinite', margin: '0 auto 10px', display: 'block' }} />
                  콘텐츠 검색 중...
                </div>
              ) : !hasSearched ? (
                <div style={{ padding: '60px', textAlign: 'center' }}>
                  <Search size={32} style={{ margin: '0 auto 12px', display: 'block', opacity: 0.25 }} />
                  <div style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 6 }}>상단에서 키워드를 검색하면 콘텐츠가 표시됩니다</div>
                  <div style={{ fontSize: 12, color: 'var(--color-text-muted)', opacity: 0.7 }}>또는 인플루언서 탭에서 채널을 선택하세요</div>
                </div>
              ) : ytVideos.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>검색 결과가 없습니다</div>
              ) : (() => {
                const filtered = filterByDateRange(ytVideos, dateRange);
                return filtered.length === 0 ? (
                  <div style={{ padding: '40px', textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 13 }}>선택한 기간에 해당하는 콘텐츠가 없습니다</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 0 }}>
                    {filtered.map((v, i) => (
                      <a key={v.id} href={ytUrl(v.id)} target="_blank" rel="noreferrer" style={{
                        padding: '16px', textDecoration: 'none', color: 'inherit', display: 'block',
                        borderRight: i % 4 < 3 ? '1px solid var(--color-border)' : 'none',
                        borderBottom: i < filtered.length - 4 ? '1px solid var(--color-border)' : 'none',
                      }}>
                        <div style={{ position: 'relative', marginBottom: 10 }}>
                          <img src={v.thumbnail} alt={v.title} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', borderRadius: 2 }} />
                          {i < 3 && (
                            <div style={{ position: 'absolute', top: 6, left: 6, background: 'var(--color-primary)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 2 }}>
                              TOP {i+1}
                            </div>
                          )}
                          {v.duration && (
                            <div style={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(0,0,0,0.8)', color: '#fff', fontSize: 9, padding: '2px 5px', borderRadius: 2 }}>
                              {durationFmt(v.duration)}
                            </div>
                          )}
                        </div>
                        <div style={{ fontSize: 11, color: '#FF0000', fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <YoutubeIcon size={10} /> {v.channelTitle}
                        </div>
                        <div style={{ fontSize: 12, fontWeight: 600, lineHeight: 1.4, marginBottom: 8, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>{v.title}</div>
                        <div style={{ display: 'flex', gap: 8, fontSize: 11, color: 'var(--color-text-muted)' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontWeight: 600, color: v.viewCount > 100000 ? 'var(--color-primary)' : 'inherit' }}>
                            <Eye size={10} />{fmt(v.viewCount)}
                          </span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><Heart size={10} />{fmt(v.likeCount)}</span>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}><MessageCircle size={10} />{fmt(v.commentCount)}</span>
                        </div>
                        {v.tags.length > 0 && (
                          <div style={{ marginTop: 6, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                            {v.tags.slice(0,2).map(t => (
                              <span key={t} style={{ fontSize: 10, color: 'var(--color-text-muted)', background: 'var(--color-surface)', padding: '1px 5px', borderRadius: 2 }}>#{t}</span>
                            ))}
                          </div>
                        )}
                      </a>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
