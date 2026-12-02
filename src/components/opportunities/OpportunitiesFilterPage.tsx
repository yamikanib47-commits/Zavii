import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  MapPin,
  Search,
  X,
} from 'lucide-react';
import {
  DEFAULT_OPPORTUNITY_FILTERS,
  DETAILED_VEHICLE_CATEGORIES,
  VEHICLE_MAKES,
  ZAMBIAN_CITIES_BY_PROVINCE,
  ZAMBIAN_PROVINCES,
} from '../../data/leads';
import {
  CarCategory,
  DetailedVehicleCategory,
  OpportunityFilters,
  OpportunityRequest,
  RequestDirection,
  ZambianProvince,
} from '../../types/leads';
import {
  COMMISSION_MAX_LIMIT,
  COMMISSION_STEP,
  DISTANCE_MAX_KM,
  DISTANCE_MIN_KM,
  PRICE_MAX_LIMIT,
  PRICE_MIN_LIMIT,
  PRICE_STEP,
  filterOpportunities,
  formatShortKwacha,
  getActiveFilterChips,
} from '../../utils/opportunityFilters';

interface OpportunitiesFilterPageProps {
  isOpen: boolean;
  initialFilters: OpportunityFilters;
  quickCategory?: CarCategory;
  opportunities: OpportunityRequest[];
  onApply: (nextFilters: OpportunityFilters) => void;
  onClose: () => void;
}

const DEFAULT_VISIBLE_MAKES_COUNT = 6;
const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from(
  { length: CURRENT_YEAR - 2004 + 1 },
  (_, i) => CURRENT_YEAR + 1 - i
);

interface SearchableSelectProps {
  label: string;
  value: string;
  options: string[];
  placeholder: string;
  onChange: (next: string) => void;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
  label,
  value,
  options,
  placeholder,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div className="relative">
      <label className="block text-[11.5px] font-medium text-[#6E758A] mb-1.5">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full h-11 px-3.5 rounded-[14px] border border-[#E7EAF2] hover:border-[#B8C0D4] bg-white text-[13.5px] font-medium text-[#0F1633] flex items-center justify-between gap-2 cursor-pointer transition-colors"
      >
        <span className="truncate">{value}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#6E758A] shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="mt-1.5 rounded-[16px] border border-[#DCE0EE] bg-white shadow-[0_12px_30px_rgba(15,22,51,0.12)] p-2.5 z-20 space-y-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[#8E95A8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              autoFocus
              className="w-full h-9 pl-8 pr-7 rounded-[10px] border border-[#E7EAF2] bg-[#F8F9FC] text-[12.5px] text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={`Clear ${label.toLowerCase()} search`}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="max-h-44 overflow-y-auto space-y-0.5">
            {filtered.length === 0 ? (
              <div className="px-2.5 py-2.5 flex items-center justify-between gap-2 text-[12px] text-[#6E758A]">
                <span>No matches found</span>
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="text-[#118C5B] font-semibold hover:underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            ) : (
              filtered.map((opt) => {
                const selected = opt === value;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      onChange(opt);
                      setOpen(false);
                      setQuery('');
                    }}
                    className={`w-full text-left px-3 py-2 rounded-[10px] text-[13px] cursor-pointer transition-colors ${
                      selected
                        ? 'bg-[#E8FAF3] text-[#0F1633] font-semibold'
                        : 'text-[#0F1633] hover:bg-[#F3F5F8]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const OpportunitiesFilterPage: React.FC<OpportunitiesFilterPageProps> = ({
  isOpen,
  initialFilters,
  quickCategory = 'all',
  opportunities,
  onApply,
  onClose,
}) => {
  const [draft, setDraft] = useState<OpportunityFilters>(initialFilters);
  const [makeQuery, setMakeQuery] = useState('');
  const [showAllMakes, setShowAllMakes] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(initialFilters);
      setMakeQuery('');
    }
  }, [isOpen, initialFilters]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const activeChips = useMemo(() => getActiveFilterChips(draft), [draft]);

  const matchingCount = useMemo(
    () => filterOpportunities(opportunities, draft, quickCategory).length,
    [opportunities, draft, quickCategory]
  );

  const hasCommissionData = useMemo(
    () => opportunities.some((o) => typeof o.feeAmount === 'number' && o.feeAmount > 0),
    [opportunities]
  );

  const visibleMakes = useMemo(() => {
    const q = makeQuery.trim().toLowerCase();
    if (q) {
      return VEHICLE_MAKES.filter((m) => m.toLowerCase().includes(q));
    }
    if (showAllMakes) return VEHICLE_MAKES;
    const base = VEHICLE_MAKES.slice(0, DEFAULT_VISIBLE_MAKES_COUNT);
    const extraSelected = draft.makes.filter((m) => !base.includes(m));
    return [...base, ...extraSelected];
  }, [makeQuery, showAllMakes, draft.makes]);

  const cityOptions = useMemo(
    () =>
      ZAMBIAN_CITIES_BY_PROVINCE[draft.province] ||
      ZAMBIAN_CITIES_BY_PROVINCE['All Provinces'],
    [draft.province]
  );

  if (!isOpen) return null;

  const sliderMin = draft.priceMin ?? PRICE_MIN_LIMIT;
  const sliderMax = draft.priceMax ?? PRICE_MAX_LIMIT;
  const minPct = (sliderMin / PRICE_MAX_LIMIT) * 100;
  const maxPct = (sliderMax / PRICE_MAX_LIMIT) * 100;

  const priceSectionLabel =
    draft.requestType === 'buyer'
      ? "Buyer's Budget"
      : draft.requestType === 'seller'
      ? 'Asking Price'
      : 'Budget / Asking Price';

  const toggleCategory = (cat: DetailedVehicleCategory) => {
    setDraft((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  const toggleMake = (make: string) => {
    setDraft((prev) => ({
      ...prev,
      makes: prev.makes.includes(make)
        ? prev.makes.filter((m) => m !== make)
        : [...prev.makes, make],
    }));
  };

  const handlePriceMinSlider = (raw: number) => {
    const clamped = Math.min(raw, sliderMax - PRICE_STEP);
    setDraft((prev) => ({
      ...prev,
      priceMin: clamped <= PRICE_MIN_LIMIT ? null : clamped,
    }));
  };

  const handlePriceMaxSlider = (raw: number) => {
    const clamped = Math.max(raw, sliderMin + PRICE_STEP);
    setDraft((prev) => ({
      ...prev,
      priceMax: clamped >= PRICE_MAX_LIMIT ? null : clamped,
    }));
  };

  const handlePriceMinInput = (text: string) => {
    const digits = text.replace(/\D/g, '');
    if (!digits) {
      setDraft((prev) => ({ ...prev, priceMin: null }));
      return;
    }
    const val = Math.min(Number(digits), PRICE_MAX_LIMIT);
    setDraft((prev) => ({
      ...prev,
      priceMin: val <= 0 ? null : val,
      priceMax:
        prev.priceMax !== null && val > prev.priceMax ? val : prev.priceMax,
    }));
  };

  const handlePriceMaxInput = (text: string) => {
    const digits = text.replace(/\D/g, '');
    if (!digits) {
      setDraft((prev) => ({ ...prev, priceMax: null }));
      return;
    }
    const val = Math.min(Number(digits), PRICE_MAX_LIMIT);
    setDraft((prev) => ({
      ...prev,
      priceMax: val,
      priceMin:
        prev.priceMin !== null && val < prev.priceMin ? val : prev.priceMin,
    }));
  };

  const handleResetAll = () => {
    setDraft(DEFAULT_OPPORTUNITY_FILTERS);
    setMakeQuery('');
  };

  const requestTypeOptions: { id: RequestDirection; label: string }[] = [
    { id: 'all', label: 'All Requests' },
    { id: 'buyer', label: 'Cars Wanted' },
    { id: 'seller', label: 'Cars for Sale' },
  ];

  const commissionValue = draft.minCommission ?? 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#F3F5F8] sm:bg-[#0F1633]/45 sm:backdrop-blur-[2px] flex flex-col sm:items-center sm:justify-center sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Filter opportunities"
        onClick={(e) => e.stopPropagation()}
        className="w-full h-full sm:h-auto sm:max-h-[90vh] sm:max-w-[580px] bg-[#F3F5F8] sm:rounded-[28px] sm:border sm:border-[#E5E8F0] sm:shadow-2xl flex flex-col overflow-hidden text-[#0F1633]"
      >
        {/* 1. MINIMAL HEADER */}
        <header className="bg-white border-b border-[#E7EAF2] px-4 sm:px-6 h-16 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              aria-label="Back to opportunities"
              className="w-9 h-9 rounded-full bg-[#F3F5F8] hover:bg-[#E7EAF2] text-[#0F1633] flex items-center justify-center cursor-pointer transition-colors"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
            </button>
            <h1 className="text-[19px] font-semibold tracking-[-0.02em] text-[#0F1633]">
              Filters
            </h1>
          </div>

          <button
            type="button"
            onClick={handleResetAll}
            disabled={activeChips.length === 0}
            className="text-[13px] font-semibold text-[#118C5B] hover:text-[#0F1633] disabled:text-[#A4ACBF] disabled:cursor-default cursor-pointer transition-colors"
          >
            Reset All
          </button>
        </header>

        {/* SCROLLABLE FILTER BODY */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-6">
          {/* 2. SELECTED FILTERS (Hidden when empty) */}
          {activeChips.length > 0 && (
            <section aria-label="Selected filters" className="flex flex-wrap gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setDraft((prev) => chip.remove(prev))}
                  className="inline-flex items-center gap-1.5 pl-3 pr-2.5 py-1.5 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[12px] font-semibold cursor-pointer transition-colors"
                >
                  <span>{chip.label}</span>
                  <X className="w-3.5 h-3.5" strokeWidth={2.2} />
                </button>
              ))}
            </section>
          )}

          {/* 3. REQUEST TYPE */}
          <section className="space-y-2.5">
            <h2 className="text-[14px] font-semibold text-[#0F1633]">
              Request Type
            </h2>
            <div className="flex flex-wrap gap-2">
              {requestTypeOptions.map((opt) => {
                const selected = draft.requestType === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, requestType: opt.id }))
                    }
                    className={`min-h-[40px] px-4 py-2 rounded-full text-[13px] transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#66F7C2] text-[#0F1633] font-semibold border border-[#66F7C2]'
                        : 'bg-white text-[#4C5570] border border-[#E7EAF2] hover:border-[#B8C0D4] hover:text-[#0F1633] font-medium'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. VEHICLE CATEGORY */}
          <section className="space-y-2.5">
            <h2 className="text-[14px] font-semibold text-[#0F1633]">
              Vehicle Category
            </h2>
            <div className="flex flex-wrap gap-2">
              {DETAILED_VEHICLE_CATEGORIES.map((cat) => {
                const selected = draft.categories.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleCategory(cat)}
                    className={`min-h-[40px] px-4 py-2 rounded-full text-[13px] transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[#E8FAF3] border border-[#66F7C2] text-[#0F1633] font-semibold'
                        : 'bg-white border border-[#E7EAF2] text-[#4C5570] hover:border-[#B8C0D4] hover:text-[#0F1633] font-medium'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 5. VEHICLE MAKE */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[#0F1633]">
                Vehicle Make
              </h2>
              {!makeQuery.trim() && (
                <button
                  type="button"
                  onClick={() => setShowAllMakes((v) => !v)}
                  className="text-[12px] font-semibold text-[#118C5B] hover:underline cursor-pointer"
                >
                  {showAllMakes
                    ? 'Show fewer'
                    : `Show all ${VEHICLE_MAKES.length}`}
                </button>
              )}
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#8E95A8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={makeQuery}
                onChange={(e) => setMakeQuery(e.target.value)}
                placeholder="Search make (e.g. Toyota, Subaru, Isuzu)..."
                className="w-full h-11 pl-10 pr-9 rounded-[14px] border border-[#E7EAF2] bg-white text-[13.5px] text-[#0F1633] placeholder:text-[#8E95A8] focus:outline-none focus:border-[#0F1633]"
              />
              {makeQuery && (
                <button
                  type="button"
                  onClick={() => setMakeQuery('')}
                  aria-label="Clear make search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E95A8] hover:text-[#0F1633] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {visibleMakes.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-[14px] bg-white border border-[#E7EAF2] px-3.5 py-2.5 text-[12.5px] text-[#6E758A]">
                <span>No vehicle makes match &ldquo;{makeQuery}&rdquo;.</span>
                <button
                  type="button"
                  onClick={() => setMakeQuery('')}
                  className="font-semibold text-[#118C5B] hover:underline cursor-pointer"
                >
                  Clear search
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {visibleMakes.map((make) => {
                  const selected = draft.makes.includes(make);
                  return (
                    <button
                      key={make}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleMake(make)}
                      className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-[12.5px] transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#E8FAF3] border border-[#66F7C2] text-[#0F1633] font-semibold'
                          : 'bg-white border border-[#E7EAF2] text-[#4C5570] hover:border-[#B8C0D4] hover:text-[#0F1633] font-medium'
                      }`}
                    >
                      {make}
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* 6. PRICE RANGE */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[#0F1633]">
                {priceSectionLabel}
              </h2>
              <span className="text-[12px] font-semibold text-[#118C5B] tabular-nums">
                {draft.priceMin === null && draft.priceMax === null
                  ? 'Any amount'
                  : `${formatShortKwacha(sliderMin)} – ${
                      sliderMax >= PRICE_MAX_LIMIT
                        ? `${formatShortKwacha(PRICE_MAX_LIMIT)}+`
                        : formatShortKwacha(sliderMax)
                    }`}
              </span>
            </div>

            {/* Dual-range track */}
            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 space-y-4">
              <div className="relative h-7 flex items-center">
                <div className="w-full h-1.5 rounded-full bg-[#E7EAF2]" />
                <div
                  className="absolute h-1.5 rounded-full bg-[#66F7C2]"
                  style={{
                    left: `${minPct}%`,
                    width: `${Math.max(0, maxPct - minPct)}%`,
                  }}
                />
                <input
                  type="range"
                  aria-label="Minimum price"
                  min={PRICE_MIN_LIMIT}
                  max={PRICE_MAX_LIMIT}
                  step={PRICE_STEP}
                  value={sliderMin}
                  onChange={(e) => handlePriceMinSlider(Number(e.target.value))}
                  className="pointer-events-none appearance-none bg-transparent absolute inset-0 w-full z-20 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#0F1633] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#0F1633] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:cursor-pointer"
                />
                <input
                  type="range"
                  aria-label="Maximum price"
                  min={PRICE_MIN_LIMIT}
                  max={PRICE_MAX_LIMIT}
                  step={PRICE_STEP}
                  value={sliderMax}
                  onChange={(e) => handlePriceMaxSlider(Number(e.target.value))}
                  className="pointer-events-none appearance-none bg-transparent absolute inset-0 w-full z-30 [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#0F1633] [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:bg-[#0F1633] [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-[#6E758A] mb-1">
                    Min (ZMW)
                  </label>
                  <div className="flex items-center h-10 rounded-[12px] border border-[#E7EAF2] bg-[#F8F9FC] focus-within:border-[#0F1633] focus-within:bg-white px-3">
                    <span className="text-[12.5px] font-semibold text-[#6E758A] mr-1">
                      K
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={
                        draft.priceMin !== null
                          ? draft.priceMin.toLocaleString()
                          : ''
                      }
                      onChange={(e) => handlePriceMinInput(e.target.value)}
                      className="w-full bg-transparent text-[13.5px] font-medium text-[#0F1633] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6E758A] mb-1">
                    Max (ZMW)
                  </label>
                  <div className="flex items-center h-10 rounded-[12px] border border-[#E7EAF2] bg-[#F8F9FC] focus-within:border-[#0F1633] focus-within:bg-white px-3">
                    <span className="text-[12.5px] font-semibold text-[#6E758A] mr-1">
                      K
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="600,000+"
                      value={
                        draft.priceMax !== null
                          ? draft.priceMax.toLocaleString()
                          : ''
                      }
                      onChange={(e) => handlePriceMaxInput(e.target.value)}
                      className="w-full bg-transparent text-[13.5px] font-medium text-[#0F1633] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 7. VEHICLE YEAR */}
          <section className="space-y-2.5">
            <h2 className="text-[14px] font-semibold text-[#0F1633]">
              Vehicle Year
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11.5px] font-medium text-[#6E758A] mb-1.5">
                  From Year
                </label>
                <select
                  value={draft.yearFrom ?? ''}
                  onChange={(e) => {
                    const nextFrom = e.target.value ? Number(e.target.value) : null;
                    setDraft((prev) => ({
                      ...prev,
                      yearFrom: nextFrom,
                      yearTo:
                        nextFrom !== null &&
                        prev.yearTo !== null &&
                        nextFrom > prev.yearTo
                          ? nextFrom
                          : prev.yearTo,
                    }));
                  }}
                  className="w-full h-11 px-3.5 rounded-[14px] border border-[#E7EAF2] bg-white text-[13.5px] font-medium text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                >
                  <option value="">Any year</option>
                  {YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium text-[#6E758A] mb-1.5">
                  To Year
                </label>
                <select
                  value={draft.yearTo ?? ''}
                  onChange={(e) => {
                    const nextTo = e.target.value ? Number(e.target.value) : null;
                    setDraft((prev) => ({
                      ...prev,
                      yearTo: nextTo,
                      yearFrom:
                        nextTo !== null &&
                        prev.yearFrom !== null &&
                        nextTo < prev.yearFrom
                          ? nextTo
                          : prev.yearFrom,
                    }));
                  }}
                  className="w-full h-11 px-3.5 rounded-[14px] border border-[#E7EAF2] bg-white text-[13.5px] font-medium text-[#0F1633] focus:outline-none focus:border-[#0F1633]"
                >
                  <option value="">Any year</option>
                  {YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* 8. LOCATION */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-[#0F1633]">
                Location
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] text-[#6E758A]">
                <MapPin className="w-3 h-3" />
                No GPS required
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <SearchableSelect
                label="Province"
                value={draft.province}
                options={ZAMBIAN_PROVINCES}
                placeholder="Search province..."
                onChange={(nextProvince) => {
                  const provinceTyped = nextProvince as ZambianProvince;
                  const nextCities =
                    ZAMBIAN_CITIES_BY_PROVINCE[provinceTyped] ||
                    ZAMBIAN_CITIES_BY_PROVINCE['All Provinces'];
                  setDraft((prev) => ({
                    ...prev,
                    province: provinceTyped,
                    city: nextCities.includes(prev.city)
                      ? prev.city
                      : 'All Cities',
                  }));
                }}
              />

              <SearchableSelect
                label="City / Town"
                value={draft.city}
                options={cityOptions}
                placeholder="Search city or town..."
                onChange={(nextCity) =>
                  setDraft((prev) => ({ ...prev, city: nextCity }))
                }
              />
            </div>

            {/* Optional Distance Slider */}
            <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[12.5px] font-medium text-[#0F1633]">
                  Distance radius (optional)
                </span>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E8FAF3] text-[#118C5B] text-[11.5px] font-semibold tabular-nums">
                    {draft.maxDistanceKm !== null
                      ? `Within ${draft.maxDistanceKm} km`
                      : 'Any distance'}
                  </span>
                  {draft.maxDistanceKm !== null && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, maxDistanceKm: null }))
                      }
                      className="text-[11px] font-medium text-[#6E758A] hover:text-[#0F1633] cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                aria-label="Maximum distance in kilometres"
                min={DISTANCE_MIN_KM}
                max={DISTANCE_MAX_KM}
                step={5}
                value={draft.maxDistanceKm ?? DISTANCE_MAX_KM}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    maxDistanceKm: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#0F1633] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-[#8E95A8] tabular-nums">
                <span>{DISTANCE_MIN_KM} km</span>
                <span>{DISTANCE_MAX_KM} km</span>
              </div>
            </div>
          </section>

          {/* 9. COMMISSION AVAILABLE (Only shown when commission amounts exist) */}
          {hasCommissionData && (
            <section className="space-y-2.5 pb-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[14px] font-semibold text-[#0F1633]">
                  Commission Available
                </h2>
                <span className="text-[12px] font-semibold text-[#118C5B] tabular-nums">
                  {commissionValue > 0
                    ? `Min ${formatShortKwacha(commissionValue)}`
                    : 'Any commission'}
                </span>
              </div>

              <div className="bg-white rounded-[18px] border border-[#E7EAF2] p-4 space-y-3">
                <p className="text-[11.5px] text-[#6E758A] leading-relaxed">
                  Filter by potential commission listed on the request. Final agreed commission is confirmed when an offer is accepted.
                </p>

                <input
                  type="range"
                  aria-label="Minimum potential commission"
                  min={0}
                  max={COMMISSION_MAX_LIMIT}
                  step={COMMISSION_STEP}
                  value={commissionValue}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setDraft((prev) => ({
                      ...prev,
                      minCommission: val <= 0 ? null : val,
                    }));
                  }}
                  className="w-full accent-[#0F1633] cursor-pointer"
                />

                <div className="flex items-center justify-between gap-3">
                  <label className="text-[12px] font-medium text-[#6E758A]">
                    Minimum commission
                  </label>
                  <div className="flex items-center h-9 w-36 rounded-[10px] border border-[#E7EAF2] bg-[#F8F9FC] focus-within:border-[#0F1633] focus-within:bg-white px-3">
                    <span className="text-[12px] font-semibold text-[#6E758A] mr-1">
                      K
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="2,000"
                      value={
                        draft.minCommission !== null && draft.minCommission > 0
                          ? draft.minCommission.toLocaleString()
                          : ''
                      }
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, '');
                        if (!digits) {
                          setDraft((prev) => ({ ...prev, minCommission: null }));
                          return;
                        }
                        const val = Math.min(Number(digits), COMMISSION_MAX_LIMIT);
                        setDraft((prev) => ({
                          ...prev,
                          minCommission: val <= 0 ? null : val,
                        }));
                      }}
                      className="w-full bg-transparent text-[13px] font-medium text-[#0F1633] tabular-nums focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* 10. FIXED BOTTOM ACTION */}
        <footer className="bg-white border-t border-[#E7EAF2] px-4 sm:px-6 pt-3.5 pb-4 shrink-0">
          <button
            type="button"
            onClick={() => onApply(draft)}
            className="w-full h-12 rounded-full bg-[#66F7C2] hover:bg-[#52ebb2] text-[#0F1633] text-[14.5px] font-semibold transition-colors cursor-pointer"
          >
            Show {matchingCount} {matchingCount === 1 ? 'Result' : 'Results'}
          </button>
          <p className="text-[11.5px] text-[#6E758A] text-center mt-2">
            Results update as you change filters.
          </p>
        </footer>
      </div>
    </div>
  );
};
