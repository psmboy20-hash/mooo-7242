import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface KpiCardProps {
  label: string;
  value: string | number;
  sub?: string;
  trend?: number; // positive = up
  icon?: LucideIcon;
  accent?: boolean;
}

export default function KpiCard({ label, value, sub, trend, icon: Icon, accent }: KpiCardProps) {
  return (
    <div style={{
      background: accent ? 'var(--color-primary)' : 'var(--color-bg-card)',
      border: `1px solid ${accent ? 'var(--color-primary)' : 'var(--color-border)'}`,
      borderRadius: 4, padding: '20px 24px',
      display: 'flex', flexDirection: 'column', gap: 8,
      transition: 'border-color 0.15s',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 12, color: accent ? 'rgba(255,255,255,0.7)' : 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>
          {label}
        </span>
        {Icon && <Icon size={16} color={accent ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)'} />}
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontSize: 28, fontWeight: 700, color: accent ? '#fff' : 'var(--color-text)', lineHeight: 1 }}>
        {value}
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {trend !== undefined && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 12, fontWeight: 600, color: trend >= 0 ? '#16A34A' : '#DC2626' }}>
            {trend >= 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
            {trend >= 0 ? '+' : ''}{trend}%
          </span>
        )}
        {sub && <span style={{ fontSize: 12, color: accent ? 'rgba(255,255,255,0.6)' : 'var(--color-text-muted)' }}>{sub}</span>}
      </div>
    </div>
  );
}
