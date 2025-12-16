import { useCallback, useState } from 'react';
import type { CalendarEvent } from '../components/Calendar/CalendarView.types';

export function useEventManager(initial: CalendarEvent[] = []) {
  const [events, setEvents] = useState<CalendarEvent[]>(initial);

  const add = useCallback((event: CalendarEvent) => setEvents(prev => [...prev, event]), []);
  const update = useCallback((id: string, updates: Partial<CalendarEvent>) => {
    setEvents(prev => prev.map(e => (e.id === id ? { ...e, ...updates } : e)));
  }, []);
  const remove = useCallback((id: string) => setEvents(prev => prev.filter(e => e.id !== id)), []);

  return { events, add, update, remove };
}
