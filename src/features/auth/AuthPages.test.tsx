import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from '../../api/client';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import { AuthProvider } from './AuthContext';
import { LoginPage } from './LoginPage';
import { RegisterPage } from './RegisterPage';

function renderWithAuth(initialEntries: string[]) {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route
            path="/events"
            element={
              <ProtectedRoute>
                <div>Events Dashboard</div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="ADMIN">
                <div>Admin Console</div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe('Auth flow, LoginPage, RegisterPage, and ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('validates login fields and displays 401 ApiError without clearing inputs', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 401,
            message: 'Invalid email or password',
            requestId: 'req-login-fail',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    renderWithAuth(['/login']);

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    });

    expect(screen.getByLabelText(/email/i)).toHaveValue('alice@example.com');
    expect(screen.getByLabelText(/password/i)).toHaveValue('wrongpass');
  });

  it('logs in successfully, persists token & user, and redirects to /events', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            token: 'jwt-token-123',
            name: 'Alice',
            email: 'alice@example.com',
            role: 'USER',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    renderWithAuth(['/login']);

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText('Events Dashboard')).toBeInTheDocument();
    });

    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBe('jwt-token-123');
    expect(JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || '{}')).toMatchObject({
      name: 'Alice',
      email: 'alice@example.com',
      role: 'USER',
    });
  });

  it('validates registration password length client-side and handles 409 conflict', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 409,
          message: 'Email already registered',
          requestId: 'req-reg-409',
        }),
        { status: 409, headers: { 'Content-Type': 'application/json' } },
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    renderWithAuth(['/register']);

    await user.type(screen.getByLabelText(/full name/i), 'Alice');
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), '123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 6 characters/i);
    expect(fetchMock).not.toHaveBeenCalled();

    await user.clear(screen.getByLabelText(/password/i));
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Email already registered');
    });
  });

  it('hydrates persisted token via /api/auth/me and blocks USER role from /admin', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'valid-user-jwt');
    localStorage.setItem(
      USER_STORAGE_KEY,
      JSON.stringify({ name: 'Alice', email: 'alice@example.com', role: 'USER' }),
    );

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ id: 2, email: 'alice@example.com', role: 'USER' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    renderWithAuth(['/admin']);

    await waitFor(() => {
      expect(screen.getByText('Events Dashboard')).toBeInTheDocument();
    });
    expect(screen.queryByText('Admin Console')).not.toBeInTheDocument();
  });

  it('clears invalid token when /api/auth/me returns 401 on boot and redirects to /login', async () => {
    localStorage.setItem(TOKEN_STORAGE_KEY, 'expired-jwt');
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            status: 401,
            message: 'Authentication required',
            requestId: 'boot-401',
          }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    );

    renderWithAuth(['/events']);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /sign in/i })).toBeInTheDocument();
    });
    expect(localStorage.getItem(TOKEN_STORAGE_KEY)).toBeNull();
  });
});
