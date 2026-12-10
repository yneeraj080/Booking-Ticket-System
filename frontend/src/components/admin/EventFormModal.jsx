import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { useCreateEvent, useUpdateEvent } from '../../hooks/useEvents.js';
import { CATEGORIES } from '../../utils/categories.js';
import { fieldErrors } from '../../utils/errors.js';
import { fromDateTimeLocalValue, toDateTimeLocalValue } from '../../utils/format.js';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import { SelectField, TextAreaField, TextField } from '../ui/Field.jsx';
import { Modal } from '../ui/Modal.jsx';

/** Form state is all strings, exactly what the inputs hold. */
function toFormValues(event) {
  return {
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? '',
    startsAt: toDateTimeLocalValue(event?.startsAt),
    ticketPrice: event ? String(event.ticketPrice) : '',
    seatsAvailable: event ? String(event.seatsAvailable) : '',
    description: event?.description ?? '',
  };
}

const toNumber = (value) => (value === '' ? undefined : Number(value));

/** Converts form strings into the API's types. Blank required fields are left out so the API names them. */
function toPayload(values) {
  return {
    code: values.code.trim() || undefined,
    name: values.name || undefined,
    venue: values.venue || undefined,
    category: values.category || undefined,
    startsAt: fromDateTimeLocalValue(values.startsAt),
    ticketPrice: toNumber(values.ticketPrice),
    seatsAvailable: toNumber(values.seatsAvailable),
    description: values.description.trim() || null,
  };
}

/** Only the fields whose value differs from the original event (PUT accepts partial updates). */
function changedFields(original, edited) {
  return Object.fromEntries(Object.entries(edited).filter(([key, value]) => value !== original[key]));
}

/** Validation details under each field; a duplicate code (409) under the code field. */
function formErrors(error) {
  const errors = fieldErrors(error);
  if (error?.status === 409) errors.code = error.message;
  return errors;
}

/** Create a new event (no `event`) or edit an existing one. */
export function EventFormModal({ event, onClose }) {
  const isEdit = Boolean(event);
  const showToast = useToast();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const mutation = isEdit ? updateEvent : createEvent;

  const [initialValues] = useState(() => toFormValues(event));
  const [values, setValues] = useState(initialValues);
  const errors = formErrors(mutation.error);
  const hasFieldErrors = Object.keys(errors).length > 0;

  const bind = (field) => ({
    value: values[field],
    error: errors[field],
    onChange: (changeEvent) => setValues((current) => ({ ...current, [field]: changeEvent.target.value })),
  });

  const handleSaved = (saved) => {
    showToast(`${saved.name} ${isEdit ? 'updated' : 'created'}`);
    onClose();
  };

  const handleSubmit = (submitEvent) => {
    submitEvent.preventDefault();
    if (!isEdit) {
      createEvent.mutate(toPayload(values), { onSuccess: handleSaved });
      return;
    }
    const changes = changedFields(toPayload(initialValues), toPayload(values));
    if (Object.keys(changes).length === 0) {
      onClose();
      return;
    }
    updateEvent.mutate({ id: event.id, changes }, { onSuccess: handleSaved });
  };

  return (
    <Modal
      size="lg"
      title={isEdit ? 'Edit event' : 'Create event'}
      description="Event details, ticket pricing and seat capacity."
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="event-form" loading={mutation.isPending}>
            Save event
          </Button>
        </>
      }
    >
      {mutation.error && !hasFieldErrors && <Alert>{mutation.error.message}</Alert>}

      <form id="event-form" onSubmit={handleSubmit} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TextField
          label="Event code"
          hint="3–30 letters, numbers or hyphens"
          inputClassName="font-mono uppercase"
          {...bind('code')}
        />
        <SelectField label="Category" {...bind('category')}>
          <option value="">Choose a category</option>
          {CATEGORIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </SelectField>
        <TextField label="Name" className="sm:col-span-2" {...bind('name')} />
        <TextField label="Venue" className="sm:col-span-2" {...bind('venue')} />
        <TextField label="Date & time" type="datetime-local" className="sm:col-span-2" {...bind('startsAt')} />
        <TextField label="Ticket price (₹)" type="number" min="0" step="0.01" inputClassName="font-mono" {...bind('ticketPrice')} />
        <TextField label="Seats available" type="number" min="0" step="1" inputClassName="font-mono" {...bind('seatsAvailable')} />
        <TextAreaField label="Description" className="sm:col-span-2" {...bind('description')} />
      </form>
    </Modal>
  );
}
