import { useState, type FormEvent } from 'react';
import { ArrowUpRight, LockKeyhole, Mail, Sparkles, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ApiRequestError } from '../../api/client';
import { ErrorBanner } from '../../components/ErrorBanner';
import { useAuth } from './AuthContext';

export type AuthMode = 'login' | 'register';

interface AnimatedAuthCardProps {
  initialMode?: AuthMode;
  onSuccess?: () => void;
}

export function AnimatedAuthCard({ initialMode = 'login', onSuccess }: AnimatedAuthCardProps) {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<{ message: string; requestId?: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function switchMode(next: AuthMode) {
    if (next === mode) return;
    setMode(next);
    setError(null);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const emailValid = Boolean(trimmedEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail));

    if (mode === 'register') {
      const trimmedName = name.trim();
      if (!trimmedName || trimmedName.length > 100) {
        setError({ message: 'Full name is required (max 100 characters).' });
        return;
      }
      if (!emailValid || trimmedEmail.length > 255) {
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
        if (onSuccess) {
          onSuccess();
        } else {
          navigate('/events', { replace: true });
        }
      } catch (err) {
        if (err instanceof ApiRequestError) {
          setError({ message: err.message, requestId: err.requestId });
        } else {
          setError({ message: 'Unable to create account right now. Please try again.' });
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!emailValid) {
      setError({ message: 'Please enter a valid email address.' });
      return;
    }
    if (!password.trim()) {
      setError({ message: 'Password is required.' });
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: trimmedEmail, password });
      if (onSuccess) {
        onSuccess();
      } else {
        navigate('/events', { replace: true });
      }
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setError({ message: err.message, requestId: err.requestId });
      } else {
        setError({ message: 'Unable to sign in right now. Please try again.' });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="relative overflow-hidden rounded-[28px] rounded-tl-[48px] bg-[#FCFBF8] p-6 text-[#102A22] shadow-xl sm:p-7">
      <div className="mb-5">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#127A5A]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Instant Access
        </span>
        <h2 className="font-editorial mt-0.5 text-2xl font-semibold text-[#063B2F]">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
      </div>

      {/* Sliding Segmented Pill Tabs */}
      <div
        role="tablist"
        aria-label="Authentication mode"
        className="relative mb-5 grid grid-cols-2 rounded-full bg-[#EFE9DC] p-1"
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-full bg-[#063B2F] shadow-sm transition-transform duration-300 ease-out ${
            mode === 'login' ? 'translate-x-0' : 'translate-x-full'
          }`}
        />
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'login'}
          onClick={() => switchMode('login')}
          className={`relative z-10 rounded-full py-2 text-xs font-semibold transition-colors duration-200 ${
            mode === 'login' ? 'text-white' : 'text-[#39574C] hover:text-[#063B2F]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'register'}
          onClick={() => switchMode('register')}
          className={`relative z-10 rounded-full py-2 text-xs font-semibold transition-colors duration-200 ${
            mode === 'register' ? 'text-white' : 'text-[#39574C] hover:text-[#063B2F]'
          }`}
        >
          Create Account
        </button>
      </div>

      <form key={mode} onSubmit={handleSubmit} className="animate-auth-enter space-y-4" noValidate>
        <ErrorBanner message={error?.message} requestId={error?.requestId} />

        {mode === 'register' && (
          <div>
            <label htmlFor="home-auth-name" className="mb-1 block text-xs font-semibold text-[#1E4438]">
              Full Name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6B7E77]" aria-hidden="true" />
              <input
                id="home-auth-name"
                type="text"
                autoComplete="name"
                maxLength={100}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alice"
                className="w-full rounded-xl border border-[#DDD5C7] bg-white py-2 pl-9 pr-3 text-sm transition focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="home-auth-email" className="mb-1 block text-xs font-semibold text-[#1E4438]">
            Email
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6B7E77]" aria-hidden="true" />
            <input
              id="home-auth-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alice@example.com"
              className="w-full rounded-xl border border-[#DDD5C7] bg-white py-2 pl-9 pr-3 text-sm transition focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="home-auth-password" className="mb-1 block text-xs font-semibold text-[#1E4438]">
            Password
          </label>
          <div className="relative">
            <LockKeyhole className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#6B7E77]" aria-hidden="true" />
            <input
              id="home-auth-password"
              type="password"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'login' ? '••••••••' : 'At least 6 characters'}
              className="w-full rounded-xl border border-[#DDD5C7] bg-white py-2 pl-9 pr-3 text-sm transition focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="group inline-flex w-full items-center justify-center gap-2 pt-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="flex-1 rounded-full bg-[#063B2F] px-5 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition group-hover:bg-[#084D3E]">
            {submitting
              ? mode === 'login'
                ? 'Signing in...'
                : 'Creating account...'
              : mode === 'login'
                ? 'Sign In'
                : 'Create Account'}
          </span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#C8F35B] text-[#063B2F] shadow-sm transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </button>
      </form>
    </div>
  );
}
