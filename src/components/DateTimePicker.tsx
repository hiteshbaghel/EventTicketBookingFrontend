import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  X,
} from 'lucide-react';

interface DateTimePickerProps {
  id: string;
  label: string;
  value: string; // Local ISO-like string "YYYY-MM-DDTHH:mm" or ""
  onChange: (next: string) => void;
  placeholder?: string;
  placement?: 'down' | 'up';
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const QUICK_TIMES: Array<{ label: string; hour24: number; minute: number }> = [
  { label: '9:00 AM', hour24: 9, minute: 0 },
  { label: '2:00 PM', hour24: 14, minute: 0 },
  { label: '6:00 PM', hour24: 18, minute: 0 },
  { label: '8:00 PM', hour24: 20, minute: 0 },
];
const MINUTE_STEPS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function parseLocalValue(val: string): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} | null {
  if (!val) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(val);
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]) - 1,
    day: Number(match[3]),
    hour: Number(match[4]),
    minute: Number(match[5]),
  };
}

function formatDisplay(val: string): string {
  const parsed = parseLocalValue(val);
  if (!parsed) return '';
  const date = new Date(parsed.year, parsed.month, parsed.day, parsed.hour, parsed.minute);
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function to12Hour(hour24: number): { hour12: number; period: 'AM' | 'PM' } {
  const period: 'AM' | 'PM' = hour24 >= 12 ? 'PM' : 'AM';
  const mod = hour24 % 12;
  return { hour12: mod === 0 ? 12 : mod, period };
}

function to24Hour(hour12: number, period: 'AM' | 'PM'): number {
  if (period === 'AM') {
    return hour12 === 12 ? 0 : hour12;
  }
  return hour12 === 12 ? 12 : hour12 + 12;
}

export function DateTimePicker({
  id,
  label,
  value,
  onChange,
  placeholder = 'Select date & time',
  placement = 'down',
}: DateTimePickerProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const parsed = useMemo(() => parseLocalValue(value), [value]);
  const now = useMemo(() => new Date(), []);

  const [viewYear, setViewYear] = useState<number>(() => parsed?.year ?? now.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => parsed?.month ?? now.getMonth());
  const [selectedHour, setSelectedHour] = useState<number>(() => parsed?.hour ?? 18);
  const [selectedMinute, setSelectedMinute] = useState<number>(() => parsed?.minute ?? 0);

  useEffect(() => {
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
      setSelectedHour(parsed.hour);
      setSelectedMinute(parsed.minute);
    }
  }, [parsed]);

  useEffect(() => {
    if (!open) return;
    function handleOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const yearOptions = useMemo(() => {
    const base = now.getFullYear();
    const min = Math.min(base - 1, viewYear);
    const max = Math.max(base + 10, viewYear);
    const list: number[] = [];
    for (let y = min; y <= max; y += 1) list.push(y);
    return list;
  }, [now, viewYear]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<number | null> = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
    for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  function commitDateTime(y: number, m: number, d: number, h: number, min: number) {
    onChange(`${y}-${pad(m + 1)}-${pad(d)}T${pad(h)}:${pad(min)}`);
  }

  function handleDayClick(day: number) {
    commitDateTime(viewYear, viewMonth, day, selectedHour, selectedMinute);
  }

  function handleTimeChange(nextH: number, nextM: number) {
    setSelectedHour(nextH);
    setSelectedMinute(nextM);
    if (parsed) {
      commitDateTime(parsed.year, parsed.month, parsed.day, nextH, nextM);
    } else {
      commitDateTime(viewYear, viewMonth, now.getDate(), nextH, nextM);
    }
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  const displayValue = formatDisplay(value);
  const { hour12, period } = to12Hour(selectedHour);
  const minuteList = MINUTE_STEPS.includes(selectedMinute)
    ? MINUTE_STEPS
    : [...MINUTE_STEPS, selectedMinute].sort((a, b) => a - b);

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-1.5 flex items-center justify-between">
        <label htmlFor={id} className="block text-xs font-semibold text-[#1E4438]">
          {label}
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label={`Clear ${label}`}
            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#5A7269] hover:text-[#063B2F]"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-3.5 py-2.5 text-left text-sm transition-all focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10 ${
          open
            ? 'border-[#063B2F] bg-white ring-4 ring-[#063B2F]/10'
            : 'border-[#DDD5C7] bg-white hover:border-[#063B2F]/40'
        }`}
      >
        <span className={displayValue ? 'font-medium text-[#102A22]' : 'text-[#8E9B95]'}>
          {displayValue || placeholder}
        </span>
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#EAF7EE] text-[#063B2F]">
          <CalendarClock className="h-4 w-4" aria-hidden="true" />
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`${label} calendar`}
          className={`animate-auth-enter absolute left-0 z-50 w-full min-w-[300px] max-w-[340px] rounded-3xl border border-[#C4E3CF] bg-[#FCFBF8] p-4 shadow-2xl shadow-[#063B2F]/20 ${
            placement === 'up' ? 'bottom-full mb-2' : 'top-full mt-2'
          }`}
        >
          {/* Month & Year Header */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DDD5C7] bg-white text-[#063B2F] transition hover:bg-[#EAF7EE]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1.5">
              <select
                aria-label={`${label} month`}
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="rounded-xl border border-[#DDD5C7] bg-white px-2 py-1 text-xs font-bold text-[#063B2F] focus:border-[#063B2F] focus:outline-none"
              >
                {MONTHS.map((mName, idx) => (
                  <option key={mName} value={idx}>
                    {mName}
                  </option>
                ))}
              </select>

              <select
                aria-label={`${label} year`}
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="rounded-xl border border-[#DDD5C7] bg-white px-2 py-1 font-mono text-xs font-bold text-[#063B2F] focus:border-[#063B2F] focus:outline-none"
              >
                {yearOptions.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#DDD5C7] bg-white text-[#063B2F] transition hover:bg-[#EAF7EE]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-wider text-[#6B7E77]">
            {WEEKDAYS.map((wd) => (
              <span key={wd} className="py-1">
                {wd}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((day, idx) => {
              if (day === null) {
                return <span key={`empty-${idx}`} />;
              }
              const isSelected =
                parsed?.year === viewYear && parsed?.month === viewMonth && parsed?.day === day;
              const isToday =
                now.getFullYear() === viewYear &&
                now.getMonth() === viewMonth &&
                now.getDate() === day;

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => handleDayClick(day)}
                  className={`flex h-8 w-full items-center justify-center rounded-full text-xs font-semibold transition ${
                    isSelected
                      ? 'bg-[#063B2F] text-[#C8F35B] shadow-sm'
                      : isToday
                        ? 'border border-[#127A5A]/45 bg-[#EAF7EE] text-[#063B2F]'
                        : 'text-[#1E4438] hover:bg-[#EAF7EE]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Modern 12h AM/PM Time Selector */}
          <div className="mt-4 rounded-2xl border border-[#E5DEC9] bg-[#F4EFE6]/70 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#063B2F]">
                <Clock className="h-3.5 w-3.5 text-[#127A5A]" aria-hidden="true" />
                Time
              </span>

              <div className="flex items-center gap-1.5">
                <select
                  aria-label={`${label} hour`}
                  value={hour12}
                  onChange={(e) =>
                    handleTimeChange(to24Hour(Number(e.target.value), period), selectedMinute)
                  }
                  className="rounded-xl border border-[#DDD5C7] bg-white px-2 py-1 font-mono text-xs font-bold text-[#063B2F] focus:border-[#063B2F] focus:outline-none"
                >
                  {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => (
                    <option key={h} value={h}>
                      {pad(h)}
                    </option>
                  ))}
                </select>
                <span className="font-mono text-xs font-bold text-[#063B2F]">:</span>
                <select
                  aria-label={`${label} minute`}
                  value={selectedMinute}
                  onChange={(e) => handleTimeChange(selectedHour, Number(e.target.value))}
                  className="rounded-xl border border-[#DDD5C7] bg-white px-2 py-1 font-mono text-xs font-bold text-[#063B2F] focus:border-[#063B2F] focus:outline-none"
                >
                  {minuteList.map((m) => (
                    <option key={m} value={m}>
                      {pad(m)}
                    </option>
                  ))}
                </select>

                {/* AM / PM Segmented Pill */}
                <div className="inline-flex rounded-xl border border-[#DDD5C7] bg-white p-0.5">
                  {(['AM', 'PM'] as const).map((p) => {
                    const active = period === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleTimeChange(to24Hour(hour12, p), selectedMinute)}
                        className={`rounded-lg px-2 py-0.5 text-[10px] font-bold transition ${
                          active
                            ? 'bg-[#063B2F] text-[#C8F35B]'
                            : 'text-[#5A7269] hover:text-[#063B2F]'
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Quick Time Presets */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {QUICK_TIMES.map((qt) => {
                const active = selectedHour === qt.hour24 && selectedMinute === qt.minute;
                return (
                  <button
                    key={qt.label}
                    type="button"
                    onClick={() => handleTimeChange(qt.hour24, qt.minute)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                      active
                        ? 'bg-[#063B2F] text-[#C8F35B]'
                        : 'border border-[#DDD5C7] bg-white text-[#376153] hover:bg-[#EAF7EE]'
                    }`}
                  >
                    {qt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-3.5 flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={() => {
                const n = new Date();
                setViewYear(n.getFullYear());
                setViewMonth(n.getMonth());
                setSelectedHour(n.getHours());
                setSelectedMinute(0);
                commitDateTime(n.getFullYear(), n.getMonth(), n.getDate(), n.getHours(), 0);
              }}
              className="rounded-full px-2.5 py-1 text-xs font-semibold text-[#127A5A] hover:bg-[#EAF7EE]"
            >
              Today
            </button>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 rounded-full bg-[#063B2F] px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#084D3E]"
            >
              <Check className="h-3.5 w-3.5 text-[#C8F35B]" aria-hidden="true" />
              <span>Done</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
