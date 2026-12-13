import {
  ArrowUpRight,
  CalendarCheck,
  Clapperboard,
  Compass,
  Globe,
  Home,
  Laptop,
  Linkedin,
  LogIn,
  Music,
  ShieldCheck,
  Sparkles,
  Ticket,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';

const FOOTER_CATEGORIES = [
  { label: 'CONCERT', icon: Music },
  { label: 'CONFERENCE', icon: Laptop },
  { label: 'SPORTS', icon: Trophy },
  { label: 'THEATRE', icon: Clapperboard },
];

export function Footer() {
  const { isAuthenticated, user } = useAuth();

  return (
    <footer className="relative overflow-hidden border-t border-[#063B2F]/15 bg-[#063B2F] text-[#DCEBE3]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        {/* Warm Mint-Beige CTA Strip */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4 rounded-[28px] rounded-br-[52px] bg-[#EAF7EE] px-6 py-6 text-[#063B2F] shadow-lg">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#127A5A]">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Real-Time Seat Booking</span>
            </div>
            <h2 className="font-editorial text-xl font-semibold text-[#063B2F] sm:text-2xl">
              Ready for your next unforgettable live experience?
            </h2>
            <p className="text-xs text-[#2E5D4E]">
              Reserve seats instantly with live availability and flexible pre-event cancellation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAuthenticated ? (
              <Link
                to="/events"
                className="group inline-flex items-center gap-2 rounded-full"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-[#063B2F] px-5 py-2.5 text-xs font-semibold text-white transition group-hover:bg-[#084D3E]">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Explore Upcoming Events</span>
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C8F35B] text-[#063B2F] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#063B2F]/20 bg-white px-4 py-2 text-xs font-semibold text-[#063B2F] transition hover:bg-[#F4EFE6]"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign In</span>
                </Link>
                <Link to="/register" className="group inline-flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F] px-5 py-2 text-xs font-semibold text-white transition group-hover:bg-[#084D3E]">
                    <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Get Started</span>
                  </span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C8F35B] text-[#063B2F]">
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C8F35B] text-[#063B2F]">
                <Ticket className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="text-base font-extrabold tracking-tight text-[#FAF7F0]">
                ETB Tickets
              </span>
            </Link>
            <p className="text-xs leading-relaxed text-[#B5CEC1]">
              Modern Event Ticket Booking System for concerts, tech conferences, sports
              fixtures, and stage performances.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C8F35B]/30 bg-[#C8F35B]/10 px-3 py-1 text-[11px] font-medium text-[#C8F35B]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#C8F35B]" />
              <span>Live Seat Inventory</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FAF7F0]">
              Navigation
            </h3>
            <ul className="mt-3 space-y-2.5 text-xs text-[#B5CEC1]">
              <li>
                <Link to="/" className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]">
                  <Home className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/#categories"
                  className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                  <span>Categories</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/events"
                  className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]"
                >
                  <Compass className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                  <span>Upcoming Events</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/bookings"
                  className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]"
                >
                  <CalendarCheck className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                  <span>My Bookings</span>
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FAF7F0]">Account</h3>
            <ul className="mt-3 space-y-2.5 text-xs text-[#B5CEC1]">
              {!isAuthenticated ? (
                <>
                  <li>
                    <Link
                      to="/login"
                      className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]"
                    >
                      <LogIn className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                      <span>Sign In</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]"
                    >
                      <UserPlus className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                      <span>Create Account</span>
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link
                      to="/bookings"
                      className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]"
                    >
                      <CalendarCheck className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                      <span>Reservation History</span>
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/events"
                      className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]"
                    >
                      <Ticket className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                      <span>Book Tickets</span>
                    </Link>
                  </li>
                  {user?.role === 'ADMIN' && (
                    <li>
                      <Link
                        to="/admin"
                        className="inline-flex items-center gap-2 transition hover:text-[#C8F35B]"
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                        <span>Admin Console</span>
                      </Link>
                    </li>
                  )}
                </>
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#FAF7F0]">
              Categories
            </h3>
            <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
              {FOOTER_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                return (
                  <span
                    key={cat.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-semibold text-[#EAF7EE]"
                  >
                    <Icon className="h-3 w-3 text-[#C8F35B]" aria-hidden="true" />
                    <span>{cat.label}</span>
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Developer Bar */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-[#9BBAB0]">
          <p>
            © {new Date().getFullYear()} ETB Tickets · Built by{' '}
            <span className="font-semibold text-[#FAF7F0]">Hitesh Baghel</span>
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://www.linkedin.com/in/hiteshbaghel/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-[#FAF7F0] transition hover:border-[#C8F35B]/50 hover:bg-[#C8F35B] hover:text-[#063B2F]"
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LinkedIn</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://www.hiteshbaghel.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold text-[#FAF7F0] transition hover:border-[#C8F35B]/50 hover:bg-[#C8F35B] hover:text-[#063B2F]"
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Portfolio</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
