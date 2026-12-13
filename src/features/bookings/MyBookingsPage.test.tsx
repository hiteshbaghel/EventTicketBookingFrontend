import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_STORAGE_KEY } from '../../api/client';
import { MyBookingsPage } from './MyBookingsPage';

const CONFIRMED_BOOKING = {
  id: 10,
  eventId: 1,
  eventCode: 'ROCK-2030',
  eventName: 'Rock Night',
  tickets: 2,
  totalPrice: 3000.0,
  status: 'CONFIRMED',
  bookedAt: '2026-12-13T09:00:00Z',
  cancelledAt: null,
};

const CANCELLED_BOOKING = {
  id: 9,
  eventId: 2,
  eventCode: 'JAZZ-2030',
  eventName: 'Jazz Evening',
  tickets: 1,
  totalPrice: 1200.0,
  status: 'CANCELLED',
  bookedAt: '2026-12-12T09:00:00Z',
  cancelledAt: '2026-12-12T10:00:00Z',
};

describe('MyBookingsPage', () => {
  beforeEach(() => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'user-jwt');
    vi.restoreAllMocks();
  });

  it('renders bookings, shows Cancel only for CONFIRMED, and updates status on cancel', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify([CONFIRMED_BOOKING, CANCELLED_BOOKING]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ...CONFIRMED_BOOKING,
            status: 'CANCELLED',
            cancelledAt: '2026-12-13T09:15:00Z',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Rock Night')).toBeInTheDocument();
    });

    expect(screen.getByText('Jazz Evening')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /all \(2\)/i })).toBeInTheDocument();
    const cancelButtons = screen.getAllByRole('button', { name: /cancel booking/i });
    expect(cancelButtons).toHaveLength(1);

    await user.click(screen.getByRole('tab', { name: /cancelled \(1\)/i }));
    expect(screen.queryByText('Rock Night')).not.toBeInTheDocument();
    expect(screen.getByText('Jazz Evening')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /all \(2\)/i }));
    await user.click(screen.getAllByRole('button', { name: /cancel booking/i })[0]);

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /cancel booking/i })).not.toBeInTheDocument();
    });
    expect(screen.getAllByText('CANCELLED')).toHaveLength(2);
  });

  it('displays 409 error message when cancellation fails after event start', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(JSON.stringify([CONFIRMED_BOOKING]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 409,
            message: 'Cannot cancel a booking after the event has started',
            requestId: 'cancel-409',
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <MyBookingsPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Rock Night')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /cancel booking/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(
        'Cannot cancel a booking after the event has started',
      );
    });
  });
});
