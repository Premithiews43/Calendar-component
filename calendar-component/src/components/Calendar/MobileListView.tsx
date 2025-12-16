import type { CalendarEvent } from './CalendarView.types';
import { isSameDay } from '../../utils/date.utils';

interface Props {
  currentDate: Date;
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onDayClick: (date: Date) => void;
}

export default function MobileListView({ currentDate, events, onEventClick, onDayClick }: Props) {
  // group events by date for easier rendering
  const eventsByDate = new Map<string, CalendarEvent[]>();
  
  // calculate all dates in the current month
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  
  // pre-populate map with all days (even if they have no events)
  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, month, day);
    const key = date.toDateString();
    eventsByDate.set(key, []);
  }
  
  // now add the actual events to their respective days
  events.forEach(event => {
    const key = event.startDate.toDateString();
    const existing = eventsByDate.get(key);
    if (existing) {
      existing.push(event);
    }
  });
  
  const today = new Date();
  
  return (
    <div className="space-y-2 max-h-[600px] overflow-y-auto">
      {Array.from(eventsByDate.entries()).map(([dateKey, dayEvents]) => {
        const date = new Date(dateKey);
        const isToday = isSameDay(date, today);
        const hasEvents = dayEvents.length > 0;
        
        // slightly different styling for today vs regular days
        const borderClass = isToday 
          ? 'border-primary-500 bg-primary-50' 
          : 'border-neutral-200';
        
        return (
          <div 
            key={dateKey}
            className={`border rounded-lg p-3 ${borderClass} ${!hasEvents ? 'opacity-60' : ''}`}
          >
            <button
              onClick={() => onDayClick(date)}
              className="w-full text-left mb-2 flex items-center gap-2 hover:text-primary-600"
            >
              <span className={`text-sm font-semibold ${isToday ? 'text-primary-600' : 'text-neutral-900'}`}>
                {date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
              {isToday && (
                <span className="px-2 py-0.5 bg-primary-500 text-white text-xs rounded-full">Today</span>
              )}
            </button>
            
            {hasEvents ? (
              <div className="space-y-2">
                {dayEvents.map(event => (
                  <button
                    key={event.id}
                    onClick={() => onEventClick(event)}
                    className="w-full text-left p-2 rounded border border-neutral-200 hover:border-primary-400 hover:bg-primary-50 transition-colors"
                    style={{ borderLeftColor: event.color || '#e5e7eb', borderLeftWidth: '4px' }}
                  >
                    <div className="font-medium text-sm text-neutral-900">{event.title}</div>
                    {event.description && (
                      <div className="text-xs text-neutral-600 mt-1 line-clamp-2">{event.description}</div>
                    )}
                    <div className="text-xs text-neutral-500 mt-1">
                      {event.startDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      {' - '}
                      {event.endDate.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-xs text-neutral-500 italic">No events</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
