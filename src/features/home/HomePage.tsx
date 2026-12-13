import { useEffect } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Clapperboard,
  Laptop,
  MapPin,
  Music,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  Zap,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BotanicalPattern } from '../../components/BotanicalPattern';
import { AnimatedAuthCard } from '../auth/AnimatedAuthCard';
import { useAuth } from '../auth/AuthContext';

const HERO_PILLARS = [
  { icon: Ticket, label: 'Live seat inventory' },
  { icon: ShieldCheck, label: 'Instant confirmation' },
  { icon: CalendarCheck, label: 'Pre-start cancellation' },
];

const CATEGORIES = [
  {
    name: 'CONCERT',
    title: 'Live Concerts',
    description: 'Arena tours, indie sets, and festival stages with live seat tracking.',
    icon: Music,
    badgeClass: 'bg-[#EAF7EE] text-[#063B2F] border-[#C4E3CF]',
    iconClass: 'bg-[#063B2F] text-[#C8F35B]',
  },
  {
    name: 'CONFERENCE',
    title: 'Tech Conferences',
    description: 'Developer summits, workshops, and keynote passes reserved in seconds.',
    icon: Laptop,
    badgeClass: 'bg-[#F4EFE6] text-[#063B2F] border-[#DDD5C7]',
    iconClass: 'bg-[#063B2F] text-[#C8F35B]',
  },
  {
    name: 'SPORTS',
    title: 'Championship Sports',
    description: 'Stadium fixtures and derby matchday tickets with instant confirmation.',
    icon: Trophy,
    badgeClass: 'bg-[#EAF7EE] text-[#063B2F] border-[#C4E3CF]',
    iconClass: 'bg-[#063B2F] text-[#C8F35B]',
  },
  {
    name: 'THEATRE',
    title: 'Stage & Theatre',
    description: 'Premieres, plays, and classical performances at premier venues.',
    icon: Clapperboard,
    badgeClass: 'bg-[#F4EFE6] text-[#063B2F] border-[#DDD5C7]',
    iconClass: 'bg-[#063B2F] text-[#C8F35B]',
  },
];

const STEPS = [
  {
    number: '01',
    title: 'Create Account or Sign In',
    desc: 'Register in seconds or sign in with JWT-secured authentication.',
  },
  {
    number: '02',
    title: 'Filter & Lock Your Seats',
    desc: 'Search upcoming events by venue, category, date range, or price and pick whole-ticket counts.',
  },
  {
    number: '03',
    title: 'Manage or Cancel Anytime',
    desc: 'Access your confirmed passes in My Bookings or cancel prior to event start to release seats.',
  },
];

export function HomePage() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const { hash } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const target = document.getElementById(hash.slice(1));
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [hash]);

  return (
    <div className="bg-[#F4EFE6] text-[#102A22]">
      {/* Centered Mint-Sage Editorial Hero (Incubyte-Inspired) */}
      <section className="border-b border-[#D7E6DC] bg-[#EAF7EE] px-4 pb-14 pt-10 sm:px-6 lg:pb-16 lg:pt-14">
        <div className="animate-fade-slide-up mx-auto max-w-4xl text-center">
          <h1 className="font-editorial text-4xl font-semibold leading-[1.05] tracking-tight text-[#063B2F] sm:text-6xl lg:text-[64px]">
            Book unforgettable live
            <br />
            events in seconds.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-[#255748] sm:text-base">
            Our platform lets you discover upcoming concerts, conferences, sports, and theatre
            shows with real-time seat locks and instant pass management.
          </p>

          {/* Hairline Divider + 3 Centered Pillars */}
          <div className="mx-auto mt-8 max-w-2xl border-t border-[#C4DEC9] pt-5">
            <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-[#1E4D40]">
              {HERO_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <span key={pillar.label} className="inline-flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#063B2F] text-[#C8F35B]">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span>{pillar.label}</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* Centered Signature CTA Button */}
          <div className="mt-8 flex justify-center">
            {isAuthenticated ? (
              <Link to="/events" className="group inline-flex items-center gap-2">
                <span className="rounded-full bg-[#063B2F] px-7 py-3 text-sm font-semibold text-white shadow-md shadow-[#063B2F]/15 transition group-hover:bg-[#084D3E]">
                  Explore Upcoming Events
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C8F35B] text-[#063B2F] shadow-sm transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ) : (
              <a href="#auth-portal" className="group inline-flex items-center gap-2">
                <span className="rounded-full bg-[#063B2F] px-7 py-3 text-sm font-semibold text-white shadow-md shadow-[#063B2F]/15 transition group-hover:bg-[#084D3E]">
                  Book with ETB Tickets
                </span>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C8F35B] text-[#063B2F] shadow-sm transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Split Featured Pass + Interactive Auth Portal */}
      <section id="auth-portal" className="bg-beige-grid px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-[36px] bg-[#063B2F] p-5 shadow-2xl shadow-[#063B2F]/15 sm:p-8">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
            {/* Left Featured Ticket Preview + Botanical Pattern */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div className="flex flex-1 flex-col justify-between rounded-[28px] rounded-br-[68px] bg-[#EAF7EE] p-7 text-[#063B2F] sm:p-8">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#063B2F]">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    Featured Live Pass
                  </span>
                  <h2 className="font-editorial mt-3 text-3xl font-semibold leading-[1.12] text-[#063B2F]">
                    Your digital pass, locked in real time.
                  </h2>
                  <p className="mt-2 text-sm text-[#255748]">
                    Select whole-number tickets, preview exact total pricing, and cancel anytime
                    before the event starts.
                  </p>
                </div>

                {/* Floating Stylized Ticket Pass Preview */}
                <div className="animate-float-slow mt-6 rounded-2xl bg-white p-4 shadow-md ring-2 ring-[#C8F35B]">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dashed border-[#D6E6DC] pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#063B2F] text-[#C8F35B]">
                        <Ticket className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#127A5A]">
                          PASS · ROCK-2030
                        </p>
                        <p className="text-sm font-bold text-[#063B2F]">Rock Night Live Arena</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F8EE] px-2.5 py-0.5 text-[11px] font-bold text-[#063B2F]">
                      <CheckCircle2 className="h-3 w-3 text-[#127A5A]" aria-hidden="true" />
                      CONFIRMED
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#376153]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#127A5A]" aria-hidden="true" />
                      Mumbai Arena
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Zap className="h-3.5 w-3.5 text-[#127A5A]" aria-hidden="true" />
                      Instant lock
                    </span>
                    <span className="font-mono font-bold text-[#063B2F]">₹1,500.00 / ticket</span>
                  </div>
                </div>
              </div>

              <BotanicalPattern />
            </div>

            {/* Right Animated Login / Register or Welcome Card */}
            <div className="lg:col-span-6">
              {isAuthenticated && user ? (
                <div className="animate-auth-enter flex h-full flex-col justify-between rounded-[28px] rounded-tl-[48px] bg-[#FCFBF8] p-7 text-[#102A22] shadow-xl sm:p-9">
                  <div>
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#063B2F] text-[#C8F35B]">
                      <Sparkles className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <h2 className="font-editorial text-3xl font-semibold text-[#063B2F]">
                      Welcome back, {user.name || user.email}
                    </h2>
                    <p className="mt-2 text-sm text-[#376153]">
                      Signed in as <strong>{user.role}</strong>. Jump straight into upcoming
                      events or manage your ticket passes.
                    </p>
                  </div>

                  <div className="mt-7 space-y-3">
                    <Link
                      to="/events"
                      className="flex w-full items-center justify-between rounded-full bg-[#063B2F] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#084D3E]"
                    >
                      <span>Browse Upcoming Events</span>
                      <ArrowRight className="h-4 w-4 text-[#C8F35B]" aria-hidden="true" />
                    </Link>
                    <Link
                      to="/bookings"
                      className="flex w-full items-center justify-between rounded-full border border-[#DDD5C7] bg-white px-5 py-3 text-sm font-semibold text-[#063B2F] transition hover:bg-[#EAF7EE]"
                    >
                      <span className="inline-flex items-center gap-2">
                        <CalendarCheck className="h-4 w-4 text-[#127A5A]" aria-hidden="true" />
                        View My Bookings
                      </span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    {user.role === 'ADMIN' && (
                      <Link
                        to="/admin"
                        className="flex w-full items-center justify-between rounded-full border border-[#C4E3CF] bg-[#EAF7EE] px-5 py-3 text-sm font-semibold text-[#063B2F] transition hover:bg-[#D9F1E2]"
                      >
                        <span>Open Admin Console</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <AnimatedAuthCard
                  initialMode="login"
                  onSuccess={() => navigate('/events', { replace: true })}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Event Categories Showcase */}
      <section id="categories" className="scroll-mt-28 mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#127A5A]">
              Explore Categories
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#063B2F] sm:text-4xl">
              Every stage, arena, and venue in one place
            </h2>
          </div>
          <Link
            to={isAuthenticated ? '/events' : '/register'}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#084D3E]"
          >
            <span>{isAuthenticated ? 'Go to Events Dashboard' : 'Create Free Account'}</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <div
                key={cat.name}
                className="group rounded-[26px] border border-[#DDD5C7] bg-[#FCFBF8] p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:border-[#063B2F]/35 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${cat.iconClass}`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${cat.badgeClass}`}
                  >
                    {cat.name}
                  </span>
                </div>
                <h3 className="mt-4 text-base font-bold text-[#063B2F]">{cat.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4C665D]">{cat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="scroll-mt-28 border-t border-[#E2DACB] bg-[#FCFBF8] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-[#127A5A]">
              Simple Workflow
            </p>
            <h2 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#063B2F] sm:text-4xl">
              From discovery to confirmed seat in three steps
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.number}
                className="rounded-[26px] border border-[#E2DACB] bg-[#F4EFE6]/70 p-6 transition hover:bg-[#EAF7EE]/60"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#063B2F] font-mono text-xs font-bold text-[#C8F35B]">
                  {step.number}
                </span>
                <h3 className="mt-4 text-base font-bold text-[#063B2F]">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4C665D]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
