import { forwardRef, memo } from 'react';
import type { CalendarEvent } from './CalendarView.types';

interface Props {
  date: Date;
  events: CalendarEvent[];
  isToday?: boolean;
  isMuted?: boolean;
  isFocused?: boolean;
  onDayClick?: (date: Date) => void;
  onEventClick?: (event: CalendarEvent) => void;
  onFocus?: () => void;
}

// wrapped in memo to avoid unnecessary re-renders when parent updates
const CalendarCell = memo(forwardRef<HTMLDivElement, Props>(({ 
  date, 
  events, 
  isToday, 
  isMuted, 
  isFocused, 
  onDayClick, 
  onEventClick,
  onFocus 
}, ref) => {
  // build the className string - could probably refactor this but it works
  const cellClasses = `h-32 p-2 ${
    isMuted ? 'bg-neutral-50 text-neutral-500' : 'bg-white'
  } hover:bg-neutral-50 transition-colors cursor-pointer ${
    isFocused ? 'ring-2 ring-blue-500 ring-inset' : ''
  }`;

  return (
    <div
      ref={ref}
      className={cellClasses}
      role="button"
      tabIndex={0}
      aria-label={`${date.toDateString()}. ${events.length} events.`}
      onClick={() => onDayClick?.(date)}
      onFocus={onFocus}
    >
      <div className="flex justify-between items-start mb-1">
        <span className="text-sm font-medium">{date.getDate()}</span>
        {isToday && (
          // circular badge for today's date
          <span className="w-6 h-6 bg-primary-500 rounded-full text-white text-xs flex items-center justify-center">
            {date.getDate()}
          </span>
        )}
      </div>
      <div className="space-y-1 overflow-hidden">
        {/* show max 3 events, hide the rest */}
        {events.slice(0, 3).map(ev => (
          <div
            key={ev.id}
            className="text-xs px-2 py-1 rounded truncate"
            style={{ backgroundColor: ev.color || '#e5e7eb' }}
            role="button"
            tabIndex={0}
            onClick={(e) => { 
              e.stopPropagation(); 
              onEventClick?.(ev); 
            }}
          >
            {ev.title}
          </div>
        ))}
        {events.length > 3 && (
          <button className="text-xs text-primary-600 hover:underline">
            +{events.length - 3} more
          </button>
        )}
      </div>
    </div>
  );
}));

CalendarCell.displayName = 'CalendarCell';

export default CalendarCell;
