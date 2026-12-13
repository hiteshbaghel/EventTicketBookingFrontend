import type { BookingStatus, EventCategory, Role } from '../api/types';

type BadgeVariant = BookingStatus | EventCategory | Role;

const LIGHT_BADGE_STYLES: Record<BadgeVariant, string> = {
  CONFIRMED: 'bg-[#E9F8EE] text-[#063B2F] border-[#B6E2C5]',
  CANCELLED: 'bg-rose-100 text-rose-800 border-rose-200',
  CONCERT: 'bg-[#EAF7EE] text-[#063B2F] border-[#C4E3CF]',
  CONFERENCE: 'bg-[#F4EFE6] text-[#063B2F] border-[#DDD5C7]',
  SPORTS: 'bg-amber-50 text-amber-800 border-amber-200',
  THEATRE: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  USER: 'bg-[#F4EFE6] text-[#063B2F] border-[#DDD5C7]',
  ADMIN: 'bg-[#063B2F] text-[#C8F35B] border-[#063B2F]',
};

const DARK_BADGE_STYLES: Record<BadgeVariant, string> = {
  CONFIRMED: 'bg-[#C8F35B]/20 text-[#C8F35B] border-[#C8F35B]/35',
  CANCELLED: 'bg-rose-500/15 text-rose-200 border-rose-400/30',
  CONCERT: 'bg-[#C8F35B]/15 text-[#EAF7EE] border-[#C8F35B]/30',
  CONFERENCE: 'bg-white/10 text-[#EAF7EE] border-white/25',
  SPORTS: 'bg-amber-400/15 text-amber-200 border-amber-300/30',
  THEATRE: 'bg-emerald-400/15 text-emerald-200 border-emerald-300/30',
  USER: 'bg-white/10 text-[#FAF7F0] border-white/20',
  ADMIN: 'bg-[#C8F35B] text-[#063B2F] border-[#C8F35B]',
};

interface StatusBadgeProps {
  value: BadgeVariant;
  tone?: 'light' | 'dark';
}

export function StatusBadge({ value, tone = 'light' }: StatusBadgeProps) {
  const styles = tone === 'dark' ? DARK_BADGE_STYLES[value] : LIGHT_BADGE_STYLES[value];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles}`}
    >
      {value}
    </span>
  );
}
