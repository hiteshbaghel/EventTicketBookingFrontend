import { useState, type FormEvent } from 'react';
import { Calendar, CheckCircle2, MapPin, Minus, Plus, Sparkles, Ticket, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { bookEvent } from '../../api/bookings';
import { ApiRequestError } from '../../api/client';
import type { BookingResponse, EventResponse } from '../../api/types';
import { ErrorBanner } from '../../components/ErrorBanner';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDateTime } from '../../utils/format';

interface BookTicketModalProps {
  event: EventResponse;
  onClose: () => void;
  onBooked: () => void;
}

export function BookTicketModal({ event, onClose, onBooked }: BookTicketModalProps) {
  const [ticketsInput, setTicketsInput] = useState('1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);
  const [confirmed, setConfirmed] = useState<BookingResponse | null>(null);

  const parsedTickets = Number(ticketsInput);
  const isValidWholeNumber =
    ticketsInput.trim() !== '' &&
    Number.isInteger(parsedTickets) &&
    parsedTickets >= 1;
  const estimatedTotal = isValidWholeNumber ? parsedTickets * event.price : 0;

  function stepTickets(delta: number) {
    const base = isValidWholeNumber ? parsedTickets : 1;
    const next = Math.min(Math.max(1, base + delta), event.seatsAvailable);
    setTicketsInput(String(next));
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!isValidWholeNumber) {
      setError({ message: 'Ticket count must be a whole number of at least 1.' });
      return;
    }
    if (parsedTickets > event.seatsAvailable) {
      setError({
        message: `Only ${event.seatsAvailable} seat(s) available for this event.`,
      });
      return;
    }

    setSubmitting(true);
    try {
      const booking = await bookEvent(event.id, { tickets: parsedTickets });
      setConfirmed(booking);
      onBooked();
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Failed to complete booking. Please try again.' });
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
      aria-labelledby="book-modal-title"
    >
      <div className="animate-auth-enter w-full max-w-md overflow-hidden rounded-[28px] border border-[#DDD5C7] bg-[#FCFBF8] text-[#102A22] shadow-2xl">
        {/* Mint-Beige Header */}
        <div className="border-b border-[#DCEAE1] bg-[#EAF7EE] px-6 py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="rounded-lg border border-[#C4E3CF] bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#063B2F]">
                  {event.eventCode}
                </span>
                <StatusBadge value={event.category} />
              </div>
              <h2 id="book-modal-title" className="font-editorial text-xl font-semibold text-[#063B2F]">
                {confirmed ? 'Booking Confirmed' : `Book Tickets — ${event.name}`}
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#376153]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#127A5A]" aria-hidden="true" />
                  {event.venue}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[#127A5A]" aria-hidden="true" />
                  {formatDateTime(event.startsAt)}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-full border border-[#C4E3CF] bg-white p-1.5 text-[#376153] transition hover:bg-[#F4EFE6] hover:text-[#063B2F]"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {confirmed ? (
            <div className="space-y-5">
              <div className="flex items-start gap-3 rounded-2xl border border-[#B6E2C5] bg-[#EAF7EE] p-4 text-sm text-[#063B2F]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#127A5A]" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="font-semibold">
                    Reserved {confirmed.tickets} ticket(s) for {confirmed.eventName}
                  </p>
                  <p className="text-xs text-[#255748]">
                    Booking #{confirmed.id} · Total Paid: {formatCurrency(confirmed.totalPrice)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[#DDD5C7] bg-white px-4 py-2 text-xs font-semibold text-[#063B2F] hover:bg-[#F4EFE6]"
                >
                  Back to Events
                </button>
                <Link
                  to="/bookings"
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F] px-5 py-2 text-xs font-semibold text-white shadow-md hover:bg-[#084D3E]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                  View My Bookings
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <ErrorBanner message={error?.message} requestId={error?.requestId} />

              <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#E2DACB] bg-[#F4EFE6]/70 p-4 text-xs">
                <div>
                  <span className="text-[#5A7269]">Price per ticket</span>
                  <p className="mt-0.5 font-mono text-base font-bold text-[#063B2F]">
                    {formatCurrency(event.price)}
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-[#5A7269]">Seats available</span>
                  <p className="mt-0.5 font-mono text-base font-bold text-[#127A5A]">
                    {event.seatsAvailable}
                  </p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-ticket-count"
                  className="mb-2 block text-xs font-semibold text-[#1E4438]"
                >
                  Number of Tickets
                </label>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => stepTickets(-1)}
                    aria-label="Decrease tickets"
                    className="rounded-2xl border border-[#DDD5C7] bg-[#F4EFE6] p-2.5 text-[#063B2F] transition hover:bg-[#EAF7EE]"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="booking-ticket-count"
                    type="number"
                    min={1}
                    max={event.seatsAvailable}
                    step={1}
                    value={ticketsInput}
                    onChange={(e) => setTicketsInput(e.target.value)}
                    className="w-full rounded-2xl border border-[#DDD5C7] bg-white px-3 py-2 text-center font-mono text-base font-bold text-[#063B2F] focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10"
                  />
                  <button
                    type="button"
                    onClick={() => stepTickets(1)}
                    aria-label="Increase tickets"
                    className="rounded-2xl border border-[#DDD5C7] bg-[#F4EFE6] p-2.5 text-[#063B2F] transition hover:bg-[#EAF7EE]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-dashed border-[#B6E2C5] bg-[#EAF7EE] px-4 py-3.5 text-sm">
                <span className="inline-flex items-center gap-2 font-semibold text-[#063B2F]">
                  <Ticket className="h-4 w-4 text-[#127A5A]" aria-hidden="true" />
                  Estimated Total
                </span>
                <span className="font-mono text-lg font-extrabold text-[#063B2F]">
                  {formatCurrency(estimatedTotal)}
                </span>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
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
                  className="rounded-full bg-[#063B2F] px-5 py-2 text-xs font-semibold text-white shadow-md transition hover:bg-[#084D3E] disabled:opacity-60"
                >
                  {submitting ? 'Booking...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
