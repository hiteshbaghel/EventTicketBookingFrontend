import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  IndianRupee,
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Tag,
} from 'lucide-react';
import type { EventCategory, EventSearchParams } from '../../api/types';
import { DateTimePicker } from '../../components/DateTimePicker';
import { ErrorBanner } from '../../components/ErrorBanner';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../../utils/format';

interface EventFiltersProps {
  onSearch: (params: EventSearchParams) => void;
  onReset: () => void;
  selectedCategory?: EventCategory | '';
  loading?: boolean;
}

const CATEGORIES: EventCategory[] = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'];

const DATE_PRESETS = [
  { label: 'Next 7 Days', days: 7 },
  { label: 'Next 30 Days', days: 30 },
  { label: 'Next 90 Days', days: 90 },
];

export function EventFilters({
  onSearch,
  onReset,
  selectedCategory = '',
  loading,
}: EventFiltersProps) {
  const [name, setName] = useState('');
  const [venue, setVenue] = useState('');
  const [category, setCategory] = useState<EventCategory | ''>(selectedCategory);
  const [fromLocal, setFromLocal] = useState('');
  const [toLocal, setToLocal] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setCategory(selectedCategory);
  }, [selectedCategory]);

  function applyDatePreset(days: number) {
    const now = new Date();
    const end = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    setFromLocal(toDateTimeLocalValue(now.toISOString()));
    setToLocal(toDateTimeLocalValue(end.toISOString()));
    setValidationError(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);

    const fromIso = fromLocal ? fromDateTimeLocalValue(fromLocal) : '';
    const toIso = toLocal ? fromDateTimeLocalValue(toLocal) : '';

    if (fromIso && toIso && new Date(fromIso).getTime() > new Date(toIso).getTime()) {
      setValidationError("'From' date cannot be after 'To' date.");
      return;
    }

    const parsedMin = minPrice.trim() !== '' ? Number(minPrice) : '';
    const parsedMax = maxPrice.trim() !== '' ? Number(maxPrice) : '';

    if (
      (parsedMin !== '' && Number.isNaN(parsedMin)) ||
      (parsedMax !== '' && Number.isNaN(parsedMax))
    ) {
      setValidationError('Price filters must be valid numbers.');
      return;
    }

    if (parsedMin !== '' && parsedMax !== '' && parsedMin > parsedMax) {
      setValidationError('Min price cannot exceed Max price.');
      return;
    }

    onSearch({
      name: name.trim() || undefined,
      venue: venue.trim() || undefined,
      category: category || undefined,
      from: fromIso || undefined,
      to: toIso || undefined,
      minPrice: parsedMin,
      maxPrice: parsedMax,
    });
  }

  function handleReset() {
    setName('');
    setVenue('');
    setCategory('');
    setFromLocal('');
    setToLocal('');
    setMinPrice('');
    setMaxPrice('');
    setValidationError(null);
    onReset();
  }

  const inputBase =
    'w-full rounded-2xl border border-[#DDD5C7] bg-white py-2.5 text-sm text-[#102A22] placeholder:text-[#8E9B95] transition-all focus:border-[#063B2F] focus:outline-none focus:ring-4 focus:ring-[#063B2F]/10';

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-[28px] border border-[#D4E6DA] bg-white p-5 shadow-lg shadow-[#063B2F]/5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE3D5] pb-3.5">
        <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-[#063B2F]">
          <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-[#EAF7EE] text-[#063B2F] ring-1 ring-[#C4E3CF]">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span>Search &amp; Filter Events</span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-[#5A7269]">Quick range:</span>
          {DATE_PRESETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => applyDatePreset(preset.days)}
              className="rounded-full border border-[#DDD5C7] bg-[#F4EFE6] px-3 py-1 text-[11px] font-semibold text-[#063B2F] transition hover:border-[#063B2F]/35 hover:bg-[#EAF7EE]"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <ErrorBanner message={validationError} onDismiss={() => setValidationError(null)} />

      {/* Row 1: Event Name, Venue, Category, Min/Max Price */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-12">
        <div className="group lg:col-span-3">
          <label htmlFor="filter-name" className="mb-1.5 block text-xs font-semibold text-[#1E4438]">
            Event Name
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6B7E77] transition-colors group-focus-within:text-[#063B2F]"
              aria-hidden="true"
            />
            <input
              id="filter-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rock Night"
              className={`${inputBase} pl-10 pr-3.5`}
            />
          </div>
        </div>

        <div className="group lg:col-span-3">
          <label htmlFor="filter-venue" className="mb-1.5 block text-xs font-semibold text-[#1E4438]">
            Venue
          </label>
          <div className="relative">
            <MapPin
              className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6B7E77] transition-colors group-focus-within:text-[#063B2F]"
              aria-hidden="true"
            />
            <input
              id="filter-venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Mumbai Arena"
              className={`${inputBase} pl-10 pr-3.5`}
            />
          </div>
        </div>

        <div className="group lg:col-span-3">
          <label htmlFor="filter-category" className="mb-1.5 block text-xs font-semibold text-[#1E4438]">
            Category
          </label>
          <div className="relative">
            <Tag
              className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#6B7E77] transition-colors group-focus-within:text-[#063B2F]"
              aria-hidden="true"
            />
            <select
              id="filter-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as EventCategory | '')}
              className={`${inputBase} pl-10 pr-3.5`}
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 lg:col-span-3">
          <div className="group">
            <label htmlFor="filter-min-price" className="mb-1.5 block text-xs font-semibold text-[#1E4438]">
              Min Price
            </label>
            <div className="relative">
              <IndianRupee
                className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 text-[#6B7E77] transition-colors group-focus-within:text-[#063B2F]"
                aria-hidden="true"
              />
              <input
                id="filter-min-price"
                type="number"
                min="0"
                step="0.01"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="0"
                className={`${inputBase} pl-8 pr-2.5`}
              />
            </div>
          </div>
          <div className="group">
            <label htmlFor="filter-max-price" className="mb-1.5 block text-xs font-semibold text-[#1E4438]">
              Max Price
            </label>
            <div className="relative">
              <IndianRupee
                className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 text-[#6B7E77] transition-colors group-focus-within:text-[#063B2F]"
                aria-hidden="true"
              />
              <input
                id="filter-max-price"
                type="number"
                min="0"
                step="0.01"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="5000"
                className={`${inputBase} pl-8 pr-2.5`}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Custom DateTimePickers + Actions */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#EAE3D5] pt-4">
        <div className="grid w-full grid-cols-1 gap-3.5 sm:grid-cols-2 lg:max-w-2xl lg:flex-1">
          <DateTimePicker
            id="filter-from"
            label="From Date & Time"
            value={fromLocal}
            onChange={setFromLocal}
            placeholder="Start date & time"
          />
          <DateTimePicker
            id="filter-to"
            label="To Date & Time"
            value={toLocal}
            onChange={setToLocal}
            placeholder="End date & time"
          />
        </div>

        <div className="flex w-full items-center justify-end gap-2.5 lg:w-auto">
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD5C7] bg-[#F4EFE6] px-4 py-2.5 text-xs font-semibold text-[#063B2F] transition hover:bg-[#EAF7EE] disabled:opacity-60"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
          <button
            type="submit"
            disabled={loading}
            className="group inline-flex items-center gap-1.5 rounded-full focus:outline-none disabled:opacity-60"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#063B2F] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition group-hover:bg-[#084D3E]">
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Search</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C8F35B] text-[#063B2F] shadow-sm transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </form>
  );
}
