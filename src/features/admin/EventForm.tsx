import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import { ApiRequestError } from '../../api/client';
import type { EventCategory, EventRequest, EventResponse } from '../../api/types';
import { ErrorBanner } from '../../components/ErrorBanner';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../../utils/format';

interface EventFormProps {
  initialEvent?: EventResponse | null;
  onSubmit: (payload: EventRequest) => Promise<void>;
  onClose: () => void;
}

const CATEGORIES: EventCategory[] = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'];

export function EventForm({ initialEvent, onSubmit, onClose }: EventFormProps) {
  const [eventCode, setEventCode] = useState(initialEvent?.eventCode ?? '');
  const [name, setName] = useState(initialEvent?.name ?? '');
  const [venue, setVenue] = useState(initialEvent?.venue ?? '');
  const [category, setCategory] = useState<EventCategory>(initialEvent?.category ?? 'CONCERT');
  const [startsAtLocal, setStartsAtLocal] = useState(
    initialEvent ? toDateTimeLocalValue(initialEvent.startsAt) : '',
  );
  const [priceInput, setPriceInput] = useState(
    initialEvent ? String(initialEvent.price) : '0',
  );
  const [seatsInput, setSeatsInput] = useState(
    initialEvent ? String(initialEvent.seatsAvailable) : '0',
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const code = eventCode.trim();
    const trimmedName = name.trim();
    const trimmedVenue = venue.trim();
    const startsAtIso = fromDateTimeLocalValue(startsAtLocal);
    const parsedPrice = Number(priceInput);
    const parsedSeats = Number(seatsInput);

    if (!code || code.length > 30) {
      setError({ message: 'Event code is required (max 30 characters).' });
      return;
    }
    if (!trimmedName || trimmedName.length > 150) {
      setError({ message: 'Event name is required (max 150 characters).' });
      return;
    }
    if (!trimmedVenue || trimmedVenue.length > 150) {
      setError({ message: 'Venue is required (max 150 characters).' });
      return;
    }
    if (!startsAtIso) {
      setError({ message: 'A valid start date & time is required.' });
      return;
    }
    if (priceInput.trim() === '' || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError({ message: 'Price must be 0.00 or greater.' });
      return;
    }
    if (
      seatsInput.trim() === '' ||
      !Number.isInteger(parsedSeats) ||
      parsedSeats < 0
    ) {
      setError({ message: 'Seats available must be a whole integer of 0 or greater.' });
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        eventCode: code,
        name: trimmedName,
        venue: trimmedVenue,
        category,
        startsAt: startsAtIso,
        price: parsedPrice,
        seatsAvailable: parsedSeats,
      });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Failed to save event.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#063B2F]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-form-title"
    >
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-[28px] border border-[#DDD5C7] bg-[#FCFBF8] p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EAE3D5] pb-3">
          <h2 id="event-form-title" className="font-editorial text-xl font-semibold text-[#063B2F]">
            {initialEvent ? `Edit Event — ${initialEvent.eventCode}` : 'Create New Event'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close event form"
            className="rounded-full p-1.5 text-[#5A7269] hover:bg-[#F4EFE6] hover:text-[#063B2F]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
          <ErrorBanner message={error?.message} requestId={error?.requestId} />

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="event-code" className="mb-1 block text-xs font-medium text-slate-700">
                Event Code
              </label>
              <input
                id="event-code"
                type="text"
                maxLength={30}
                value={eventCode}
                onChange={(e) => setEventCode(e.target.value)}
                placeholder="ROCK-2030"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="event-category" className="mb-1 block text-xs font-medium text-slate-700">
                Category
              </label>
              <select
                id="event-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as EventCategory)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="event-name" className="mb-1 block text-xs font-medium text-slate-700">
              Event Name
            </label>
            <input
              id="event-name"
              type="text"
              maxLength={150}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Rock Night Live"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="event-venue" className="mb-1 block text-xs font-medium text-slate-700">
              Venue
            </label>
            <input
              id="event-venue"
              type="text"
              maxLength={150}
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Mumbai Arena"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="event-starts-at" className="mb-1 block text-xs font-medium text-slate-700">
              Starts At (Local Time)
            </label>
            <input
              id="event-starts-at"
              type="datetime-local"
              value={startsAtLocal}
              onChange={(e) => setStartsAtLocal(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="event-price" className="mb-1 block text-xs font-medium text-slate-700">
                Ticket Price
              </label>
              <input
                id="event-price"
                type="number"
                min="0"
                step="0.01"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="event-seats" className="mb-1 block text-xs font-medium text-slate-700">
                Seats Available
              </label>
              <input
                id="event-seats"
                type="number"
                min="0"
                step="1"
                value={seatsInput}
                onChange={(e) => setSeatsInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#EAE3D5] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#DDD5C7] bg-white px-4 py-2 text-xs font-semibold text-[#063B2F] hover:bg-[#F4EFE6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#063B2F] px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#084D3E] disabled:opacity-60"
            >
              {submitting ? 'Saving...' : 'Save Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
