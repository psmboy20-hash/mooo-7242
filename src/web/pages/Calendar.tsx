import { useState } from 'react';
import TopBar from '../components/TopBar';
import { calendarEvents } from '../lib/mockData';
import { ChevronLeft, ChevronRight, Plus, Calendar, Clock } from 'lucide-react';
import DateRangePicker, { DateRange, getDateRangeFromDays, filterByDateRange } from '../components/DateRangePicker';

const platformColors: Record<string, string> = {
  Instagram: '#C41E3A',
  Pinterest: '#D4AF37',
  YouTube: '#6B7280',
};

const statusColors: Record<string, { bg: string; text: string; label: string }> = {
  scheduled: { bg: '#dcfce7', text: '#16A34A', label: '예약됨' },
  draft: { bg: '#fef9c3', text: '#CA8A04', label: '초안' },
  idea: { bg: '#f3f4f6', text: '#6B7280', label: '아이디어' },
};

const DAYS = ['일','월','화','수','목','금','토'];

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 5, 1)); // June 2025
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>(() => getDateRangeFromDays(0));
  const [activeDays, setActiveDays] = useState<number | null>(0);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const weeks: (number | null)[][] = [];
  let week: (number | null)[] = Array(firstDay).fill(null);
  for (let d = 1; d <= daysInMonth; d++) {
    week.push(d);
    if (week.length === 7) { weeks.push(week); week = []; }
  }
  if (week.length > 0) { while (week.length < 7) week.push(null); weeks.push(week); }

  const rangeFilteredEvents = filterByDateRange(calendarEvents, dateRange);

  const getEventsForDay = (day: number | null) => {
    if (!day) return [];
    const dateStr = `${year}-${String(month + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    return rangeFilteredEvents.filter(e => e.date === dateStr);
  };

  const selectedEvents = selectedDate ? rangeFilteredEvents.filter(e => e.date === selectedDate) : [];

  const platformSummary = ['Instagram','Pinterest','YouTube'].map(p => ({
    platform: p,
    count: rangeFilteredEvents.filter(e => e.platform === p).length,
  }));

  return (
    <div className="animate-fadeUp">
      <TopBar title="콘텐츠 캘린더" subtitle="플랫폼별 발행 일정 관리" />
      <div style={{ padding: '28px 32px', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Period filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 500 }}>기간</span>
          <DateRangePicker
            range={dateRange}
            activeDays={activeDays}
            onChange={(r, days) => { setDateRange(r); setActiveDays(days); }}
          />
          <span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>· {rangeFilteredEvents.length}건</span>
        </div>

        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
          {[
            { label: '예약', value: rangeFilteredEvents.filter(e => e.status === 'scheduled').length, color: '#16A34A' },
            { label: '초안', value: rangeFilteredEvents.filter(e => e.status === 'draft').length, color: '#CA8A04' },
            { label: '아이디어', value: rangeFilteredEvents.filter(e => e.status === 'idea').length, color: '#6B7280' },
            { label: '총 계획', value: rangeFilteredEvents.length, color: 'var(--color-primary)' },
          ].map(s => (
            <div key={s.label} style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-mono)', color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: 20 }}>
          {/* Calendar grid */}
          <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
              <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth()-1, 1))} style={{ padding: '6px', border: '1px solid var(--color-border)', borderRadius: 3, background: 'transparent', cursor: 'pointer' }}>
                <ChevronLeft size={14} />
              </button>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, flex: 1, textAlign: 'center' }}>
                {year}년 {month+1}월
              </h2>
              <button onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth()+1, 1))} style={{ padding: '6px', border: '1px solid var(--color-border)', borderRadius: 3, background: 'transparent', cursor: 'pointer' }}>
                <ChevronRight size={14} />
              </button>
              <button style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', border: 'none', background: 'var(--color-primary)', color: '#fff', borderRadius: 3, cursor: 'pointer', fontSize: 12, fontWeight: 600, marginLeft: 8 }}>
                <Plus size={13} /> 일정 추가
              </button>
            </div>

            {/* Day headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid var(--color-border)' }}>
              {DAYS.map((d, i) => (
                <div key={d} style={{ padding: '8px', textAlign: 'center', fontSize: 11, fontWeight: 600, color: i === 0 ? '#DC2626' : i === 6 ? '#2563EB' : 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{d}</div>
              ))}
            </div>

            {/* Weeks */}
            {weeks.map((week, wi) => (
              <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid var(--color-border)' }}>
                {week.map((day, di) => {
                  const events = getEventsForDay(day);
                  const dateStr = day ? `${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}` : '';
                  const isSelected = dateStr === selectedDate;
                  return (
                    <div key={di} onClick={() => day && setSelectedDate(dateStr)} style={{
                      minHeight: 80, padding: '6px 8px', borderRight: di < 6 ? '1px solid var(--color-border)' : 'none',
                      background: isSelected ? 'rgba(139,26,26,0.05)' : 'transparent',
                      cursor: day ? 'pointer' : 'default',
                      transition: 'background 0.1s',
                    }}>
                      {day && (
                        <>
                          <div style={{ fontSize: 12, fontWeight: isSelected ? 700 : 400, color: isSelected ? '#fff' : di === 0 ? '#DC2626' : di === 6 ? '#2563EB' : 'var(--color-text)', marginBottom: 4, width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: isSelected ? 'var(--color-primary)' : 'transparent' }}>
                            {day}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            {events.slice(0,2).map(e => (
                              <div key={e.id} style={{
                                fontSize: 10, padding: '2px 5px', borderRadius: 2,
                                background: `${platformColors[e.platform] || '#666'}18`,
                                color: platformColors[e.platform] || '#666',
                                fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                              }}>{e.type} · {e.title.slice(0,10)}{e.title.length > 10 ? '…' : ''}</div>
                            ))}
                            {events.length > 2 && (
                              <div style={{ fontSize: 10, color: 'var(--color-text-muted)', paddingLeft: 4 }}>+{events.length - 2}개</div>
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Sidebar: platform summary + selected events */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Platform summary */}
            <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '16px 18px' }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 12 }}>플랫폼별 일정</h3>
              {platformSummary.map(p => (
                <div key={p.platform} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: platformColors[p.platform] }} />
                  <span style={{ fontSize: 12, flex: 1 }}>{p.platform}</span>
                  <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-mono)', color: platformColors[p.platform] }}>{p.count}건</span>
                </div>
              ))}
            </div>

            {/* Selected day events */}
            <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '16px 18px', flex: 1 }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={13} color="var(--color-primary)" />
                {selectedDate ? selectedDate.replace(/-/g, '.') : '날짜 선택'}
              </h3>
              {selectedEvents.length === 0 && (
                <div style={{ fontSize: 12, color: 'var(--color-text-muted)', textAlign: 'center', padding: '20px 0' }}>
                  {selectedDate ? '일정 없음' : '캘린더에서 날짜를 클릭하세요'}
                </div>
              )}
              {selectedEvents.map(e => (
                <div key={e.id} style={{ marginBottom: 10, padding: '10px', background: 'var(--color-surface)', borderRadius: 3, borderLeft: `3px solid ${platformColors[e.platform]}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: platformColors[e.platform] }}>{e.platform}</span>
                    <span style={{ fontSize: 10, color: 'var(--color-text-muted)' }}>· {e.type}</span>
                    <span style={{ marginLeft: 'auto', fontSize: 10, fontWeight: 600, color: statusColors[e.status]?.text, background: statusColors[e.status]?.bg, padding: '1px 6px', borderRadius: 3 }}>
                      {statusColors[e.status]?.label}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-text)' }}>{e.title}</div>
                </div>
              ))}
            </div>

            {/* Upcoming */}
            <div style={{ background: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: 4, padding: '16px 18px' }}>
              <h3 style={{ fontSize: 13, fontWeight: 600, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={13} color="var(--color-primary)" /> 예정된 발행
              </h3>
              {rangeFilteredEvents.filter(e => e.status === 'scheduled').slice(0,3).map(e => (
                <div key={e.id} style={{ marginBottom: 8, padding: '8px 10px', borderRadius: 3, border: '1px solid var(--color-border)' }}>
                  <div style={{ fontSize: 11, color: 'var(--color-text-muted)', marginBottom: 2 }}>{e.date.replace(/-/g,'.')} · {e.platform}</div>
                  <div style={{ fontSize: 12, fontWeight: 500 }}>{e.title}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
