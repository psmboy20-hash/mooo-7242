import { Search, RefreshCw } from 'lucide-react';

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export default function TopBar({ title, subtitle }: TopBarProps) {
  return (
    <div style={{
      height: 64, display: 'flex', alignItems: 'center',
      padding: '0 32px', borderBottom: '1px solid var(--color-border)',
      background: 'var(--color-bg-card)', gap: 16
    }}>
      <div style={{ flex: 1 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 600, color: 'var(--color-text)' }}>{title}</h1>
        {subtitle && <p style={{ fontSize: 12, color: 'var(--color-text-muted)', marginTop: 1 }}>{subtitle}</p>}
      </div>
      {/* Search */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: 'var(--color-surface)', border: '1px solid var(--color-border)',
        borderRadius: 4, padding: '6px 12px', width: 220
      }}>
        <Search size={14} color="var(--color-text-muted)" />
        <input placeholder="검색..." style={{ border: 'none', background: 'transparent', outline: 'none', fontSize: 13, color: 'var(--color-text)', width: '100%' }} />
      </div>
      {/* Refresh */}
      <button style={{
        display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px',
        border: '1px solid var(--color-border)', borderRadius: 4,
        background: 'transparent', cursor: 'pointer', fontSize: 12, color: 'var(--color-text-muted)'
      }}>
        <RefreshCw size={13} />
        동기화
      </button>
      {/* Date badge */}
      <div style={{ fontSize: 12, color: 'var(--color-text-muted)', whiteSpace: 'nowrap' }}>
        최근 업데이트: 2025.05.31 09:00
      </div>
    </div>
  );
}
