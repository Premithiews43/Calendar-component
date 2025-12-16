import type { CalendarEvent } from '../components/Calendar/CalendarView.types';

export function sortEventsByStart(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
}

export function isOverlapping(a: CalendarEvent, b: CalendarEvent): boolean {
  return a.startDate < b.endDate && b.startDate < a.endDate;
}
