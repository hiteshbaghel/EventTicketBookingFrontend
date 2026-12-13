import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../../api/client';
import { AuthProvider } from '../auth/AuthContext';
import { AppRoutes } from '../../routes/AppRoutes';

describe('HomePage with Header, Footer, and animated Login/Register switcher', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('renders Header, Footer, Hero, and toggles smoothly between Login and Register tabs', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>,
    );

    // Header & Footer present
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute(
      'href',
      'https://www.linkedin.com/in/hiteshbaghel/',
    );
    expect(screen.getByRole('link', { name: /portfolio/i })).toHaveAttribute(
      'href',
      'https://www.hiteshbaghel.in',
    );

    // Hero headline & redesigned sections
    expect(screen.getByRole('heading', { name: /book unforgettable live events/i })).toBeInTheDocument();
    expect(screen.getByText('Rock Night Live Arena')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /every stage, arena, and venue in one place/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /from discovery to confirmed seat in three steps/i })).toBeInTheDocument();

    // Defaults to Sign In tab
    expect(screen.getByRole('button', { name: /^sign in$/i })).toBeInTheDocument();
    expect(screen.queryByLabelText(/full name/i)).not.toBeInTheDocument();

    // Switch to Register tab
    await user.click(screen.getByRole('tab', { name: /create account/i }));

    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /create account/i })).toBeInTheDocument();

    // Switch back to Sign In tab
    await user.click(screen.getByRole('tab', { name: /sign in/i }));
    expect(screen.queryByLabelText(/full name/i)).not.toBeInTheDocument();
  });

  it('submits Login from HomePage and navigates to /events on success', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/api/auth/login')) {
          return Promise.resolve(
            new Response(
              JSON.stringify({
                token: 'home-jwt-token',
                name: 'Alice',
                email: 'alice@example.com',
                role: 'USER',
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            ),
          );
        }
        return Promise.resolve(
          new Response(JSON.stringify([]), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          }),
        );
      }),
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /^sign in$/i }));

    await waitFor(
      () => {
        expect(screen.getByRole('heading', { name: /upcoming events/i })).toBeInTheDocument();
      },
      { timeout: 5000 },
    );
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('home-jwt-token');
  });

  it('shows authenticated welcome actions on HomePage when already signed in', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'valid-jwt');
    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ name: 'Alice', email: 'alice@example.com', role: 'USER' }),
    );

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ id: 2, email: 'alice@example.com', role: 'USER' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    );

    render(
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('link', { name: /browse upcoming events/i })).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: /view my bookings/i })).toBeInTheDocument();
  });
});
