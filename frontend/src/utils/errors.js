/**
 * Maps an ApiError's validation details to `{ fieldName: message }` (first message per field),
 * ready to show next to form inputs.
 */
export function fieldErrors(error) {
  const errors = {};
  for (const { field, message } of error?.details ?? []) {
    if (field && !errors[field]) errors[field] = message;
  }
  return errors;
}
