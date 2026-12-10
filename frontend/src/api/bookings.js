import { apiRequest } from './client.js';

export const listMyBookings = () => apiRequest('/bookings/me');
export const cancelBooking = (id) => apiRequest(`/bookings/${id}/cancel`, { method: 'POST' });
