import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES } from '../../utils/categories.js';
import { Button } from '../ui/Button.jsx';
import { SelectField, TextField } from '../ui/Field.jsx';

/**
 * Search and filter controls for the catalogue. Fully controlled: `values` holds the
 * current inputs and `onChange(field, value)` reports edits. On small screens the
 * panel folds behind a "Filters" button.
 */
export function EventFilters({ values, onChange, onClear }) {
  const [openOnMobile, setOpenOnMobile] = useState(false);
  const bind = (field) => ({
    value: values[field],
    onChange: (event) => onChange(field, event.target.value),
  });

  return (
    <section aria-label="Event filters" className="flex flex-col gap-3">
      <Button
        variant="secondary"
        className="self-start md:hidden"
        aria-expanded={openOnMobile}
        aria-controls="event-filters"
        onClick={() => setOpenOnMobile((open) => !open)}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
      </Button>

      <div
        id="event-filters"
        className={`${openOnMobile ? 'flex' : 'hidden'} flex-col gap-4 rounded-2xl border border-outline-variant bg-surface p-4 shadow-card sm:p-6 md:flex`}
      >
        <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <TextField label="Search" type="search" placeholder="Search events by name" inputClassName="pl-10" {...bind('name')} />
            <Search className="pointer-events-none absolute bottom-3 left-3.5 size-4 text-on-surface-muted" aria-hidden="true" />
          </div>
          <TextField label="Venue" placeholder="Any city or venue" className="md:col-span-3" {...bind('venue')} />
          <SelectField label="Category" className="md:col-span-3" {...bind('category')}>
            <option value="">All categories</option>
            {CATEGORIES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
          <div className="flex md:col-span-2 md:justify-end">
            <Button variant="ghost" onClick={onClear}>
              Clear filters
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-outline-variant pt-4 md:grid-cols-4">
          <TextField label="Date from" type="date" {...bind('dateFrom')} />
          <TextField label="Date to" type="date" {...bind('dateTo')} />
          <TextField label="Min price (₹)" type="number" min="0" placeholder="0" inputClassName="font-mono" {...bind('minPrice')} />
          <TextField label="Max price (₹)" type="number" min="0" placeholder="5000" inputClassName="font-mono" {...bind('maxPrice')} />
        </div>
      </div>
    </section>
  );
}
