export function fieldErrors(error) {
  const errors = {};
  for (const { field, message } of error?.details ?? []) {
    if (field && !errors[field]) errors[field] = message;
  }
  return errors;
}
