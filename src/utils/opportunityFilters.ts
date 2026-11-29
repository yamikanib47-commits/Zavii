import {
  DEFAULT_OPPORTUNITY_FILTERS,
  ZAMBIAN_CITIES_BY_PROVINCE,
} from '../data/leads';
import {
  CarCategory,
  DetailedVehicleCategory,
  OpportunityFilters,
  OpportunityRequest,
} from '../types/leads';

export const PRICE_MIN_LIMIT = 0;
export const PRICE_MAX_LIMIT = 600000;
export const PRICE_STEP = 5000;
export const COMMISSION_MAX_LIMIT = 15000;
export const COMMISSION_STEP = 500;
export const DISTANCE_MIN_KM = 5;
export const DISTANCE_MAX_KM = 100;

export function formatShortKwacha(amount: number): string {
  if (amount >= 1_000_000) {
    const m = Math.round((amount / 1_000_000) * 10) / 10;
    return `K${Number.isInteger(m) ? m : m.toFixed(1).replace(/\.0$/, '')}m`;
  }
  if (amount >= 1_000) {
    const k = Math.round((amount / 1_000) * 10) / 10;
    return `K${Number.isInteger(k) ? k : k.toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `K${amount.toLocaleString()}`;
}

export function resolveDetailedCategory(
  item: OpportunityRequest
): DetailedVehicleCategory {
  if (item.detailedCategory) return item.detailedCategory;
  if (item.specs?.fuel?.toLowerCase().includes('electric')) return 'Electric';
  switch (item.category) {
    case 'suv':
      return 'SUVs';
    case 'sedan':
      return 'Saloons';
    case 'hatchback':
      return 'Hatchbacks';
    case 'pickup':
      return 'Pickup Trucks';
    default:
      return 'Other';
  }
}

export function resolveOpportunityMake(item: OpportunityRequest): string {
  if (item.make) return item.make;
  const firstWord = item.title.split(' ')[0]?.trim();
  return firstWord || '';
}

export function resolveOpportunityYears(
  item: OpportunityRequest
): [number, number] {
  if (typeof item.yearMin === 'number' && typeof item.yearMax === 'number') {
    return [item.yearMin, item.yearMax];
  }
  const match = item.yearLabel.match(/\b(19\d{2}|20\d{2})\b/);
  if (match) {
    const yr = Number(match[1]);
    if (item.yearLabel.toLowerCase().includes('newer')) {
      return [yr, new Date().getFullYear() + 1];
    }
    return [yr, yr];
  }
  return [2005, new Date().getFullYear() + 1];
}

export function filterOpportunities(
  opportunities: OpportunityRequest[],
  filters: OpportunityFilters,
  quickCategory: CarCategory = 'all'
): OpportunityRequest[] {
  return opportunities.filter((item) => {
    if (
      filters.requestType !== 'all' &&
      item.direction !== filters.requestType
    ) {
      return false;
    }

    if (quickCategory !== 'all' && item.category !== quickCategory) {
      return false;
    }

    if (filters.categories.length > 0) {
      const cat = resolveDetailedCategory(item);
      if (!filters.categories.includes(cat)) {
        return false;
      }
    }

    if (filters.makes.length > 0) {
      const itemMake = resolveOpportunityMake(item).toLowerCase();
      const matched = filters.makes.some(
        (m) =>
          m.toLowerCase() === itemMake ||
          item.title.toLowerCase().includes(m.toLowerCase())
      );
      if (!matched) return false;
    }

    if (filters.priceMin !== null && item.budgetAmount < filters.priceMin) {
      return false;
    }

    if (filters.priceMax !== null && item.budgetAmount > filters.priceMax) {
      return false;
    }

    if (filters.yearFrom !== null || filters.yearTo !== null) {
      const [itemYearMin, itemYearMax] = resolveOpportunityYears(item);
      if (filters.yearFrom !== null && itemYearMax < filters.yearFrom) {
        return false;
      }
      if (filters.yearTo !== null && itemYearMin > filters.yearTo) {
        return false;
      }
    }

    if (
      filters.province !== 'All Provinces' &&
      item.province &&
      item.province !== filters.province
    ) {
      return false;
    }

    if (
      filters.city &&
      filters.city !== 'All Cities' &&
      filters.city !== 'All Zambia'
    ) {
      const target = filters.city.toLowerCase();
      const matchesLocation =
        item.location.toLowerCase() === target ||
        item.area.toLowerCase().includes(target);
      if (!matchesLocation) return false;
    }

    if (
      filters.maxDistanceKm !== null &&
      item.distanceKm > filters.maxDistanceKm
    ) {
      return false;
    }

    // Only apply commission filter when a commission amount is available on the request
    if (
      filters.minCommission !== null &&
      filters.minCommission > 0 &&
      typeof item.feeAmount === 'number' &&
      item.feeAmount > 0 &&
      item.feeAmount < filters.minCommission
    ) {
      return false;
    }

    return true;
  });
}

export interface ActiveFilterChip {
  id: string;
  label: string;
  remove: (prev: OpportunityFilters) => OpportunityFilters;
}

export function getActiveFilterChips(
  filters: OpportunityFilters
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  if (filters.requestType !== 'all') {
    chips.push({
      id: 'request-type',
      label:
        filters.requestType === 'buyer' ? 'Cars Wanted' : 'Cars for Sale',
      remove: (prev) => ({ ...prev, requestType: 'all' }),
    });
  }

  for (const cat of filters.categories) {
    chips.push({
      id: `cat-${cat}`,
      label: cat,
      remove: (prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c !== cat),
      }),
    });
  }

  for (const make of filters.makes) {
    chips.push({
      id: `make-${make}`,
      label: make,
      remove: (prev) => ({
        ...prev,
        makes: prev.makes.filter((m) => m !== make),
      }),
    });
  }

  if (filters.priceMin !== null || filters.priceMax !== null) {
    const minStr =
      filters.priceMin !== null
        ? formatShortKwacha(filters.priceMin)
        : formatShortKwacha(PRICE_MIN_LIMIT);
    const maxStr =
      filters.priceMax !== null
        ? formatShortKwacha(filters.priceMax)
        : `${formatShortKwacha(PRICE_MAX_LIMIT)}+`;
    const label =
      filters.priceMin !== null && filters.priceMax !== null
        ? `${minStr}–${maxStr}`
        : filters.priceMin !== null
        ? `From ${minStr}`
        : `Up to ${maxStr}`;
    chips.push({
      id: 'price-range',
      label,
      remove: (prev) => ({ ...prev, priceMin: null, priceMax: null }),
    });
  }

  if (filters.yearFrom !== null || filters.yearTo !== null) {
    const label =
      filters.yearFrom !== null && filters.yearTo !== null
        ? `${filters.yearFrom}–${filters.yearTo}`
        : filters.yearFrom !== null
        ? `${filters.yearFrom}+`
        : `Up to ${filters.yearTo}`;
    chips.push({
      id: 'year-range',
      label,
      remove: (prev) => ({ ...prev, yearFrom: null, yearTo: null }),
    });
  }

  if (filters.province !== 'All Provinces') {
    chips.push({
      id: 'province',
      label: filters.province,
      remove: (prev) => {
        const defaultCities = ZAMBIAN_CITIES_BY_PROVINCE['All Provinces'];
        return {
          ...prev,
          province: 'All Provinces',
          city: defaultCities.includes(prev.city) ? prev.city : 'All Cities',
        };
      },
    });
  }

  if (filters.city && filters.city !== 'All Cities') {
    chips.push({
      id: 'city',
      label: filters.city,
      remove: (prev) => ({ ...prev, city: 'All Cities' }),
    });
  }

  if (filters.maxDistanceKm !== null) {
    chips.push({
      id: 'distance',
      label: `Within ${filters.maxDistanceKm} km`,
      remove: (prev) => ({ ...prev, maxDistanceKm: null }),
    });
  }

  if (filters.minCommission !== null && filters.minCommission > 0) {
    chips.push({
      id: 'commission',
      label: `Min ${formatShortKwacha(filters.minCommission)} commission`,
      remove: (prev) => ({ ...prev, minCommission: null }),
    });
  }

  return chips;
}

export function countActiveFilters(filters: OpportunityFilters): number {
  return getActiveFilterChips(filters).length;
}

export function hasAnyActiveFilter(filters: OpportunityFilters): boolean {
  return (
    filters.requestType !== DEFAULT_OPPORTUNITY_FILTERS.requestType ||
    filters.categories.length > 0 ||
    filters.makes.length > 0 ||
    filters.priceMin !== null ||
    filters.priceMax !== null ||
    filters.yearFrom !== null ||
    filters.yearTo !== null ||
    filters.province !== 'All Provinces' ||
    (filters.city !== '' && filters.city !== 'All Cities') ||
    filters.maxDistanceKm !== null ||
    (filters.minCommission !== null && filters.minCommission > 0)
  );
}
