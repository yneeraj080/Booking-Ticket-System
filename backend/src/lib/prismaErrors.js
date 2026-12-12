
export function isUniqueViolation(error) {
  return error?.code === 'P2002';
}
export function isRecordNotFound(error) {
  return error?.code === 'P2025';
}
