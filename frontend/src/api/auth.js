import { apiRequest } from './client.js';

/** Both resolve to `{ user, token }`. */
export const login = (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials });
export const register = (details) => apiRequest('/auth/register', { method: 'POST', body: details });
