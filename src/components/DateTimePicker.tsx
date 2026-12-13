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
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const QUICK_TIMES = ['09:00', '12:00', '18:00', '20:00'];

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

export function DateTimePicker({
  id,
  label,
  value,
  onChange,
  placeholder = 'Select date & time',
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

  const monthLabel = new Intl.DateTimeFormat(undefined, {
    month: 'long',
    year: 'numeric',
  }).format(new Date(viewYear, viewMonth, 1));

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
          className="animate-auth-enter absolute left-0 top-full z-50 mt-2 w-80 rounded-3xl border border-[#D4E6DA] bg-[#FCFBF8] p-4 shadow-2xl shadow-[#063B2F]/15"
        >
          {/* Month / Year Navigation */}
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD5C7] bg-white text-[#063B2F] transition hover:bg-[#EAF7EE]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-bold text-[#063B2F]">{monthLabel}</span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDD5C7] bg-white text-[#063B2F] transition hover:bg-[#EAF7EE]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1.5 grid grid-cols-7 text-center text-[10px] font-bold uppercase tracking-wider text-[#6B7E77]">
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
                        ? 'border border-[#127A5A]/40 bg-[#EAF7EE] text-[#063B2F]'
                        : 'text-[#1E4438] hover:bg-[#EAF7EE]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Custom Time Selector */}
          <div className="mt-4 border-t border-[#EAE3D5] pt-3">
            <div className="mb-2 flex items-center justify-between text-[11px] font-semibold text-[#1E4438]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#127A5A]" aria-hidden="true" />
                Time
              </span>
              <div className="flex items-center gap-1">
                <select
                  aria-label={`${label} hour`}
                  value={selectedHour}
                  onChange={(e) => handleTimeChange(Number(e.target.value), selectedMinute)}
                  className="rounded-lg border border-[#DDD5C7] bg-white px-2 py-1 font-mono text-xs text-[#063B2F] focus:border-[#063B2F] focus:outline-none"
                >
                  {Array.from({ length: 24 }, (_, h) => (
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
                  className="rounded-lg border border-[#DDD5C7] bg-white px-2 py-1 font-mono text-xs text-[#063B2F] focus:border-[#063B2F] focus:outline-none"
                >
                  {[0, 15, 30, 45].map((m) => (
                    <option key={m} value={m}>
                      {pad(m)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Time Chips */}
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TIMES.map((qt) => {
                const [hStr, mStr] = qt.split(':');
                const h = Number(hStr);
                const m = Number(mStr);
                const active = selectedHour === h && selectedMinute === m;
                return (
                  <button
                    key={qt}
                    type="button"
                    onClick={() => handleTimeChange(h, m)}
                    className={`rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold transition ${
                      active
                        ? 'bg-[#063B2F] text-[#C8F35B]'
                        : 'border border-[#DDD5C7] bg-white text-[#376153] hover:bg-[#EAF7EE]'
                    }`}
                  >
                    {qt}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Popover Footer Actions */}
          <div className="mt-4 flex items-center justify-between border-t border-[#EAE3D5] pt-3">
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
              className="text-xs font-semibold text-[#127A5A] hover:underline"
            >
              Today
            </button>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 rounded-full bg-[#063B2F] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#084D3E]"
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
