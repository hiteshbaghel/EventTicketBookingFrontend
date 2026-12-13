import { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck,
  Compass,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  Sparkles,
  Ticket,
  UserCircle2,
  X,
} from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../features/auth/AuthContext';
import { StatusBadge } from './StatusBadge';

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(true);

  const linkClass = (isActive: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
      isActive
        ? 'bg-[#EAF7EE] font-semibold text-[#063B2F]'
        : 'text-[#2C4F43] hover:bg-[#F4EFE6] hover:text-[#063B2F]'
    }`;

  const mobileLinkClass = (isActive: boolean) =>
    `inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? 'bg-[#EAF7EE] text-[#063B2F]'
        : 'text-[#2C4F43] hover:bg-[#F4EFE6] hover:text-[#063B2F]'
    }`;

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate('/');
  }

  const isHomeRootActive = location.pathname === '/' && !location.hash;
  const isMintHeaderBg = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40">
      {/* Top Lime Announcement Ribbon */}
      {showBanner && (
        <div className="relative flex items-center justify-center bg-[#C8F35B] px-10 py-2 text-center text-xs text-[#063B2F]">
          <p className="font-medium">
            Real-time seat inventory &amp; instant e-ticket confirmation.{' '}
            <Link
              to={isAuthenticated ? '/events' : '/register'}
              className="inline-flex items-center gap-1 font-bold underline decoration-[#063B2F]/40 underline-offset-2 hover:decoration-[#063B2F]"
            >
              <span>{isAuthenticated ? 'View live events' : 'Start booking today'}</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </p>
          <button
            type="button"
            onClick={() => setShowBanner(false)}
            aria-label="Dismiss announcement"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-[#063B2F]/75 transition hover:bg-[#063B2F]/10 hover:text-[#063B2F]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Floating White Pill Navigation Bar */}
      <div
        className={`px-3 py-2.5 backdrop-blur-md transition-colors sm:px-6 ${
          isMintHeaderBg ? 'bg-[#EAF7EE]/85' : 'bg-[#F4EFE6]/85'
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-full border border-[#D4E6DA] bg-white px-4 py-2 shadow-lg shadow-[#063B2F]/5 sm:px-5">
          {/* Brand Logo */}
          <Link to="/" className="group flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#EAF7EE] text-[#063B2F] ring-1 ring-[#C4E3CF] transition-transform duration-200 group-hover:scale-105">
              <Ticket className="h-4 w-4 text-[#127A5A]" aria-hidden="true" />
            </span>
            <span className="text-base font-extrabold tracking-tight text-[#063B2F]">
              ETB Tickets
            </span>
          </Link>

          {/* Center Minimalist Nav Links */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <NavLink to="/" end className={() => linkClass(isHomeRootActive)}>
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Home</span>
            </NavLink>

            {isAuthenticated ? (
              <>
                <NavLink to="/events" className={({ isActive }) => linkClass(isActive)}>
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Events</span>
                </NavLink>
                <NavLink to="/bookings" className={({ isActive }) => linkClass(isActive)}>
                  <CalendarCheck className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>My Bookings</span>
                </NavLink>
                {user?.role === 'ADMIN' && (
                  <NavLink to="/admin" className={({ isActive }) => linkClass(isActive)}>
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Admin</span>
                  </NavLink>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/#categories"
                  className={linkClass(location.pathname === '/' && location.hash === '#categories')}
                >
                  <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Categories</span>
                </Link>
                <Link
                  to="/#how-it-works"
                  className={linkClass(location.pathname === '/' && location.hash === '#how-it-works')}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>How It Works</span>
                </Link>
                <Link to="/login" className={linkClass(location.pathname === '/login')}>
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign In</span>
                </Link>
              </>
            )}
          </nav>

          {/* Right Signature Pill + Lime Circle CTA */}
          <div className="hidden items-center gap-2.5 md:flex">
            {isAuthenticated && user ? (
              <>
                <div className="flex items-center gap-2 rounded-full border border-[#E2DACB] bg-[#FAF7F0] py-1 pl-2.5 pr-1.5 text-xs text-[#063B2F]">
                  <UserCircle2 className="h-4 w-4 text-[#127A5A]" aria-hidden="true" />
                  <span className="max-w-[140px] truncate font-semibold">
                    {user.name || user.email}
                  </span>
                  <StatusBadge value={user.role} />
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="group inline-flex items-center gap-1.5 rounded-full focus:outline-none"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F] px-4 py-2 text-xs font-semibold text-white transition group-hover:bg-[#084D3E]">
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Logout</span>
                  </span>
                </button>
              </>
            ) : (
              <Link
                to="/register"
                className="group inline-flex items-center gap-1.5 rounded-full focus:outline-none"
              >
                <span className="rounded-full bg-[#063B2F] px-5 py-2 text-xs font-semibold text-white shadow-sm transition group-hover:bg-[#084D3E]">
                  Get Started
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#C8F35B] text-[#063B2F] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#DDD5C7] bg-[#FAF7F0] text-[#063B2F] transition hover:bg-[#EAF7EE] md:hidden"
          >
            {mobileOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>

        {/* Mobile Floating Dropdown */}
        {mobileOpen && (
          <div className="mx-auto mt-2 max-w-6xl rounded-3xl border border-[#D4E6DA] bg-white p-3 shadow-xl md:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              <NavLink
                to="/"
                end
                className={() => mobileLinkClass(isHomeRootActive)}
                onClick={() => setMobileOpen(false)}
              >
                <Home className="h-4 w-4" aria-hidden="true" />
                <span>Home</span>
              </NavLink>
              {isAuthenticated ? (
                <>
                  <NavLink
                    to="/events"
                    className={({ isActive }) => mobileLinkClass(isActive)}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Compass className="h-4 w-4" aria-hidden="true" />
                    <span>Events</span>
                  </NavLink>
                  <NavLink
                    to="/bookings"
                    className={({ isActive }) => mobileLinkClass(isActive)}
                    onClick={() => setMobileOpen(false)}
                  >
                    <CalendarCheck className="h-4 w-4" aria-hidden="true" />
                    <span>My Bookings</span>
                  </NavLink>
                  {user?.role === 'ADMIN' && (
                    <NavLink
                      to="/admin"
                      className={({ isActive }) => mobileLinkClass(isActive)}
                      onClick={() => setMobileOpen(false)}
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Admin</span>
                    </NavLink>
                  )}
                </>
              ) : (
                <>
                  <Link
                    to="/#categories"
                    className={mobileLinkClass(location.pathname === '/' && location.hash === '#categories')}
                    onClick={() => setMobileOpen(false)}
                  >
                    <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                    <span>Categories</span>
                  </Link>
                  <Link
                    to="/#how-it-works"
                    className={mobileLinkClass(location.pathname === '/' && location.hash === '#how-it-works')}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>How It Works</span>
                  </Link>
                </>
              )}
            </nav>

            {isAuthenticated && user ? (
              <div className="mt-3 flex items-center justify-between border-t border-[#EAE3D5] pt-3">
                <div className="flex items-center gap-2 text-xs text-[#063B2F]">
                  <UserCircle2 className="h-4 w-4 text-[#127A5A]" aria-hidden="true" />
                  <span className="truncate font-semibold">{user.name || user.email}</span>
                  <StatusBadge value={user.role} />
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F] px-3.5 py-1.5 text-xs font-semibold text-white"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="mt-3 flex items-center gap-2 border-t border-[#EAE3D5] pt-3">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DDD5C7] py-2 text-xs font-semibold text-[#063B2F]"
                >
                  <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#063B2F] py-2 text-xs font-semibold text-white"
                >
                  <span>Get Started</span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
