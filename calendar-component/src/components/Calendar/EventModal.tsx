import { useEffect, useMemo, useState } from 'react';
import Modal from '../primitives/Modal';
import Button from '../primitives/Button';
import Select from '../primitives/Select';
import type { CalendarEvent } from './CalendarView.types';
import { fromLocalDateTimeInputValue, toLocalDateTimeInputValue } from '../../utils/date.utils';

type Mode = 'create' | 'edit';

interface Props {
  isOpen: boolean;
  mode: Mode;
  initial?: Partial<CalendarEvent> & { startDate: Date; endDate: Date };
  onSave: (data: Omit<CalendarEvent, 'id'>) => void;
  onDelete?: () => void;
  onClose: () => void;
}

const COLOR_PRESETS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#22c55e', '#06b6d4', '#f43f5e'] as const;
const CATEGORIES = ['Meeting', 'Work', 'Personal', 'Other'] as const;

export default function EventModal({ isOpen, mode, initial, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [start, setStart] = useState<string>(toLocalDateTimeInputValue(initial?.startDate ?? new Date()));
  const [end, setEnd] = useState<string>(toLocalDateTimeInputValue(initial?.endDate ?? new Date(Date.now() + 60 * 60 * 1000)));
  const [color, setColor] = useState<string>(initial?.color ?? COLOR_PRESETS[0]);
  const [category, setCategory] = useState<string>(initial?.category ?? '');
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (isOpen) {
      setTitle(initial?.title ?? '');
      setDescription(initial?.description ?? '');
      setStart(toLocalDateTimeInputValue(initial?.startDate ?? new Date()));
      setEnd(toLocalDateTimeInputValue(initial?.endDate ?? new Date(Date.now() + 60 * 60 * 1000)));
      setColor(initial?.color ?? COLOR_PRESETS[0]);
      setCategory(initial?.category ?? '');
      setError('');
    }
  }, [isOpen, initial]);

  const isValid = useMemo(() => {
    if (!title || title.length > 100) return false;
    if (description && description.length > 500) return false;
    const s = fromLocalDateTimeInputValue(start);
    const e = fromLocalDateTimeInputValue(end);
    return e.getTime() > s.getTime();
  }, [title, description, start, end]);

  const handleSave = () => {
    if (!isValid) {
      setError('Please fix validation errors before saving.');
      return;
    }
    const payload: Omit<CalendarEvent, 'id'> = {
      title,
      description: description || undefined,
      startDate: fromLocalDateTimeInputValue(start),
      endDate: fromLocalDateTimeInputValue(end),
      color,
      category: category || undefined
    };
    onSave(payload);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} ariaLabel={mode === 'create' ? 'Add Event' : 'Edit Event'}>
      <div className="p-4">
        <h2 id="modal-title" className="text-lg font-semibold mb-3">{mode === 'create' ? 'Add Event' : 'Edit Event'}</h2>
        <div id="modal-description" className="sr-only">{mode === 'create' ? 'Create a new event' : 'Update event details'}</div>

        <div className="space-y-3">
          <label className="block">
            <span className="text-sm text-neutral-700">Title</span>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={100}
              required
              className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600"
            />
          </label>

          <label className="block">
            <span className="text-sm text-neutral-700">Description</span>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              maxLength={500}
              rows={3}
              className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm text-neutral-700">Start</span>
              <input
                type="datetime-local"
                value={start}
                onChange={e => setStart(e.target.value)}
                className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600"
              />
            </label>
            <label className="block">
              <span className="text-sm text-neutral-700">End</span>
              <input
                type="datetime-local"
                value={end}
                onChange={e => setEnd(e.target.value)}
                className="mt-1 block w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-600"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-sm text-neutral-700">Color</span>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Event color">
                {COLOR_PRESETS.map(c => (
                  <button
                    key={c}
                    aria-label={`Choose color ${c}`}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-6 h-6 rounded-full border ${color === c ? 'ring-2 ring-primary-600' : ''}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </label>
            <label className="block">
              <span className="text-sm text-neutral-700">Category</span>
              <Select value={category} onChange={e => setCategory(e.target.value)} className="mt-1">
                <option value="">None</option>
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </label>
          </div>

          {!isValid && (
            <div className="text-sm text-error-500">{error || 'Title is required (max 100). End must be after start. Description max 500.'}</div>
          )}

          <div className="flex items-center justify-between pt-2">
            {mode === 'edit' && onDelete && (
              <Button type="button" variant="outline" onClick={onDelete} className="border-error-500 text-error-500">Delete</Button>
            )}
            <div className="ml-auto flex gap-2">
              <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
              <Button type="button" onClick={handleSave} disabled={!isValid}>Save</Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
