import { apiRequest } from './client';
import type {
  AddSeatsRequest,
  EventRequest,
  EventResponse,
  EventSearchParams,
} from './types';

export function listEvents(): Promise<EventResponse[]> {
  return apiRequest<EventResponse[]>('/api/events', { method: 'GET' });
}

export function buildEventSearchQuery(params: EventSearchParams): string {
  const search = new URLSearchParams();
  if (params.name?.trim()) search.set('name', params.name.trim());
  if (params.venue?.trim()) search.set('venue', params.venue.trim());
  if (params.category) search.set('category', params.category);
  if (params.from) search.set('from', params.from);
  if (params.to) search.set('to', params.to);
  if (params.minPrice !== undefined && params.minPrice !== '') {
    search.set('minPrice', String(params.minPrice));
  }
  if (params.maxPrice !== undefined && params.maxPrice !== '') {
    search.set('maxPrice', String(params.maxPrice));
  }
  return search.toString();
}

export function searchEvents(params: EventSearchParams): Promise<EventResponse[]> {
  const query = buildEventSearchQuery(params);
  if (!query) {
    return listEvents();
  }
  return apiRequest<EventResponse[]>(`/api/events/search?${query}`, { method: 'GET' });
}

export function createEvent(payload: EventRequest): Promise<EventResponse> {
  return apiRequest<EventResponse>('/api/events', {
    method: 'POST',
    body: payload,
  });
}

export function updateEvent(id: number, payload: EventRequest): Promise<EventResponse> {
  return apiRequest<EventResponse>(`/api/events/${id}`, {
    method: 'PUT',
    body: payload,
  });
}

export function addEventSeats(id: number, payload: AddSeatsRequest): Promise<EventResponse> {
  return apiRequest<EventResponse>(`/api/events/${id}/add-seats`, {
    method: 'POST',
    body: payload,
  });
}

export function deleteEvent(id: number): Promise<void> {
  return apiRequest<void>(`/api/events/${id}`, {
    method: 'DELETE',
  });
}
