export type Role = 'USER' | 'ADMIN';

export type EventCategory = 'CONCERT' | 'CONFERENCE' | 'SPORTS' | 'THEATRE';

export type BookingStatus = 'CONFIRMED' | 'CANCELLED';

export interface ApiError {
  status: number;
  message: string;
  requestId?: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  name: string;
  email: string;
  role: Role;
}

export interface MeResponse {
  id: number;
  email: string;
  role: Role;
}

export interface EventResponse {
  id: number;
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export interface EventRequest {
  eventCode: string;
  name: string;
  venue: string;
  category: EventCategory;
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export interface EventSearchParams {
  name?: string;
  venue?: string;
  category?: EventCategory | '';
  from?: string;
  to?: string;
  minPrice?: number | '';
  maxPrice?: number | '';
}

export interface AddSeatsRequest {
  seats: number;
}

export interface BookRequest {
  tickets: number;
}

export interface BookingResponse {
  id: number;
  eventId: number;
  eventCode: string;
  eventName: string;
  tickets: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
}

export interface AuthUser {
  id?: number;
  name?: string;
  email: string;
  role: Role;
}
