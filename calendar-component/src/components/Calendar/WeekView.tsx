import { useMemo, useRef } from 'react';
import type { CalendarEvent } from './CalendarView.types';
import { isSameDay, startOfWeek } from '../../utils/date.utils';

interface WeekViewProps {
  currentDate: Date;
  events: CalendarEvent[];
  onCreateAt: (start: Date, end: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const PX_PER_HOUR = 48; // 48px per hour => 1152px total height
const PX_PER_MIN = PX_PER_HOUR / 60; // 0.8 px per minute

type PlacedEvent = CalendarEvent & { top: number; height: number; leftPct: number; widthPct: number };

function placeEvents(dayEvents: CalendarEvent[]): PlacedEvent[] {
  // Sort by start time
  const sorted = [...dayEvents].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
  type Active = { ev: CalendarEvent; col: number };
  const result: PlacedEvent[] = [];
  let active: Active[] = [];
  let maxCol = 0;

  function minutesFromMidnight(d: Date) {
    return d.getHours() * 60 + d.getMinutes();
  }

  for (const ev of sorted) {
    // Remove non-overlapping from active
    active = active.filter(a => a.ev.endDate > ev.startDate);
    // Find smallest available column index
    const usedCols = new Set(active.map(a => a.col));
    let col = 0;
    while (usedCols.has(col)) col++;
    active.push({ ev, col });
    if (col > maxCol) maxCol = col;
  }

  // Reiterate to compute placement using total columns per cluster
  active = [];
  const clusters: CalendarEvent[][] = [];
  let cluster: CalendarEvent[] = [];
  for (const ev of sorted) {
    if (cluster.length === 0) {
      cluster = [ev];
      continue;
    }
    const last = cluster[cluster.length - 1];
    if (last.endDate > ev.startDate) {
      cluster.push(ev);
    } else {
      clusters.push(cluster);
      cluster = [ev];
    }
  }
  if (cluster.length) clusters.push(cluster);

  for (const group of clusters) {
    // Assign columns within group
    const cols: CalendarEvent[][] = [];
    for (const ev of group) {
      let placed = false;
      for (let i = 0; i < cols.length; i++) {
        if (cols[i][cols[i].length - 1].endDate <= ev.startDate) {
          cols[i].push(ev);
          placed = true;
          break;
        }
      }
      if (!placed) cols.push([ev]);
    }
    const colCount = cols.length;
    const widthPct = 100 / colCount;
    cols.forEach((colEvents, colIdx) => {
      for (const ev of colEvents) {
        const top = minutesFromMidnight(ev.startDate) * PX_PER_MIN;
        const h = Math.max(16, (minutesFromMidnight(ev.endDate) - minutesFromMidnight(ev.startDate)) * PX_PER_MIN);
        result.push({
          ...ev,
          top,
          height: h,
          leftPct: colIdx * widthPct,
          widthPct: widthPct
        });
      }
    });
  }

  return result;
}

export default function WeekView({ currentDate, events, onCreateAt, onEventClick }: WeekViewProps) {
  const start = useMemo(() => startOfWeek(currentDate), [currentDate]);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  }), [start]);

  const containerRef = useRef<HTMLDivElement | null>(null);

  function handleCreate(day: Date, e: React.MouseEvent<HTMLDivElement>) {
    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    const y = e.clientY - rect.top; // pixels from top
    const minutes = Math.max(0, Math.min(24 * 60, Math.round(y / PX_PER_MIN)));
    const snapped = Math.round(minutes / 30) * 30; // 30-min snap
    const startDate = new Date(day);
    startDate.setHours(0, 0, 0, 0);
    startDate.setMinutes(snapped);
    const endDate = new Date(startDate);
    endDate.setMinutes(startDate.getMinutes() + 60);
    onCreateAt(startDate, endDate);
  }

  return (
    <div className="border border-neutral-200 rounded-xl overflow-hidden">
      <div className="grid grid-cols-[56px_repeat(7,1fr)]">
        <div className="bg-neutral-50" />
        {days.map((d) => (
          <div key={d.toDateString()} className="px-2 py-2 bg-neutral-50 text-sm font-medium text-neutral-700 border-l border-neutral-200">
            {d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[56px_repeat(7,1fr)]" ref={containerRef} style={{ height: PX_PER_HOUR * 24 }}>
        {/* Time gutter */}
        <div className="relative border-t border-neutral-200 bg-white">
          {HOURS.map(h => (
            <div key={h} className="absolute left-0 right-0 text-[10px] text-neutral-500" style={{ top: h * PX_PER_HOUR - 6 }}>
              <span className="px-1">{String(h).padStart(2, '0')}:00</span>
            </div>
          ))}
        </div>
        {/* Day columns */}
        {days.map((day) => {
          const dayEvents = events.filter(ev => isSameDay(ev.startDate, day));
          const placed = placeEvents(dayEvents);
          return (
            <div key={day.toDateString()} className="relative border-l border-t border-neutral-200 bg-white" onDoubleClick={(e) => handleCreate(day, e)} onClick={(e) => e.stopPropagation()}>
              {/* hour lines */}
              {HOURS.map(h => (
                <div key={h} className="absolute left-0 right-0 border-t border-neutral-100" style={{ top: h * PX_PER_HOUR }} />
              ))}
              {/* events */}
              {placed.map(ev => (
                <div
                  key={ev.id}
                  className="absolute rounded-md text-xs p-2 text-neutral-900 overflow-hidden shadow-card cursor-pointer"
                  style={{
                    top: ev.top,
                    height: ev.height,
                    left: `${ev.leftPct}%`,
                    width: `${ev.widthPct - 2}%`,
                    backgroundColor: ev.color || '#e5e7eb'
                  }}
                  role="button"
                  tabIndex={0}
                  onClick={() => onEventClick(ev)}
                >
                  <div className="font-medium truncate">{ev.title}</div>
                  <div className="opacity-70 truncate">
                    {ev.startDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {' - '}
                    {ev.endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
