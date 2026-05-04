import { Link, useLocation } from 'wouter';
import {
  LayoutDashboard, BarChart3, TrendingUp, Lightbulb,
  Users, FileBarChart, CalendarDays, Settings, Bell, ChevronRight,
  ShoppingBag, Radar
} from 'lucide-react';

const nav = [
  { label: '대시보드',       path: '/',             icon: LayoutDashboard },
  { label: '브랜드 인텔리전스',path: '/brand-intel', icon: Radar },
  { label: '브랜드 모니터링', path: '/brands',       icon: TrendingUp },
  { label: '콘텐츠 분석',    path: '/content',      icon: BarChart3 },
  { label: 'AI 아이디어',    path: '/ai-ideas',     icon: Lightbulb },
  { label: '인플루언서 허브', path: '/influencers',  icon: Users },
  { label: '벤치마킹 리포트', path: '/reports',      icon: FileBarChart },
  { label: '콘텐츠 캘린더',  path: '/calendar',     icon: CalendarDays },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside style={{ width: 240, minHeight: '100vh', background: 'var(--color-sidebar)', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, bottom: 0, zIndex: 50 }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontFamily: 'var(--font-display)', color: 'var(--color-sidebar-text)', fontSize: 20, fontWeight: 600, letterSpacing: '0.04em' }}>
          Allincrew
        </div>
        <div style={{ color: 'var(--color-sidebar-muted)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', marginTop: 4 }}>
          SNS Intelligence
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto' }}>
        {nav.map(({ label, path, icon: Icon }) => {
          const active = location === path;
          return (
            <Link key={path} href={path}>
              <div
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 4,
                  background: active ? 'var(--color-primary)' : 'transparent',
                  color: active ? '#fff' : 'var(--color-sidebar-muted)',
                  cursor: 'pointer', transition: 'all 0.15s ease',
                  fontSize: 13.5, fontWeight: active ? 500 : 400,
                }}
                onMouseEnter={e => { if(!active) { (e.currentTarget as HTMLDivElement).style.background = 'var(--color-sidebar-hover)'; (e.currentTarget as HTMLDivElement).style.color = 'var(--color-sidebar-text)'; }}}
                onMouseLeave={e => { if(!active) { (e.currentTarget as HTMLDivElement).style.background = 'transparent'; (e.currentTarget as HTMLDivElement).style.color = 'var(--color-sidebar-muted)'; }}}
              >
                <Icon size={16} />
                <span style={{ flex: 1 }}>{label}</span>
                {active && <ChevronRight size={13} opacity={0.6} />}
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div style={{ padding: '12px 12px 20px', borderTop: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', color: 'var(--color-sidebar-muted)', fontSize: 13.5, cursor: 'pointer', borderRadius: 4 }}>
          <Bell size={16} />
          <span>알림</span>
          <span style={{ marginLeft: 'auto', background: 'var(--color-primary)', color: '#fff', fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 10 }}>3</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', color: 'var(--color-sidebar-muted)', fontSize: 13.5, cursor: 'pointer', borderRadius: 4 }}>
          <Settings size={16} />
          <span>설정</span>
        </div>
        <div style={{ marginTop: 12, padding: '10px 12px', background: 'rgba(255,255,255,0.04)', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 600 }}>A</div>
          <div>
            <div style={{ color: 'var(--color-sidebar-text)', fontSize: 12, fontWeight: 500 }}>Allincrew 관리자</div>
            <div style={{ color: 'var(--color-sidebar-muted)', fontSize: 11 }}>admin@allincrew.kr</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
