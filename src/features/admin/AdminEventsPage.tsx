import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, PlusCircle, Trash2 } from 'lucide-react';
import { ApiRequestError } from '../../api/client';
import {
  addEventSeats,
  createEvent,
  deleteEvent,
  listEvents,
  updateEvent,
} from '../../api/events';
import type { EventRequest, EventResponse } from '../../api/types';
import { ErrorBanner } from '../../components/ErrorBanner';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { EventForm } from './EventForm';

export function AdminEventsPage() {
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventResponse | null>(null);

  const [addSeatsEvent, setAddSeatsEvent] = useState<EventResponse | null>(null);
  const [seatsToAdd, setSeatsToAdd] = useState('10');
  const [seatsSubmitting, setSeatsSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<EventResponse | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listEvents();
      setEvents(data);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Failed to load events.' });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  async function handleSaveEvent(payload: EventRequest) {
    if (editingEvent) {
      const updated = await updateEvent(editingEvent.id, payload);
      setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
    } else {
      const created = await createEvent(payload);
      setEvents((prev) => [...prev, created]);
    }
    setFormOpen(false);
    setEditingEvent(null);
  }

  async function handleAddSeatsSubmit(e: FormEvent) {
    e.preventDefault();
    if (!addSeatsEvent) return;
    setError(null);

    const parsed = Number(seatsToAdd);
    if (seatsToAdd.trim() === '' || !Number.isInteger(parsed) || parsed < 1) {
      setError({ message: 'Seats to add must be a whole integer of at least 1.' });
      return;
    }

    setSeatsSubmitting(true);
    try {
      const updated = await addEventSeats(addSeatsEvent.id, { seats: parsed });
      setEvents((prev) => prev.map((ev) => (ev.id === updated.id ? updated : ev)));
      setAddSeatsEvent(null);
      setSeatsToAdd('10');
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Unable to add seats right now.' });
      }
    } finally {
      setSeatsSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setError(null);
    setDeleting(true);
    try {
      await deleteEvent(deleteTarget.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        const msg =
          err.status === 409
            ? 'This event cannot be deleted because it already has existing bookings.'
            : err.message;
        setError({ message: msg, requestId: err.requestId });
      } else {
        setError({ message: 'Failed to delete event.' });
      }
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-11rem)] bg-[#F4EFE6] bg-beige-grid">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#063B2F] sm:text-4xl">
              Admin Console
            </h1>
            <p className="mt-1 text-sm text-[#376153]">
              Create, edit, allocate additional seats, or remove upcoming events.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingEvent(null);
              setFormOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F] px-5 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-[#084D3E]"
          >
            <Plus className="h-4 w-4 text-[#C8F35B]" />
            Create Event
          </button>
        </div>

        <ErrorBanner
          message={error?.message}
          requestId={error?.requestId}
          onDismiss={() => setError(null)}
        />

        {loading ? (
          <div className="space-y-3" aria-label="Loading admin events">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-20 animate-pulse rounded-3xl border border-[#DDD5C7] bg-[#FCFBF8]" />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-[#C7BEAE] bg-[#FCFBF8] py-12 text-center">
            <p className="text-sm font-semibold text-[#063B2F]">No upcoming events found</p>
            <p className="mt-1 text-xs text-[#4C665D]">Click Create Event to add your first listing.</p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-[#DDD5C7] bg-[#FCFBF8] shadow-sm">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-[#EAE3D5] text-left text-sm">
                <thead className="bg-[#EAF7EE]/70 text-xs font-bold uppercase tracking-wider text-[#063B2F]">
                  <tr>
                    <th className="px-4 py-3.5">Event</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Starts At</th>
                    <th className="px-4 py-3.5">Price</th>
                    <th className="px-4 py-3.5">Seats</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE3D5]">
                  {events.map((ev) => (
                    <tr key={ev.id} className="hover:bg-[#F4EFE6]/60">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#063B2F]">{ev.name}</p>
                        <p className="font-mono text-xs text-[#5A7269]">
                          {ev.eventCode} · {ev.venue}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge value={ev.category} />
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#376153]">
                        {formatDateTime(ev.startsAt)}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-[#063B2F]">
                        {formatCurrency(ev.price)}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold text-[#127A5A]">
                        {ev.seatsAvailable} seats
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setAddSeatsEvent(ev);
                              setSeatsToAdd('10');
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-[#DDD5C7] bg-white px-3 py-1.5 text-xs font-semibold text-[#063B2F] hover:bg-[#EAF7EE]"
                          >
                            <PlusCircle className="h-3.5 w-3.5 text-[#127A5A]" />
                            Add Seats
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEvent(ev);
                              setFormOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-full border border-[#DDD5C7] bg-white px-3 py-1.5 text-xs font-semibold text-[#063B2F] hover:bg-[#F4EFE6]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(ev)}
                            className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {formOpen && (
          <EventForm
            initialEvent={editingEvent}
            onSubmit={handleSaveEvent}
            onClose={() => {
              setFormOpen(false);
              setEditingEvent(null);
            }}
          />
        )}

        {addSeatsEvent && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#063B2F]/55 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-seats-title"
          >
            <form
              onSubmit={handleAddSeatsSubmit}
              className="w-full max-w-sm space-y-4 rounded-3xl border border-[#DDD5C7] bg-[#FCFBF8] p-6 shadow-2xl"
            >
              <h2 id="add-seats-title" className="font-editorial text-xl font-semibold text-[#063B2F]">
                Add Seats — {addSeatsEvent.name}
              </h2>
              <p className="text-xs text-[#376153]">
                Current available seats: <strong>{addSeatsEvent.seatsAvailable}</strong>
              </p>
              <div>
                <label htmlFor="seats-to-add" className="mb-1 block text-xs font-semibold text-[#1E4438]">
                  Seats to Add
                </label>
                <input
                  id="seats-to-add"
                  type="number"
                  min={1}
                  step={1}
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD5C7] bg-white px-3 py-2 text-sm focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddSeatsEvent(null)}
                  className="rounded-full border border-[#DDD5C7] bg-white px-4 py-2 text-xs font-semibold text-[#063B2F]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={seatsSubmitting}
                  className="rounded-full bg-[#063B2F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#084D3E] disabled:opacity-60"
                >
                  {seatsSubmitting ? 'Updating...' : 'Confirm Add Seats'}
                </button>
              </div>
            </form>
          </div>
        )}

        {deleteTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#063B2F]/55 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-event-title"
          >
            <div className="w-full max-w-sm space-y-4 rounded-3xl border border-[#DDD5C7] bg-[#FCFBF8] p-6 shadow-2xl">
              <h2 id="delete-event-title" className="font-editorial text-xl font-semibold text-[#063B2F]">
                Delete Event?
              </h2>
              <p className="text-xs text-[#376153]">
                Are you sure you want to delete <strong>{deleteTarget.name}</strong> (
                <code className="font-mono">{deleteTarget.eventCode}</code>)? Events with existing
                bookings cannot be deleted.
              </p>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeleteTarget(null)}
                  className="rounded-full border border-[#DDD5C7] bg-white px-4 py-2 text-xs font-semibold text-[#063B2F]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
                >
                  {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
