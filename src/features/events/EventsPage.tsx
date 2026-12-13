import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clapperboard,
  Flame,
  Laptop,
  MapPin,
  Music,
  Sparkles,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { ApiRequestError } from '../../api/client';
import { listEvents, searchEvents } from '../../api/events';
import type { EventCategory, EventResponse, EventSearchParams } from '../../api/types';
import { ErrorBanner } from '../../components/ErrorBanner';
import { StatusBadge } from '../../components/StatusBadge';
import { formatCurrency, formatDateTime } from '../../utils/format';
import { BookTicketModal } from './BookTicketModal';
import { EventFilters } from './EventFilters';

const CATEGORY_ARTWORK: Record<
  EventCategory,
  {
    fill: string;
    stroke: string;
    bg: string;
    icon: typeof Music;
  }
> = {
  CONCERT: {
    fill: '#E4F3BD',
    stroke: '#A3C956',
    bg: 'bg-[#F8FCEB]',
    icon: Music,
  },
  CONFERENCE: {
    fill: '#CBEBF2',
    stroke: '#7AC2D3',
    bg: 'bg-[#F1FAFC]',
    icon: Laptop,
  },
  SPORTS: {
    fill: '#FCE7B2',
    stroke: '#D9A74A',
    bg: 'bg-[#FEF9EC]',
    icon: Trophy,
  },
  THEATRE: {
    fill: '#D3EFE0',
    stroke: '#6FB892',
    bg: 'bg-[#F2FBF6]',
    icon: Clapperboard,
  },
};

const QUICK_CATEGORIES: Array<{
  label: string;
  value: EventCategory | '';
  icon: typeof Sparkles;
}> = [
  { label: 'All Events', value: '', icon: Sparkles },
  { label: 'Concerts', value: 'CONCERT', icon: Music },
  { label: 'Conferences', value: 'CONFERENCE', icon: Laptop },
  { label: 'Sports', value: 'SPORTS', icon: Trophy },
  { label: 'Theatre', value: 'THEATRE', icon: Clapperboard },
];

function EventGeometricArt({ category }: { category: EventCategory }) {
  const art = CATEGORY_ARTWORK[category];
  const Icon = art.icon;

  return (
    <div className={`relative h-40 w-full overflow-hidden border-b border-[#EAE3D5] ${art.bg}`}>
      {/* Incubyte-inspired 2x4 petal / quarter-circle tile SVG */}
      <svg
        viewBox="0 0 360 160"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <g stroke={art.stroke} strokeWidth="1" strokeOpacity="0.65">
          {/* Top row */}
          <path d="M0 0 H90 V90 C40 90 0 50 0 0 Z" fill={art.fill} fillOpacity="0.7" />
          <path d="M90 90 V0 H180 C180 50 140 90 90 90 Z" fill={art.fill} fillOpacity="0.45" />
          <path d="M180 0 H270 V90 C220 90 180 50 180 0 Z" fill={art.fill} fillOpacity="0.85" />
          <path d="M270 90 V0 H360 C360 50 320 90 270 90 Z" fill={art.fill} fillOpacity="0.55" />
          {/* Bottom row */}
          <path d="M0 160 V90 H90 C90 130 50 160 0 160 Z" fill={art.fill} fillOpacity="0.45" />
          <path d="M90 90 H180 V160 C130 160 90 130 90 90 Z" fill={art.fill} fillOpacity="0.8" />
          <path d="M180 160 V90 H270 C270 130 230 160 180 160 Z" fill={art.fill} fillOpacity="0.5" />
          <path d="M270 90 H360 V160 C310 160 270 130 270 90 Z" fill={art.fill} fillOpacity="0.85" />
        </g>
      </svg>

      {/* Center-right Sculpted Icon Medallion */}
      <div className="absolute bottom-4 right-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/80 bg-[#063B2F] text-[#C8F35B] shadow-md transition-transform duration-300 group-hover:scale-105">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
    </div>
  );
}

export function EventsPage() {
  const [events, setEvents] = useState<EventResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);
  const [activeFilters, setActiveFilters] = useState<EventSearchParams>({});
  const [bookingEvent, setBookingEvent] = useState<EventResponse | null>(null);

  const loadEvents = useCallback(async (filters: EventSearchParams) => {
    setLoading(true);
    setError(null);
    try {
      const hasFilters = Object.values(filters).some(
        (v) => v !== undefined && v !== '',
      );
      const data = hasFilters ? await searchEvents(filters) : await listEvents();
      setEvents(data);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Failed to load upcoming events.' });
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents(activeFilters);
  }, [loadEvents, activeFilters]);

  function handleSearch(params: EventSearchParams) {
    setActiveFilters(params);
  }

  function handleReset() {
    setActiveFilters({});
  }

  function handleQuickCategory(category: EventCategory | '') {
    setActiveFilters((prev) => ({
      ...prev,
      category: category || undefined,
    }));
  }

  const totalAvailableSeats = useMemo(
    () => events.reduce((acc, ev) => acc + Math.max(0, ev.seatsAvailable), 0),
    [events],
  );

  return (
    <div className="relative min-h-[calc(100vh-11rem)] bg-[#F4EFE6] bg-beige-grid pb-16 text-[#102A22]">
      {/* Centered Editorial Title & Quick Bar */}
      <section className="border-b border-[#D7E6DC] bg-[#EAF7EE]/80 px-4 pb-8 pt-9 sm:px-6">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="animate-fade-slide-up space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#C4E3CF] bg-white px-3.5 py-1 text-xs font-bold text-[#063B2F]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#127A5A]" />
                <span>Live Ticket Discovery</span>
              </div>
              <h1 className="font-editorial text-4xl font-semibold tracking-tight text-[#063B2F] sm:text-5xl">
                Upcoming Events
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-[#255748]">
                Discover concerts, conferences, sports, and theatre shows and reserve your seats
                before they sell out.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-3 rounded-2xl border border-[#D4E6DA] bg-white px-4 py-2.5 shadow-xs">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF7EE] text-[#063B2F]">
                  <Ticket className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-[#5A7269]">Events</p>
                  <p className="font-mono text-base font-bold text-[#063B2F]">{events.length}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-[#D4E6DA] bg-white px-4 py-2.5 shadow-xs">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EAF7EE] text-[#127A5A]">
                  <Users className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-[#5A7269]">Open Seats</p>
                  <p className="font-mono text-base font-bold text-[#127A5A]">
                    {totalAvailableSeats}
                  </p>
                </div>
              </div>
              <Link
                to="/bookings"
                className="inline-flex items-center gap-2 rounded-full border border-[#063B2F]/20 bg-white px-4 py-2.5 text-xs font-semibold text-[#063B2F] shadow-xs transition hover:bg-[#063B2F] hover:text-white"
              >
                <CalendarCheck className="h-4 w-4 text-[#127A5A]" aria-hidden="true" />
                <span>My Bookings</span>
              </Link>
            </div>
          </div>

          {/* Quick Category Pills */}
          <div className="mt-6 flex flex-wrap gap-2">
            {QUICK_CATEGORIES.map((pill) => {
              const Icon = pill.icon;
              const active = (activeFilters.category ?? '') === pill.value;
              return (
                <button
                  key={pill.label}
                  type="button"
                  onClick={() => handleQuickCategory(pill.value)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-[#063B2F] text-[#C8F35B] shadow-md shadow-[#063B2F]/20'
                      : 'border border-[#D4E6DA] bg-white text-[#255748] shadow-xs hover:border-[#063B2F]/35 hover:text-[#063B2F]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{pill.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Search Console & Architectural Petal Event Cards */}
      <div className="mx-auto max-w-7xl space-y-8 px-4 pt-7 sm:px-6">
        <EventFilters
          onSearch={handleSearch}
          onReset={handleReset}
          selectedCategory={activeFilters.category ?? ''}
          loading={loading}
        />

        <ErrorBanner message={error?.message} requestId={error?.requestId} />

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading events">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-96 animate-pulse rounded-[28px] border border-[#DDD5C7] bg-white p-6"
              >
                <div className="h-32 rounded-2xl bg-[#EAF7EE]" />
                <div className="mt-5 h-6 w-3/4 rounded-lg bg-[#E8E0D1]" />
                <div className="mt-3 h-4 w-1/2 rounded-lg bg-[#EFE9DC]" />
                <div className="mt-12 h-10 w-full rounded-full bg-[#EFE9DC]" />
              </div>
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-[#C7BEAE] bg-white py-16 text-center shadow-xs">
            <Ticket className="mx-auto h-10 w-10 text-[#5A7269]" aria-hidden="true" />
            <p className="mt-3 text-base font-bold text-[#063B2F]">
              No upcoming events match your filters
            </p>
            <p className="mt-1 text-xs text-[#4C665D]">
              Try clearing your search filters or check back later for newly listed events.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((ev) => {
              const isPast = new Date(ev.startsAt).getTime() <= Date.now();
              const isSoldOut = ev.seatsAvailable <= 0;
              const isLowSeats = !isPast && !isSoldOut && ev.seatsAvailable <= 10;
              const disabled = isPast || isSoldOut;
              const buttonLabel = isPast ? 'Started' : isSoldOut ? 'Sold Out' : 'Book';

              return (
                <article
                  key={ev.id}
                  className="group flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#D4E2D7] bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#063B2F]/35 hover:shadow-xl hover:shadow-[#063B2F]/10"
                >
                  <div>
                    {/* Geometric Botanical Artwork Header */}
                    <div className="relative">
                      <EventGeometricArt category={ev.category} />
                      <div className="absolute left-4 top-4 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full border border-[#D4E2D7] bg-white/95 px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#063B2F] shadow-xs">
                          {ev.eventCode}
                        </span>
                        <StatusBadge value={ev.category} />
                        {isLowSeats && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50/95 px-2.5 py-0.5 text-[10px] font-bold text-amber-800">
                            <Flame className="h-3 w-3" aria-hidden="true" />
                            Low seats
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Card Editorial Body */}
                    <div className="p-6 pb-4">
                      <h2 className="font-editorial text-2xl font-semibold tracking-tight text-[#063B2F] transition-colors group-hover:text-[#127A5A]">
                        {ev.name}
                      </h2>

                      {/* Clean Hairline Rows (like reference middle card) */}
                      <div className="mt-4 divide-y divide-[#EAE3D5] border-t border-[#EAE3D5] text-xs text-[#376153]">
                        <div className="flex items-center gap-2.5 py-2.5">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#127A5A]" aria-hidden="true" />
                          <span className="truncate font-medium">{ev.venue}</span>
                        </div>
                        <div className="flex items-center gap-2.5 py-2.5">
                          <Calendar className="h-3.5 w-3.5 shrink-0 text-[#127A5A]" aria-hidden="true" />
                          <span className="font-medium">{formatDateTime(ev.startsAt)}</span>
                        </div>
                        <div className="flex items-center justify-between py-2.5">
                          <span className="inline-flex items-center gap-2 font-medium">
                            <CheckCircle2
                              className={`h-3.5 w-3.5 shrink-0 ${
                                isSoldOut ? 'text-rose-500' : 'text-[#127A5A]'
                              }`}
                              aria-hidden="true"
                            />
                            <span className={isSoldOut ? 'text-rose-600' : 'text-[#063B2F]'}>
                              {ev.seatsAvailable} seat{ev.seatsAvailable === 1 ? '' : 's'} left
                            </span>
                          </span>
                          <span className="font-mono text-sm font-extrabold text-[#063B2F]">
                            {formatCurrency(ev.price)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Action Footer with Signature Lime Arrow Circle */}
                  <div className="flex items-center justify-between border-t border-[#EAE3D5] bg-[#FAF7F0]/70 px-6 py-4">
                    <span className="text-xs font-semibold text-[#376153]">
                      {disabled ? 'Unavailable' : 'Reserve seats'}
                    </span>

                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => setBookingEvent(ev)}
                      className="group/btn inline-flex items-center gap-2 rounded-full bg-[#063B2F] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#084D3E] disabled:cursor-not-allowed disabled:bg-[#EAE3D5] disabled:text-[#7D8C86] disabled:shadow-none"
                    >
                      <span>{buttonLabel}</span>
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-200 ${
                          disabled
                            ? 'bg-white/60 text-[#7D8C86]'
                            : 'bg-[#C8F35B] text-[#063B2F] group-hover/btn:translate-x-0.5'
                        }`}
                      >
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {bookingEvent && (
        <BookTicketModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onBooked={() => loadEvents(activeFilters)}
        />
      )}
    </div>
  );
}
