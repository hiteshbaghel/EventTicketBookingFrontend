import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_STORAGE_KEY } from '../../api/client';
import { AdminEventsPage } from './AdminEventsPage';

const SAMPLE_EVENT = {
  id: 1,
  eventCode: 'ROCK-2030',
  name: 'Rock Night',
  venue: 'Mumbai Arena',
  category: 'CONCERT',
  startsAt: '2030-05-01T18:00:00Z',
  price: 1500.0,
  seatsAvailable: 100,
};

describe('AdminEventsPage and EventForm', () => {
  beforeEach(() => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'admin-jwt');
    vi.restoreAllMocks();
  });

  it('creates a new event and handles 409 duplicate eventCode conflict', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      // Initial list
      .mockResolvedValueOnce(
        new Response(JSON.stringify([SAMPLE_EVENT]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // 409 duplicate code on create
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 409,
            message: 'Event code already exists',
            requestId: 'admin-409',
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      // Successful create
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            id: 2,
            eventCode: 'CONF-2030',
            name: 'AI Conf',
            venue: 'Pune Expo',
            category: 'CONFERENCE',
            startsAt: '2030-09-10T10:00:00Z',
            price: 2000.0,
            seatsAvailable: 50,
          }),
          { status: 201, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <AdminEventsPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Rock Night')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /create event/i }));

    await user.type(screen.getByLabelText(/event code/i), 'ROCK-2030');
    await user.type(screen.getByLabelText(/event name/i), 'AI Conf');
    await user.type(screen.getByLabelText(/venue/i), 'Pune Expo');
    await user.selectOptions(screen.getByLabelText(/category/i), 'CONFERENCE');
    await user.click(screen.getByRole('button', { name: /starts at/i }));
    await user.selectOptions(screen.getByLabelText(/starts at \(local time\) year/i), '2030');
    await user.selectOptions(screen.getByLabelText(/starts at \(local time\) month/i), '8');
    await user.click(screen.getByRole('button', { name: '10' }));
    await user.click(screen.getByRole('button', { name: '9:00 AM' }));
    await user.click(screen.getByRole('button', { name: /done/i }));
    await user.clear(screen.getByLabelText(/price/i));
    await user.type(screen.getByLabelText(/price/i), '2000');
    await user.clear(screen.getByLabelText(/seats available/i));
    await user.type(screen.getByLabelText(/seats available/i), '50');

    await user.click(screen.getByRole('button', { name: /save event/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Event code already exists');
    });

    await user.clear(screen.getByLabelText(/event code/i));
    await user.type(screen.getByLabelText(/event code/i), 'conf-2030');
    await user.click(screen.getByRole('button', { name: /save event/i }));

    await waitFor(() => {
      expect(screen.getByText('AI Conf')).toBeInTheDocument();
    });
  });

  it('adds seats and surfaces clear 409 message when deleting an event with bookings', async () => {
    const user = userEvent.setup();
    const fetchMock = vi
      .fn()
      // Initial list
      .mockResolvedValueOnce(
        new Response(JSON.stringify([SAMPLE_EVENT]), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // POST /api/events/1/add-seats
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...SAMPLE_EVENT, seatsAvailable: 150 }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      )
      // DELETE /api/events/1 -> 409 conflict
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: 409,
            message: 'Request conflicts with existing data',
            requestId: 'del-409',
          }),
          { status: 409, headers: { 'Content-Type': 'application/json' } },
        ),
      );
    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter>
        <AdminEventsPage />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByText('Rock Night')).toBeInTheDocument();
    });

    // Add seats
    await user.click(screen.getByRole('button', { name: /add seats/i }));
    const seatsInput = screen.getByLabelText(/seats to add/i);
    await user.clear(seatsInput);
    await user.type(seatsInput, '50');
    await user.click(screen.getByRole('button', { name: /confirm add seats/i }));

    await waitFor(() => {
      expect(screen.getByText(/150 seats/i)).toBeInTheDocument();
    });

    // Delete with 409 conflict
    await user.click(screen.getByRole('button', { name: /delete/i }));
    await user.click(screen.getByRole('button', { name: /confirm delete/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/cannot be deleted/i);
    });
  });
});
