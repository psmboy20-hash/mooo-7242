import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, X } from 'lucide-react';

export interface DateRange {
  start: string; // 'YYYY-MM-DD'
  end: string;   // 'YYYY-MM-DD'
}

export interface PeriodOption {
  label: string;
  days: number; // 0 = 전체
}

export const PERIOD_OPTIONS: PeriodOption[] = [
  { label: '1개월', days: 30 },
  { label: '3개월', days: 90 },
  { label: '6개월', days: 180 },
  { label: '1년',   days: 365 },
  { label: '전체',  days: 0 },
];

function toDateStr(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

export function getDateRangeFromDays(days: number): DateRange {
  const end = new Date();
  const start = new Date();
  if (days > 0) start.setDate(start.getDate() - days);
  else start.setFullYear(start.getFullYear() - 10); // 전체 = 10년치
  return { start: toDateStr(start), end: toDateStr(end) };
}

export function filterByDateRange<T extends { date?: string; postdate?: string; pubDate?: string }>(
  items: T[],
  range: DateRange
): T[] {
  const { start, end } = range;
  return items.filter(item => {
    const raw = item.date || item.postdate || item.pubDate || '';
    let d = '';
    if (/^\d{8}$/.test(raw)) {
      d = `${raw.slice(0,4)}-${raw.slice(4,6)}-${raw.slice(6)}`;
    } else if (raw) {
      try { d = toDateStr(new Date(raw)); } catch { return true; }
    } else return true;
    return d >= start && d <= end;
  });
}

export function dateRangeLabel(range: DateRange, activeDays: number | null): string {
  if (activeDays === 0) return '전체 기간';
  const s = range.start.replace(/-/g, '.').slice(2);
  const e = range.end.replace(/-/g, '.').slice(2);
  return `${s} – ${e}`;
}

interface Props {
  range: DateRange;
  activeDays: number | null; // null = 커스텀
  onChange: (range: DateRange, days: number | null) => void;
  className?: string;
}

export default function DateRangePicker({ range, activeDays, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [customStart, setCustomStart] = useState(range.start);
  const [customEnd, setCustomEnd] = useState(range.end);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selectPreset = (days: number) => {
    const r = getDateRangeFromDays(days);
    setCustomStart(r.start);
    setCustomEnd(r.end);
    onChange(r, days);
    setOpen(false);
  };

  const applyCustom = () => {
    if (!customStart || !customEnd) return;
    const start = customStart < customEnd ? customStart : customEnd;
    const end = customStart < customEnd ? customEnd : customStart;
    onChange({ start, end }, null);
    setOpen(false);
  };

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '7px 14px', borderRadius: 4,
          border: `1px solid ${activeDays === null ? 'var(--color-primary)' : 'var(--color-border)'}`,
          background: activeDays === null ? 'rgba(196,30,58,0.06)' : 'var(--color-bg-card)',
          color: 'var(--color-text)', cursor: 'pointer', fontSize: 12, fontWeight: 500,
          whiteSpace: 'nowrap',
        }}
      >
        <Calendar size={13} color="var(--color-primary)" />
        <span style={{ fontWeight: 600, color: 'var(--color-primary)', marginRight: 2 }}>
          {activeDays === 0 ? '전체' : activeDays !== null ? PERIOD_OPTIONS.find(p => p.days === activeDays)?.label : '커스텀'}
        </span>
        <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>
          {dateRangeLabel(range, activeDays)}
        </span>
        <ChevronDown size={12} color="var(--color-text-muted)" style={{ marginLeft: 2 }} />
      </button>

      {/* Dropdown */}
      {open && (
        <div style={{
          position: 'absolute', top: 'calc(100% + 6px)', left: 0, zIndex: 200,
          background: 'var(--color-bg-card)', border: '1px solid var(--color-border)',
          borderRadius: 6, boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          minWidth: 280, padding: 16,
        }}>
          {/* Preset buttons */}
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>빠른 선택</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            {PERIOD_OPTIONS.map(p => (
              <button
                key={p.days}
                onClick={() => selectPreset(p.days)}
                style={{
                  padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', transition: 'all 0.1s',
                  border: `1px solid ${activeDays === p.days ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  background: activeDays === p.days ? 'var(--color-primary)' : 'transparent',
                  color: activeDays === p.days ? '#fff' : 'var(--color-text-muted)',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom date range */}
          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>직접 입력</div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
              <input
                type="date"
                value={customStart}
                onChange={e => setCustomStart(e.target.value)}
                style={{
                  flex: 1, padding: '7px 10px', border: '1px solid var(--color-border)',
                  borderRadius: 4, fontSize: 12, background: 'var(--color-surface)',
                  color: 'var(--color-text)', outline: 'none',
                }}
              />
              <span style={{ fontSize: 11, color: 'var(--color-text-muted)', flexShrink: 0 }}>–</span>
              <input
                type="date"
                value={customEnd}
                onChange={e => setCustomEnd(e.target.value)}
                style={{
                  flex: 1, padding: '7px 10px', border: '1px solid var(--color-border)',
                  borderRadius: 4, fontSize: 12, background: 'var(--color-surface)',
                  color: 'var(--color-text)', outline: 'none',
                }}
              />
            </div>
            <button
              onClick={applyCustom}
              disabled={!customStart || !customEnd}
              style={{
                width: '100%', padding: '8px', background: 'var(--color-primary)', color: '#fff',
                border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 700,
                opacity: (!customStart || !customEnd) ? 0.5 : 1,
              }}
            >
              적용
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
