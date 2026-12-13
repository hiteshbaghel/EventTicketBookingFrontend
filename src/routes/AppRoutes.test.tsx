import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../api/client';
import { AuthProvider } from '../features/auth/AuthContext';
import { AppRoutes } from './AppRoutes';

describe('AppRoutes & Navbar role visibility', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('hides Admin nav link for USER role and shows it for ADMIN role', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'user-jwt');
    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ name: 'Alice', email: 'alice@example.com', role: 'USER' }),
    );

    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/api/auth/me')) {
          return Promise.resolve(
            new Response(JSON.stringify({ id: 2, email: 'alice@example.com', role: 'USER' }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            }),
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

    const { unmount } = render(
      <MemoryRouter initialEntries={['/events']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Events' })).toBeInTheDocument();
    });
    expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument();

    unmount();

    localStorage.setItem(TOKEN_STORAGE_KEY, 'admin-jwt');
    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ name: 'Admin', email: 'admin@example.com', role: 'ADMIN' }),
    );
    vi.stubGlobal(
      'fetch',
      vi.fn((input: RequestInfo | URL) => {
        const url = String(input);
        if (url.endsWith('/api/auth/me')) {
          return Promise.resolve(
            new Response(JSON.stringify({ id: 1, email: 'admin@example.com', role: 'ADMIN' }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            }),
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
      <MemoryRouter initialEntries={['/admin']}>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Admin' })).toBeInTheDocument();
    });
    expect(screen.getByRole('heading', { name: /admin console/i })).toBeInTheDocument();
  });
});
