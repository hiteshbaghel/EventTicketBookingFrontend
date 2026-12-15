import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_STORAGE_KEY } from '../../api/client';
import { EventsPage } from './EventsPage';

const UPCOMING_EVENT = {
  id: 1,
  eventCode: 'ROCK-2030',
  name: 'Rock Night',
  venue: 'Mumbai Arena',
  category: 'CONCERT',
  startsAt: '2030-05-01T18:00:00Z',
  price: 1500.0,
  seatsAvailable: 10,
};

const SOLD_OUT_EVENT = {
  id: 2,
  eventCode: 'TECH-2030',
  name: 'Tech Summit',
  venue: 'Bengaluru Hall',
  category: 'CONFERENCE',
  startsAt: '2030-06-01T09:00:00Z',
  price: 2500.0,
  seatsAvailable: 0,
};

const PAST_EVENT = {
  id: 3,
  eventCode: 'OLD-2020',
  name: 'Retro Derby',
  venue: 'Delhi Stadium',
  category: 'SPORTS',
  startsAt: '2020-01-01T10:00:00Z',
  price: 500.0,
  seatsAvailable: 25,
};

describe('EventsPage, EventFilters, and BookTicketModal', () => {
  beforeEach(() => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'user-jwt');
    vi.restoreAllMocks();
  });

  it('disables Book button for sold-out and started events, and allows booking whole-number tickets', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      // Initial GET /api/events
      .mockResolvedValueOnce(
        new Response(JSON.stringify([UPCOMING_EVENT, SOLD_OUT_EVENT, PAST_EVENT]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // POST /api/events/1/book
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 10,
            eventId: 1,
            eventCode: 'ROCK-2030',
            eventName: 'Rock Night',
            tickets: 2,
            totalPrice: 3000.0,
            status: 'CONFIRMED',
            bookedAt: '2026-12-13T10:00:00Z',
            cancelledAt: null,
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Refresh GET /api/events after booking
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify([{ ...UPCOMING_EVENT, seatsAvailable: 8 }, SOLD_OUT_EVENT, PAST_EVENT]),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Rock Night')).toBeInTheDocument();
    });

    expect(screen.getByRole('button', { name: 'Sold Out' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Started' })).toBeDisabled();

    const bookBtn = screen.getByRole('button', { name: /^book$/i });
    expect(bookBtn).toBeEnabled();
    await user.click(bookBtn);

    const ticketsInput = screen.getByLabelText(/number of tickets/i);
    await user.clear(ticketsInput);
    await user.type(ticketsInput, '1.5');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/whole number/i);

    await user.clear(ticketsInput);
    await user.type(ticketsInput, '2');
    expect(screen.getByText(/3,000\.00/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/booking confirmed/i)).toBeInTheDocument();
    });

    const postCall = fetchMock.mock.calls[1] as [string, RequestInit];
    expect(postCall[0]).toContain('/api/events/1/book');
    expect(JSON.parse(postCall[1].body as string)).toEqual({ tickets: 2 });
  });

  it('constructs search query omitting empty params and guards minPrice > maxPrice', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify([UPCOMING_EVENT]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Rock Night')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText(/min price/i), '3000');
    await user.type(screen.getByLabelText(/max price/i), '1000');
    await user.click(screen.getByRole('button', { name: /search/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/min price cannot exceed max price/i);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await user.clear(screen.getByLabelText(/min price/i));
    await user.type(screen.getByLabelText(/min price/i), '500');
    await user.type(screen.getByLabelText(/event name/i), 'rock');
    await user.selectOptions(screen.getByLabelText(/category/i), 'CONCERT');
    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    const searchUrl = (fetchMock.mock.calls[1] as [string])[0];
    expect(searchUrl).toContain('/api/events/search?');
    expect(searchUrl).toContain('name=rock');
    expect(searchUrl).toContain('category=CONCERT');
    expect(searchUrl).toContain('minPrice=500');
    expect(searchUrl).toContain('maxPrice=1000');
    expect(searchUrl).not.toContain('venue=');

    expect(screen.getByText(/no upcoming events match your filters/i)).toBeInTheDocument();
  });

  it('opens custom DateTimePicker popover, picks day & time, and submits from query param', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify([UPCOMING_EVENT]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify([UPCOMING_EVENT]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <EventsPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Rock Night')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /from date & time/i }));
    await user.click(screen.getByRole('button', { name: '15' }));
    await user.click(screen.getByRole('button', { name: '6:00 PM' }));
    await user.click(screen.getByRole('button', { name: /done/i }));

    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(2);
    });
    const searchUrl = (fetchMock.mock.calls[1] as [string])[0];
    expect(searchUrl).toContain('/api/events/search?from=');
  });
});
