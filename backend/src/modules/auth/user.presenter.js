/** The subset of a user record that is safe to send to clients (never the password hash). */
export function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
