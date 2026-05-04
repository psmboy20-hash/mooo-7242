import { useState } from 'react';
import TopBar from '../components/TopBar';
import { aiIdeas } from '../lib/mockData';
import { Sparkles, Lightbulb, Clock, TrendingUp, Copy, BookmarkPlus, RefreshCw, ChevronDown } from 'lucide-react';

const platformColors: Record<string, string> = { Instagram: '#C41E3A', Pinterest: '#D4AF37', YouTube: '#6B7280' };

const aiChat = [
  { role: 'system', content: 'Allincrew AI 콘텐츠 어드바이저가 준비됐습니다. 트렌드 분석, 콘텐츠 아이디어, 캡션 작성을 도와드립니다.' },
];

export default function AiIdeas() {
  const [messages, setMessages] = useState(aiChat);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState<number | null>(null);

  const mockReplies: Record<string, string> = {
    default: `**이번 주 추천 콘텐츠 전략**\n\n1. **릴스 우선** — Instagram 알고리즘이 릴스를 피드 대비 2.3배 노출 우선. 현재 Allincrew 릴스 ER 6.2%로 업계 상위권.\n\n2. **#2025SS 태그 활용** — 지난 30일 간 검색량 +55.7% 급상승. 신상 컬렉션 콘텐츠에 즉시 적용 권장.\n\n3. **최적 발행 시간** — 화·목 오후 7–9시 (팔로워 활동 피크)\n\n4. **W컨셉 벤치마킹** — 텍스처 클로즈업 핀이 평균 저장율 2.4배. Pinterest 무드보드 시리즈 시작 추천.`,
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 1200));
    const reply = { role: 'assistant', content: mockReplies.default };
    setMessages(prev => [...prev, reply]);
    setLoading(false);
  };

  return (
    <div className="animate-fadeUp">
      <TopBar title="AI 콘텐츠 아이디어" subtitle="트렌드 분석 기반 맞춤형 콘텐츠 전략 추천" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 24 }}>

        {/* AI Header Banner */}
        <div style={{ background: 'linear-gradient(135deg, var(--color-primary-dark) 0%, var(--color-primary) 100%)', borderRadius: 4, padding: '20px 28px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Sparkles size={32} color="rgba(255,255,255,0.9)" />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: '#fff', fontWeight: 600 }}>Allincrew AI 콘텐츠 어드바이저</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 3 }}>경쟁사 동향 + SNS 트렌드 분석 기반 · 실시간 전략 추천</div>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 24 }}>
            {[{label:'분석된 브랜드',v:'4개'},{label:'트래킹 해시태그',v:'142개'},{label:'이번달 아이디어',v:'28건'}].map(s => (
              <div key={s.label} style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: '#fff', fontFamily: 'var(--font-mono)' }}>{s.v}</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20 }}>
          {/* Idea cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Lightbulb size={16} color="var(--color-primary)" />
              <h2 style={{ fontSize: 14, fontWeight: 600 }}>AI 추천 아이디어</h2>
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)', marginLeft: 'auto' }}>트렌드 점수 기준 정렬</span>
            </div>
            {aiIdeas.map(idea => (
              <div key={idea.id} style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                  {/* Score */}
                  <div style={{ width: 52, height: 52, borderRadius: 4, background: idea.score >= 90 ? 'var(--color-primary)' : idea.score >= 85 ? '#D4AF37' : 'var(--color-surface)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <div style={{ fontSize: 18, fontWeight: 800, color: idea.score >= 85 ? '#fff' : 'var(--color-text)', fontFamily: 'var(--font-mono)' }}>{idea.score}</div>
                    <div style={{ fontSize: 9, color: idea.score >= 85 ? 'rgba(255,255,255,0.7)' : 'var(--color-text-muted)' }}>점수</div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 600, color: platformColors[idea.platform], background: `${platformColors[idea.platform]}18`, padding: '2px 8px', borderRadius: 3 }}>{idea.platform}</span>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{idea.format}</span>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 3 }}>
                        <TrendingUp size={11} /> {idea.trend}
                      </span>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text)', marginBottom: 6 }}>{idea.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{idea.desc}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <TrendingUp size={11} /> 예상 ER: <strong style={{ color: 'var(--color-primary)' }}>{idea.estimatedER}</strong>
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={11} /> {idea.bestTime}
                      </span>
                      <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                        <button style={{ padding: '4px 10px', border: '1px solid var(--color-border)', borderRadius: 3, background: 'transparent', cursor: 'pointer', fontSize: 11, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Copy size={10} /> 복사
                        </button>
                        <button style={{ padding: '4px 10px', border: '1px solid var(--color-primary)', borderRadius: 3, background: 'var(--color-primary)', cursor: 'pointer', fontSize: 11, color: '#fff', display: 'flex', alignItems: 'center', gap: 3 }}>
                          <BookmarkPlus size={10} /> 저장
                        </button>
                      </div>
                    </div>
                    <div style={{ marginTop: 8, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                      {idea.tags.map(t => (
                        <span key={t} style={{ fontSize: 11, color: 'var(--color-primary)', background: 'rgba(196,30,58,0.07)', padding: '2px 7px', borderRadius: 3 }}>{t}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* AI Chat */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, display: 'flex', flexDirection: 'column', height: 580 }}>
            <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Sparkles size={14} color="var(--color-primary)" />
              <span style={{ fontSize: 13, fontWeight: 600 }}>AI 어드바이저 채팅</span>
              <button style={{ marginLeft: 'auto', padding: '4px', border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--color-text-muted)' }}>
                <RefreshCw size={13} />
              </button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {messages.map((m, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '85%', padding: '10px 14px', borderRadius: 4, fontSize: 12, lineHeight: 1.6,
                    background: m.role === 'user' ? 'var(--color-primary)' : m.role === 'system' ? 'var(--color-surface)' : 'var(--color-surface)',
                    color: m.role === 'user' ? '#fff' : 'var(--color-text)',
                    border: m.role !== 'user' ? '1px solid var(--color-border)' : 'none',
                    whiteSpace: 'pre-wrap',
                  }}>
                    {m.content.split('**').map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : <span key={j}>{part}</span>)}
                  </div>
                </div>
              ))}
              {loading && (
                <div style={{ display: 'flex', gap: 4, padding: '10px 14px' }}>
                  {[0,1,2].map(i => (
                    <div key={i} style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--color-primary)', animation: `fadeUp 0.6s ${i*0.2}s infinite alternate` }} />
                  ))}
                </div>
              )}
            </div>
            <div style={{ padding: '10px 12px', borderTop: '1px solid var(--color-border)', display: 'flex', gap: 8 }}>
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder="예: 이번 주 어떤 콘텐츠 올려야 할까요?"
                style={{ flex: 1, padding: '8px 12px', border: '1px solid var(--color-border)', borderRadius: 3, fontSize: 12, outline: 'none', background: 'var(--color-surface)', color: 'var(--color-text)' }}
              />
              <button onClick={handleSend} style={{ padding: '8px 14px', background: 'var(--color-primary)', color: '#fff', border: 'none', borderRadius: 3, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>전송</button>
            </div>
            {/* Quick prompts */}
            <div style={{ padding: '8px 12px 12px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {['이번 주 트렌드','릴스 전략 추천','경쟁사 분석'].map(q => (
                <button key={q} onClick={() => { setInput(q); }} style={{ padding: '4px 10px', border: '1px solid var(--color-border)', borderRadius: 3, background: 'transparent', cursor: 'pointer', fontSize: 11, color: 'var(--color-text-muted)' }}>{q}</button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
