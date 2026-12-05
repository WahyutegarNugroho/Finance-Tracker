import { describe, it, expect, vi, beforeEach } from 'vitest';
import React from 'react';
import { render, screen, act, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const mockPush = vi.fn();
const mockSignOut = vi.fn();
const mockApiGet = vi.fn();
let authStateCallback: ((user: unknown) => void) | null = null;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn((_auth, cb) => {
    authStateCallback = cb;
    return vi.fn();
  }),
  signOut: (...args: unknown[]) => mockSignOut(...args),
}));

vi.mock('@/lib/firebase', () => ({
  auth: { currentUser: null },
}));

vi.mock('@/lib/api', () => ({
  api: {
    get: (...args: unknown[]) => mockApiGet(...args),
    put: vi.fn().mockResolvedValue({}),
  },
}));

import { AuthProvider, useAuth } from '../context/AuthContext';

function TestConsumer() {
  const { user, currency, logout } = useAuth();
  return (
    <div>
      <span data-testid="uid">{user?.uid ?? 'none'}</span>
      <span data-testid="currency">{currency}</span>
      <button type="button" onClick={logout}>
        Logout
      </button>
    </div>
  );
}

describe('AuthContext cache isolation', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    vi.clearAllMocks();
    authStateCallback = null;
    localStorage.clear();
    mockSignOut.mockResolvedValue(undefined);
    mockApiGet.mockResolvedValue({ data: { currency: 'USD' } });
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
  });

  it('clears React Query cache and currency storage on logout', async () => {
    queryClient.setQueryData(['transactions', 'user-a'], [{ id: 'tx-1' }]);
    localStorage.setItem('currency', 'USD');

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TestConsumer />
        </AuthProvider>
      </QueryClientProvider>
    );

    await act(async () => {
      authStateCallback?.({
        uid: 'user-a',
        getIdToken: vi.fn().mockResolvedValue('token-a'),
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('currency')).toHaveTextContent('USD');
    });

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Logout' }));
    });

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1);
    });

    expect(queryClient.getQueryData(['transactions', 'user-a'])).toBeUndefined();
    expect(localStorage.getItem('currency')).toBeNull();
    expect(screen.getByTestId('currency')).toHaveTextContent('IDR');
    expect(mockPush).toHaveBeenCalledWith('/login');
  });

  it('clears previous user cache when auth state switches directly to another uid', async () => {
    queryClient.setQueryData(['budgets', 'user-a'], [{ id: 'b-1' }]);

    render(
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TestConsumer />
        </AuthProvider>
      </QueryClientProvider>
    );

    await act(async () => {
      authStateCallback?.({
        uid: 'user-a',
        getIdToken: vi.fn().mockResolvedValue('token-a'),
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('uid')).toHaveTextContent('user-a');
    });

    mockApiGet.mockResolvedValueOnce({ data: { currency: 'EUR' } });

    await act(async () => {
      authStateCallback?.({
        uid: 'user-b',
        getIdToken: vi.fn().mockResolvedValue('token-b'),
      });
    });

    await waitFor(() => {
      expect(screen.getByTestId('uid')).toHaveTextContent('user-b');
      expect(screen.getByTestId('currency')).toHaveTextContent('EUR');
    });

    expect(queryClient.getQueryData(['budgets', 'user-a'])).toBeUndefined();
  });
});
