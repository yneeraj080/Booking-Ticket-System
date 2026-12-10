/** Persists the logged-in session ({ token, user }) across page reloads. */
const STORAGE_KEY = 'stagepass.session';

export function getSession() {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return session?.token && session?.user ? session : null;
  } catch {
    return null; // Corrupt value: behave as logged out.
  }
}

export function saveSession(session) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY);
}
