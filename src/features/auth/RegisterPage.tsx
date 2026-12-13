import { useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CalendarCheck,
  CheckCircle2,
  Clapperboard,
  Eye,
  EyeOff,
  Laptop,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Ticket,
  User,
} from 'lucide-react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ApiRequestError } from '../../api/client';
import { BotanicalPattern } from '../../components/BotanicalPattern';
import { ErrorBanner } from '../../components/ErrorBanner';
import { useAuth } from './AuthContext';

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/events" replace />;
  }

  const passwordLongEnough = password.length >= 6 && password.length <= 100;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || trimmedName.length > 100) {
      setError({ message: 'Full name is required (max 100 characters).' });
      return;
    }
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) || trimmedEmail.length > 255) {
      setError({ message: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6 || password.length > 100) {
      setError({ message: 'Password must be at least 6 characters (max 100).' });
      return;
    }

    setSubmitting(true);
    try {
      await register({ name: trimmedName, email: trimmedEmail, password });
      navigate('/events', { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Unable to create account right now. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative flex min-h-[calc(100vh-11rem)] items-center justify-center bg-[#F4EFE6] bg-beige-grid px-4 py-10 sm:px-6 lg:py-14">
      <div className="animate-fade-slide-up w-full max-w-6xl rounded-[36px] bg-[#063B2F] p-5 shadow-2xl shadow-[#063B2F]/20 sm:p-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left Mint-Beige Editorial Card + Botanical Motif */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div className="flex flex-1 flex-col justify-between rounded-[28px] rounded-br-[68px] bg-[#EAF7EE] p-7 text-[#063B2F] sm:p-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#063B2F]">
                  <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                  Join ETB Tickets
                </span>
                <h2 className="font-editorial mt-4 text-3xl font-semibold leading-[1.12] tracking-tight text-[#063B2F] sm:text-4xl">
                  Unlock every live stage in seconds.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#255748]">
                  Create your free account to explore concerts, conferences, sports, and theatre
                  with instant seat confirmation.
                </p>
              </div>

              {/* Highlighted Pass Card with Signature Lime Ring */}
              <div className="animate-float-slow mt-7 space-y-2.5">
                <div className="rounded-2xl bg-white p-4 shadow-md ring-2 ring-[#C8F35B]">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#063B2F] text-[#C8F35B]">
                        <Laptop className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-xs font-bold text-[#063B2F]">Global Tech Summit 2030</p>
                        <p className="text-[11px] text-[#456B5E]">Bengaluru Hall · Keynote Pass</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E9F8EE] px-2.5 py-1 text-[10px] font-bold text-[#063B2F]">
                      <CheckCircle2 className="h-3 w-3 text-[#127A5A]" aria-hidden="true" />
                      Open
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl bg-white/80 px-4 py-3 text-[11px] font-medium text-[#376153]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clapperboard className="h-3.5 w-3.5 text-[#063B2F]" aria-hidden="true" />
                    Theatre &amp; Concerts
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarCheck className="h-3.5 w-3.5 text-[#127A5A]" aria-hidden="true" />
                    Pre-Start Cancel
                  </span>
                </div>
              </div>
            </div>

            <BotanicalPattern />
          </div>

          {/* Right Cream Form Card */}
          <div className="animate-auth-enter flex flex-col justify-between rounded-[28px] rounded-tl-[52px] bg-[#FCFBF8] p-7 shadow-xl sm:p-10 lg:col-span-7">
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#127A5A]">
                    New Member
                  </p>
                  <h1 className="font-editorial mt-1 text-3xl font-semibold tracking-tight text-[#063B2F]">
                    Create your account
                  </h1>
                </div>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 rounded-full border border-[#DDD5C7] bg-[#F4EFE6] px-3.5 py-1.5 text-xs font-semibold text-[#063B2F] transition hover:border-[#063B2F]/30 hover:bg-[#EAF7EE]"
                >
                  <span>Sign in</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <ErrorBanner message={error?.message} requestId={error?.requestId} />

                <div className="group">
                  <label
                    htmlFor="register-name"
                    className="mb-1.5 block text-xs font-semibold text-[#1E4438]"
                  >
                    Full Name <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <User
                      className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6B7E77] transition-colors group-focus-within:text-[#063B2F]"
                      aria-hidden="true"
                    />
                    <input
                      id="register-name"
                      type="text"
                      autoComplete="name"
                      maxLength={100}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alice"
                      className="w-full rounded-xl border border-[#DDD5C7] bg-white py-2.5 pl-10 pr-4 text-sm text-[#102A22] placeholder:text-[#8E9B95] transition focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10"
                    />
                  </div>
                </div>

                <div className="group">
                  <label
                    htmlFor="register-email"
                    className="mb-1.5 block text-xs font-semibold text-[#1E4438]"
                  >
                    Email Address <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <Mail
                      className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6B7E77] transition-colors group-focus-within:text-[#063B2F]"
                      aria-hidden="true"
                    />
                    <input
                      id="register-email"
                      type="email"
                      autoComplete="email"
                      maxLength={255}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alice@example.com"
                      className="w-full rounded-xl border border-[#DDD5C7] bg-white py-2.5 pl-10 pr-4 text-sm text-[#102A22] placeholder:text-[#8E9B95] transition focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10"
                    />
                  </div>
                </div>

                <div className="group">
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="register-password"
                      className="block text-xs font-semibold text-[#1E4438]"
                    >
                      Password <span className="text-rose-600">*</span>
                    </label>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold transition-colors ${
                        passwordLongEnough ? 'text-[#127A5A]' : 'text-[#6B7E77]'
                      }`}
                    >
                      <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                      6+ characters
                    </span>
                  </div>
                  <div className="relative">
                    <LockKeyhole
                      className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6B7E77] transition-colors group-focus-within:text-[#063B2F]"
                      aria-hidden="true"
                    />
                    <input
                      id="register-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="w-full rounded-xl border border-[#DDD5C7] bg-white py-2.5 pl-10 pr-11 text-sm text-[#102A22] placeholder:text-[#8E9B95] transition focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide secret' : 'Reveal secret'}
                      className="absolute right-2.5 top-2 rounded-lg p-1.5 text-[#6B7E77] transition hover:bg-[#F4EFE6] hover:text-[#063B2F]"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Signature Forest Green Pill + Lime Arrow Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="group inline-flex items-center gap-2 rounded-full focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span className="inline-flex items-center gap-2 rounded-full bg-[#063B2F] px-7 py-3 text-sm font-semibold text-white shadow-md shadow-[#063B2F]/20 transition group-hover:bg-[#084D3E]">
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                      <span>{submitting ? 'Creating account...' : 'Create account'}</span>
                    </span>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C8F35B] text-[#063B2F] shadow-md transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </button>
                </div>
              </form>
            </div>

            <div className="mt-7 border-t border-[#EAE3D5] pt-5 text-xs text-[#4C665D]">
              <p>Already registered? Sign in to manage your bookings and explore events.</p>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1 font-semibold text-[#063B2F] hover:underline"
                >
                  <span>Or sign in to your account</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1 font-medium text-[#5A7269] hover:text-[#063B2F] hover:underline"
                >
                  <span>Back to Home</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
