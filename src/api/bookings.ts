import { apiRequest } from './client';
import type { BookingResponse, BookRequest } from './types';

export function bookEvent(eventId: number, payload: BookRequest): Promise<BookingResponse> {
  return apiRequest<BookingResponse>(`/api/events/${eventId}/book`, {
    method: 'POST',
    body: payload,
  });
}

export function getMyBookings(): Promise<BookingResponse[]> {
  return apiRequest<BookingResponse[]>('/api/bookings/me', {
    method: 'GET',
  });
}

export function cancelBooking(bookingId: number): Promise<BookingResponse> {
  return apiRequest<BookingResponse>(`/api/bookings/${bookingId}/cancel`, {
    method: 'POST',
  });
}
