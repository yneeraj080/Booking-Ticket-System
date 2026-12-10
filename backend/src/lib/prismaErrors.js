/** True when Prisma rejected a write because it would break a unique constraint. */
export function isUniqueViolation(error) {
  return error?.code === 'P2002';
}

/** True when an update/delete targeted a record that does not exist. */
export function isRecordNotFound(error) {
  return error?.code === 'P2025';
}
