import { Search, X } from 'lucide-react';
import type { OpportunityType } from '../types';
import {
  KILIFI_LOCATIONS,
  OPPORTUNITY_TYPES,
  OPPORTUNITY_TYPE_LABELS,
} from '../utils/constants';
import { Button } from './Button';

export interface OpportunityFilterState {
  search: string;
  type: OpportunityType | '';
  location: string;
  verifiedOnly: boolean;
}

interface OpportunityFiltersProps {
  filters: OpportunityFilterState;
  onChange: (next: OpportunityFilterState) => void;
  onReset: () => void;
}

export function OpportunityFilters({
  filters,
  onChange,
  onReset,
}: OpportunityFiltersProps) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.type) ||
    Boolean(filters.location) ||
    !filters.verifiedOnly;

  return (
    <section
      aria-label="Filter opportunities"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs"
    >
      <div className="grid gap-3 md:grid-cols-12 md:items-end">
        <div className="md:col-span-5">
          <label
            htmlFor="opp-search"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Search
          </label>
          <div className="relative mt-1.5">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="opp-search"
              type="search"
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="Role, skill, or organization..."
              className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="opp-type-filter"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Category
          </label>
          <select
            id="opp-type-filter"
            value={filters.type}
            onChange={(e) =>
              onChange({ ...filters, type: e.target.value as OpportunityType | '' })
            }
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
          >
            <option value="">All Categories</option>
            {OPPORTUNITY_TYPES.map((type) => (
              <option key={type} value={type}>
                {OPPORTUNITY_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="opp-location-filter"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Location
          </label>
          <select
            id="opp-location-filter"
            value={filters.location}
            onChange={(e) => onChange({ ...filters, location: e.target.value })}
            className="mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-200"
          >
            <option value="">All of Kilifi County</option>
            {KILIFI_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-1 flex md:justify-end">
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              aria-label="Clear all filters"
              leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
              className="w-full md:w-auto"
            >
              Reset
            </Button>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={filters.verifiedOnly}
            onChange={(e) =>
              onChange({ ...filters, verifiedOnly: e.target.checked })
            }
            className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
          />
          <span>Show verified opportunities only</span>
        </label>
      </div>
    </section>
  );
}
