import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { VyoraLogo } from './components/brand/VyoraLogo';
import { StudioProvider } from './context/StudioContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedAdminRoute } from './components/layout/AdminLayout';

beforeEach(() => {
  globalThis.fetch = vi.fn().mockRejectedValue(new Error('offline unit test')) as unknown as typeof fetch;
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

describe('VYORA Studio Branding & Frontend Route Protection', () => {
  it('renders VYORA wordmark cleanly', async () => {
    render(
      <StudioProvider>
        <VyoraLogo />
      </StudioProvider>,
    );
    await waitFor(() => {
      expect(screen.getByText('VYORA')).toBeTruthy();
    });
  });

  it('does not render protected admin content when unauthenticated', async () => {
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <AuthProvider>
          <ProtectedAdminRoute>
            <div>SECRET_ADMIN_PANEL</div>
          </ProtectedAdminRoute>
        </AuthProvider>
      </MemoryRouter>,
    );
    await waitFor(() => {
      expect(screen.queryByText('SECRET_ADMIN_PANEL')).toBeNull();
    });
  });
});
