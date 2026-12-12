import { Search, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES } from '../../utils/categories.js';
import { pluralize } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { SelectField, TextField } from '../ui/Field.jsx';
import { Modal } from '../ui/Modal.jsx';

const countActive = (values) => Object.values(values).filter((value) => value !== '').length;

function FilterFields({ values, onChange }) {
  const bind = (field) => ({
    value: values[field],
    onChange: (event) => onChange(field, event.target.value),
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <TextField label="Search" type="search" placeholder="Search events by name" inputClassName="pl-10" {...bind('name')} />
        <Search className="pointer-events-none absolute bottom-3 left-3.5 size-4 text-on-surface-muted" aria-hidden="true" />
      </div>
      <TextField label="Venue" placeholder="Any city or venue" {...bind('venue')} />
      <SelectField label="Category" {...bind('category')}>
        <option value="">All categories</option>
        {CATEGORIES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>

      <div className="flex flex-col gap-4 border-t border-outline-variant pt-4">
        <TextField label="Date from" type="date" {...bind('dateFrom')} />
        <TextField label="Date to" type="date" {...bind('dateTo')} />
      </div>

      <div className="grid grid-cols-2 gap-3 border-t border-outline-variant pt-4">
        <TextField label="Min price (₹)" type="number" min="0" placeholder="0" inputClassName="font-mono" {...bind('minPrice')} />
        <TextField label="Max price (₹)" type="number" min="0" placeholder="5000" inputClassName="font-mono" {...bind('maxPrice')} />
      </div>
    </div>
  );
}

export function FilterSidebar({ values, onChange, onClear }) {
  return (
    <aside aria-label="Event filters" className="hidden w-72 shrink-0 lg:sticky lg:top-24 lg:block">
      <div className="flex flex-col gap-5 rounded-2xl border border-outline-variant bg-surface p-5 shadow-card lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-title-md font-bold">
            <SlidersHorizontal className="size-4 text-primary" aria-hidden="true" />
            Filters
          </h2>
          <Button variant="ghost" size="sm" onClick={onClear} disabled={countActive(values) === 0}>
            Clear filters
          </Button>
        </div>
        <FilterFields values={values} onChange={onChange} />
      </div>
    </aside>
  );
}

export function FilterDialogButton({ values, onChange, onClear, resultCount }) {
  const [open, setOpen] = useState(false);
  const active = countActive(values);
  const close = () => setOpen(false);

  return (
    <>
      <Button
        variant="secondary"
        className="lg:hidden"
        aria-haspopup="dialog"
        aria-label={active > 0 ? `Filters, ${active} active` : 'Filters'}
        onClick={() => setOpen(true)}
      >
        <SlidersHorizontal className="size-4" aria-hidden="true" />
        Filters
        {active > 0 && (
          <span aria-hidden="true" className="min-w-5 rounded-full bg-primary px-1.5 text-label-md text-on-primary tabular-nums">
            {active}
          </span>
        )}
      </Button>

      {open && (
        <Modal
          title="Filters"
          description="Results update as you type."
          size="sm"
          onClose={close}
          footer={
            <>
              <Button variant="ghost" onClick={onClear} disabled={active === 0}>
                Clear filters
              </Button>
              <Button onClick={close}>
                {resultCount === undefined ? 'Show results' : `Show ${pluralize(resultCount, 'event')}`}
              </Button>
            </>
          }
        >
          <FilterFields values={values} onChange={onChange} />
        </Modal>
      )}
    </>
  );
}
