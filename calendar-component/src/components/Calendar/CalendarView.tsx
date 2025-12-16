import { useMemo, useState, useEffect, useRef, lazy, Suspense } from 'react';
import type { CalendarEvent, CalendarViewProps } from './CalendarView.types';
import { getCalendarGrid, isSameDay, WEEKDAY_LABELS } from '../../utils/date.utils';
import CalendarCell from './CalendarCell';
import { useEventManager } from '../../hooks/useEventManager';
import WeekView from './WeekView';
import MobileListView from './MobileListView';
import Select from '../primitives/Select';

// lazy load the modal to improve initial page load time
const EventModal = lazy(() => import('./EventModal'));

// month names for the dropdown selector
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
] as const;

type Props = Partial<CalendarViewProps>;

export default function CalendarView(props: Props) {
  const {
    events = [],
    onEventAdd = () => {},
    onEventUpdate = () => {},
    onEventDelete = () => {},
    initialView = 'month',
    initialDate = new Date()
  } = props;

  // view state - either month or week view
  const [view, setView] = useState<'month' | 'week'>(initialView);
  const [currentDate, setCurrentDate] = useState<Date>(initialDate);
  const [focusedCellIndex, setFocusedCellIndex] = useState<number | null>(null);
  const [isMobileListView, setIsMobileListView] = useState(false);
  
  // refs for managing keyboard focus on calendar cells
  const cellRefs = useRef<(HTMLDivElement | null)[]>([]);

  // memoize the grid calculation since it's expensive
  const grid = useMemo(() => getCalendarGrid(currentDate), [currentDate]);
  
  const own = useEventManager(events);
  // use internal events if no events prop provided
  const visibleEvents = events.length ? events : own.events;

  // modal state for creating/editing events
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [draftDate, setDraftDate] = useState<Date | null>(null);

  // check if we're on mobile and switch to list view automatically
  // using 768px as the breakpoint (standard tablet width)
  useEffect(() => {
    const checkMobile = () => {
      const isMobile = window.innerWidth < 768;
      setIsMobileListView(isMobile);
    };
    
    checkMobile(); // check on mount
    window.addEventListener('resize', checkMobile);
    
    // cleanup listener on unmount
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // keyboard navigation for the month grid
  // arrow keys to move between cells, enter/space to open modal
  useEffect(() => {
    // only works in month view
    if (view !== 'month') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // don't interfere if modal is open
      if (modalOpen) return;

      const current = focusedCellIndex ?? -1;
      let next = current;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          // move up one row (7 cells back)
          next = current >= 7 ? current - 7 : current;
          break;
        case 'ArrowDown':
          e.preventDefault();
          // move down one row
          next = current + 7 < 42 ? current + 7 : current;
          break;
        case 'ArrowLeft':
          e.preventDefault();
          next = current > 0 ? current - 1 : current;
          break;
        case 'ArrowRight':
          e.preventDefault();
          next = current < 41 ? current + 1 : current;
          break;
        case 'Enter':
        case ' ':
          // open event creation modal for the focused cell
          if (current >= 0 && current < grid.length) {
            e.preventDefault();
            setDraftDate(grid[current]);
            setEditingEvent(null);
            setModalOpen(true);
          }
          return;
        default:
          return;
      }

      // update focus if position changed and within valid range
      if (next !== current && next >= 0 && next < 42) {
        setFocusedCellIndex(next);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [view, focusedCellIndex, modalOpen, grid]);

  // actually focus the cell when focusedCellIndex changes
  useEffect(() => {
    if (view === 'month' && focusedCellIndex !== null && cellRefs.current[focusedCellIndex]) {
      // TODO: maybe add smooth scroll here?
      cellRefs.current[focusedCellIndex]?.focus();
    }
  }, [focusedCellIndex, view]);

  if (view === 'week') {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <button
            className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50"
            onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7))}
          >
            Prev Week
          </button>
          <button
            className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50"
            onClick={() => setCurrentDate(new Date())}
          >
            Today
          </button>
          <button
            className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50"
            onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7))}
          >
            Next Week
          </button>
          <div className="ml-auto">
            <button
              className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50"
              onClick={() => setView('month')}
            >
              Month view
            </button>
          </div>
        </div>
        <WeekView
          currentDate={currentDate}
          events={visibleEvents}
          onCreateAt={(startDate, endDate) => {
            setEditingEvent(null);
            setDraftDate(startDate);
            setModalOpen(true);
            // save via modal; initial values will use draftDate/end +1h
          }}
          onEventClick={(ev) => { setEditingEvent(ev); setDraftDate(null); setModalOpen(true); }}
        />

        <Suspense fallback={<div className="text-center text-neutral-500">Loading...</div>}>
          <EventModal
            isOpen={modalOpen}
            mode={editingEvent ? 'edit' : 'create'}
            initial={editingEvent ? editingEvent : draftDate ? { startDate: new Date(draftDate), endDate: new Date(draftDate.getTime() + 60 * 60 * 1000) } : undefined}
            onSave={(payload) => {
              if (editingEvent) {
                onEventUpdate(editingEvent.id, payload);
                if (!events.length) own.update(editingEvent.id, payload);
              } else {
                const id = `evt-${Math.random().toString(36).slice(2, 9)}`;
                const newEvent: CalendarEvent = { id, ...payload };
                onEventAdd(newEvent);
                if (!events.length) own.add(newEvent);
              }
              setModalOpen(false);
              setEditingEvent(null);
              setDraftDate(null);
            }}
            onDelete={editingEvent ? () => {
              onEventDelete(editingEvent.id);
              if (!events.length) own.remove(editingEvent.id);
              setModalOpen(false);
              setEditingEvent(null);
            } : undefined}
            onClose={() => { setModalOpen(false); setEditingEvent(null); setDraftDate(null); }}
          />
        </Suspense>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 flex-wrap">
        <button
          className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50"
          onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() - 1, 1))}
        >
          Prev
        </button>
        <button
          className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50"
          onClick={() => setCurrentDate(new Date())}
        >
          Today
        </button>
        <button
          className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50"
          onClick={() => setCurrentDate(d => new Date(d.getFullYear(), d.getMonth() + 1, 1))}
        >
          Next
        </button>
        
        <div className="flex gap-2 items-center">
          <Select
            value={currentDate.getMonth()}
            onChange={(e) => {
              const newMonth = parseInt(e.target.value, 10);
              setCurrentDate(d => new Date(d.getFullYear(), newMonth, 1));
              setFocusedCellIndex(null);
            }}
            className="w-32"
            aria-label="Select month"
          >
            {MONTHS.map((month, idx) => (
              <option key={month} value={idx}>{month}</option>
            ))}
          </Select>
          
          <Select
            value={currentDate.getFullYear()}
            onChange={(e) => {
              const newYear = parseInt(e.target.value, 10);
              setCurrentDate(d => new Date(newYear, d.getMonth(), 1));
              setFocusedCellIndex(null);
            }}
            className="w-24"
            aria-label="Select year"
          >
            {Array.from({ length: 21 }, (_, i) => new Date().getFullYear() - 10 + i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </Select>
        </div>

        <div className="ml-auto flex gap-2">
          {isMobileListView && (
            <button
              className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50 md:hidden"
              onClick={() => setIsMobileListView(prev => !prev)}
            >
              Grid
            </button>
          )}
          {!isMobileListView && window.innerWidth < 768 && (
            <button
              className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50 md:hidden"
              onClick={() => setIsMobileListView(true)}
            >
              List
            </button>
          )}
          <button
            className="px-3 py-1.5 rounded border border-neutral-200 hover:bg-neutral-50"
            onClick={() => setView(v => (v === 'month' ? 'week' : 'month'))}
          >
            {view === 'month' ? 'Week' : 'Month'} view
          </button>
        </div>
      </div>
      
      {isMobileListView ? (
        <MobileListView
          currentDate={currentDate}
          events={visibleEvents}
          onEventClick={(ev) => { setEditingEvent(ev); setDraftDate(null); setModalOpen(true); }}
          onDayClick={(d) => { setDraftDate(d); setEditingEvent(null); setModalOpen(true); }}
        />
      ) : (
        <>
          <div className="grid grid-cols-7 text-xs text-neutral-700 px-1">
            {WEEKDAY_LABELS.map(d => (
              <div key={d} className="py-2 text-center font-medium">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-px bg-neutral-200 rounded-lg overflow-hidden">
            {grid.map((date, idx) => {
          const dayEvents: CalendarEvent[] = visibleEvents.filter(e => isSameDay(e.startDate, date));
          const inMonth = date.getMonth() === currentDate.getMonth();
          const today = isSameDay(date, new Date());
          const isFocused = focusedCellIndex === idx;
          return (
            <CalendarCell
              key={idx}
              ref={(el) => (cellRefs.current[idx] = el)}
              date={date}
              events={dayEvents}
              isToday={today}
              isMuted={!inMonth}
              isFocused={isFocused}
              onDayClick={(d) => { setDraftDate(d); setEditingEvent(null); setModalOpen(true); }}
              onEventClick={(ev) => { setEditingEvent(ev); setDraftDate(null); setModalOpen(true); }}
              onFocus={() => setFocusedCellIndex(idx)}
            />
          );
        })}
          </div>
        </>
      )}

      <Suspense fallback={<div className="text-center text-neutral-500">Loading...</div>}>
        <EventModal
          isOpen={modalOpen}
          mode={editingEvent ? 'edit' : 'create'}
          initial={editingEvent ? editingEvent : draftDate ? { startDate: new Date(draftDate), endDate: new Date(draftDate.getTime() + 60 * 60 * 1000) } : undefined}
          onSave={(payload) => {
            if (editingEvent) {
              onEventUpdate(editingEvent.id, payload);
              if (!events.length) own.update(editingEvent.id, payload);
            } else {
              const id = `evt-${Math.random().toString(36).slice(2, 9)}`;
              const newEvent: CalendarEvent = { id, ...payload };
              onEventAdd(newEvent);
              if (!events.length) own.add(newEvent);
            }
            setModalOpen(false);
            setEditingEvent(null);
            setDraftDate(null);
          }}
          onDelete={editingEvent ? () => {
            onEventDelete(editingEvent.id);
            if (!events.length) own.remove(editingEvent.id);
            setModalOpen(false);
            setEditingEvent(null);
          } : undefined}
          onClose={() => { setModalOpen(false); setEditingEvent(null); setDraftDate(null); }}
        />
      </Suspense>
    </div>
  );
}
