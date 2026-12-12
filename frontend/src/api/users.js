import { apiRequest } from './client.js';
export const updateProfile = (changes) => apiRequest('/users/me', { method: 'PATCH', body: changes });

export const changePassword = (passwords) => apiRequest('/users/me/password', { method: 'PUT', body: passwords });
