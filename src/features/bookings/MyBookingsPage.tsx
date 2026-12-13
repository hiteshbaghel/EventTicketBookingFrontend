import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  Loader2,
  Receipt,
  Ticket,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cancelBooking, getMyBookings } from '../../api/bookings';
import { ApiRequestError } from '../../api/client';
import type { BookingResponse, BookingStatus } from '../../api/types';
import { ErrorBanner } from '../../components/ErrorBanner';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDateTime } from '../../utils/format';

type BookingFilter = 'ALL' | BookingStatus;

export function MyBookingsPage() {
  const [bookings, setBookings] = useState<BookingResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [filter, setFilter] = useState<BookingFilter>('ALL');
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyBookings();
      setBookings(data);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Failed to load your bookings.' });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function handleCancel(bookingId: number) {
    setError(null);
    setCancellingId(bookingId);
    try {
      const updated = await cancelBooking(bookingId);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Unable to cancel this booking right now.' });
      }
    } finally {
      setCancellingId(null);
    }
  }

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'CONFIRMED');
    const cancelled = bookings.filter((b) => b.status === 'CANCELLED');
    const activeSpend = confirmed.reduce((sum, b) => sum + b.totalPrice, 0);
    return {
      total: bookings.length,
      confirmedCount: confirmed.length,
      cancelledCount: cancelled.length,
      activeSpend,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    if (filter === 'ALL') return bookings;
    return bookings.filter((b) => b.status === filter);
  }, [bookings, filter]);

  return (
    <div className="min-h-[calc(100vh-11rem)] bg-[#F4EFE6] bg-beige-grid pb-16 text-[#102A22]">
      <div className="mx-auto max-w-6xl space-y-7 px-4 py-8 sm:px-6">
        {/* Forest Green Summary Hero Banner */}
        <section className="animate-fade-slide-up rounded-[32px] bg-[#063B2F] p-6 text-white shadow-xl shadow-[#063B2F]/15 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C8F35B]/30 bg-[#C8F35B]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#C8F35B]">
                <Receipt className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reservation Wallet</span>
              </div>
              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#FAF7F0] sm:text-4xl">
                My Bookings
              </h1>
              <p className="max-w-lg text-xs leading-relaxed text-[#C2D8CC] sm:text-sm">
                View your confirmed passes, track snapshotted ticket totals, and cancel
                reservations before an event begins.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur">
                <p className="text-[11px] text-[#B5CEC1]">Confirmed</p>
                <p className="font-mono text-lg font-bold text-[#C8F35B]">
                  {stats.confirmedCount}
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 backdrop-blur">
                <p className="text-[11px] text-[#B5CEC1]">Active Spend</p>
                <p className="font-mono text-lg font-bold text-white">
                  {formatCurrency(stats.activeSpend)}
                </p>
              </div>
              <Link
                to="/events"
                className="group inline-flex items-center gap-2 rounded-full bg-[#C8F35B] px-5 py-3 text-xs font-bold text-[#063B2F] shadow-md transition hover:bg-[#D5F77B]"
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Browse Events</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </section>

        {/* Filter Tabs */}
        {!loading && bookings.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Filter bookings by status"
              className="inline-flex rounded-full border border-[#DDD5C7] bg-[#FCFBF8] p-1 shadow-xs"
            >
              {(
                [
                  { id: 'ALL', label: `All (${stats.total})` },
                  { id: 'CONFIRMED', label: `Confirmed (${stats.confirmedCount})` },
                  { id: 'CANCELLED', label: `Cancelled (${stats.cancelledCount})` },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilter(tab.id)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#063B2F] text-[#C8F35B] shadow-xs'
                        : 'text-[#4C665D] hover:text-[#063B2F]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-medium text-[#5A7269]">
              Showing {filteredBookings.length} reservation{filteredBookings.length === 1 ? '' : 's'}
            </p>
          </div>
        )}

        <ErrorBanner
          message={error?.message}
          requestId={error?.requestId}
          onDismiss={() => setError(null)}
        />

        {loading ? (
          <div className="space-y-4" aria-label="Loading bookings">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-[28px] border border-[#DDD5C7] bg-[#FCFBF8] p-6"
              />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-[32px] border border-dashed border-[#C7BEAE] bg-[#FCFBF8] py-16 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF7EE] text-[#063B2F]">
              <Ticket className="h-6 w-6" aria-hidden="true" />
            </div>
            <p className="mt-3 text-base font-bold text-[#063B2F]">
              You haven&apos;t booked any tickets yet
            </p>
            <p className="mt-1 text-xs text-[#4C665D]">
              Discover upcoming concerts, conferences, sports, and theatre shows.
            </p>
            <Link
              to="/events"
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#063B2F] px-5 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#084D3E]"
            >
              <span>Explore Upcoming Events</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
            </Link>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="rounded-[28px] border border-[#DDD5C7] bg-[#FCFBF8] py-12 text-center">
            <p className="text-sm font-semibold text-[#063B2F]">
              No {filter.toLowerCase()} bookings found.
            </p>
            <button
              type="button"
              onClick={() => setFilter('ALL')}
              className="mt-3 rounded-full border border-[#DDD5C7] bg-[#F4EFE6] px-4 py-1.5 text-xs font-semibold text-[#063B2F] hover:bg-[#EAF7EE]"
            >
              Show All Bookings
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {filteredBookings.map((booking) => {
              const isConfirmed = booking.status === 'CONFIRMED';
              const isCancelling = cancellingId === booking.id;

              return (
                <article
                  key={booking.id}
                  className="group relative flex flex-col overflow-hidden rounded-[28px] border border-[#DDD5C7] bg-[#FCFBF8] shadow-md shadow-[#063B2F]/5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#063B2F]/35 hover:shadow-xl hover:shadow-[#063B2F]/10 sm:flex-row"
                >
                  {/* Left Status Edge Ribbon */}
                  <div
                    className={`h-1.5 w-full shrink-0 sm:h-auto sm:w-2.5 ${
                      isConfirmed
                        ? 'bg-gradient-to-b from-[#063B2F] to-[#127A5A]'
                        : 'bg-gradient-to-b from-rose-400 to-rose-500'
                    }`}
                  />

                  {/* Main Pass Section */}
                  <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                              isConfirmed
                                ? 'bg-[#063B2F] text-[#C8F35B]'
                                : 'bg-[#EAE3D5] text-[#5A7269]'
                            }`}
                          >
                            <Ticket className="h-4.5 w-4.5" aria-hidden="true" />
                          </span>
                          <span className="rounded-xl border border-[#DDD5C7] bg-[#F4EFE6] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#063B2F]">
                            {booking.eventCode}
                          </span>
                          <span className="font-mono text-[11px] font-medium text-[#6B7E77]">
                            #{booking.id}
                          </span>
                        </div>

                        <StatusBadge value={booking.status} />
                      </div>

                      <h2 className="font-editorial mt-4 text-2xl font-semibold tracking-tight text-[#063B2F]">
                        {booking.eventName}
                      </h2>
                    </div>

                    {/* Structured Info Strip */}
                    <div className="grid grid-cols-1 gap-2.5 rounded-2xl border border-[#EAE3D5] bg-[#F4EFE6]/70 p-3.5 text-xs sm:grid-cols-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#EAF7EE] text-[#063B2F]">
                          <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7E77]">
                            Quantity
                          </p>
                          <p className="font-bold text-[#063B2F]">
                            {booking.tickets} ticket{booking.tickets === 1 ? '' : 's'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-[#127A5A]">
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7E77]">
                            Booked At
                          </p>
                          <p className="font-semibold text-[#1E4438]">
                            {formatDateTime(booking.bookedAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                            booking.cancelledAt
                              ? 'bg-rose-50 text-rose-600'
                              : 'bg-[#EAF7EE] text-[#127A5A]'
                          }`}
                        >
                          {booking.cancelledAt ? (
                            <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#6B7E77]">
                            {booking.cancelledAt ? 'Cancelled At' : 'Pass Status'}
                          </p>
                          <p
                            className={`font-semibold ${
                              booking.cancelledAt ? 'text-rose-700' : 'text-[#127A5A]'
                            }`}
                          >
                            {booking.cancelledAt
                              ? formatDateTime(booking.cancelledAt)
                              : 'Active Entry Pass'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Perforated Ticket Stub with Top/Bottom Notches */}
                  <div
                    className={`relative flex flex-row items-center justify-between gap-4 border-t border-dashed border-[#D2C9B8] px-6 py-5 sm:w-60 sm:shrink-0 sm:flex-col sm:items-end sm:justify-between sm:border-l sm:border-t-0 sm:p-6 ${
                      isConfirmed ? 'bg-[#EAF7EE]/85' : 'bg-[#EFE9DC]/75'
                    }`}
                  >
                    {/* Semicircular Ticket Cutout Notches */}
                    <span
                      aria-hidden="true"
                      className="hidden h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#DDD5C7] bg-[#F4EFE6] sm:absolute sm:left-0 sm:top-0 sm:block"
                    />
                    <span
                      aria-hidden="true"
                      className="hidden h-5 w-5 -translate-x-1/2 translate-y-1/2 rounded-full border border-[#DDD5C7] bg-[#F4EFE6] sm:absolute sm:bottom-0 sm:left-0 sm:block"
                    />

                    {/* Subtle Decorative Stub Barcode Header */}
                    <div className="hidden w-full items-center justify-between border-b border-dashed border-[#C7DCCF] pb-3 sm:flex">
                      <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#5A7269]">
                        E-PASS
                      </span>
                      <div className="flex items-center gap-[2px]" aria-hidden="true">
                        {[3, 1, 2, 1, 3, 2, 1, 2, 1, 3].map((w, i) => (
                          <span
                            key={i}
                            className="inline-block h-3.5 rounded-xs bg-[#063B2F]/35"
                            style={{ width: `${w}px` }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="sm:w-full sm:text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#5A7269]">
                        Total Paid
                      </p>
                      <p className="mt-0.5 font-mono text-2xl font-extrabold tracking-tight text-[#063B2F]">
                        {formatCurrency(booking.totalPrice)}
                      </p>
                    </div>

                    {isConfirmed ? (
                      <button
                        type="button"
                        disabled={isCancelling}
                        onClick={() => handleCancel(booking.id)}
                        className="inline-flex w-auto items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-700 shadow-xs transition hover:border-rose-600 hover:bg-rose-600 hover:text-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-full"
                      >
                        {isCancelling ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{isCancelling ? 'Cancelling...' : 'Cancel Booking'}</span>
                      </button>
                    ) : (
                      <span className="inline-flex w-auto items-center justify-center gap-1.5 rounded-full border border-[#D4CCB9] bg-white/85 px-3.5 py-1.5 text-[11px] font-semibold text-[#4C665D] sm:w-full">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#127A5A]" aria-hidden="true" />
                        Seats Returned
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
