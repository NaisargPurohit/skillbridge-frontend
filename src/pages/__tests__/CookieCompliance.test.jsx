import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthContext } from '../../features/auth/AuthContext.jsx';
import { ToastProvider } from '../../components/ui/Toast.jsx';
import { PrivacyPage } from '../PrivacyPage.jsx';
import { TermsPage } from '../TermsPage.jsx';
import { CookieNotice } from '../../components/ui/CookieNotice.jsx';

function renderWithProviders(ui) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const mockAuth = {
    user: null,
    isAuthenticated: false,
    logout: () => {},
  };
  return render(
    <AuthContext.Provider value={mockAuth}>
      <ToastProvider>
        <QueryClientProvider client={queryClient}>
          <MemoryRouter>{ui}</MemoryRouter>
        </QueryClientProvider>
      </ToastProvider>
    </AuthContext.Provider>
  );
}

describe('Cookie Compliance Disclosures (Part 5.1)', () => {
  it('CookieNotice discloses essential httpOnly token session cookie and sb_cookie_consent preference cookie', () => {
    document.cookie = 'sb_cookie_consent=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    renderWithProviders(<CookieNotice />);

    expect(screen.getByText(/httpOnly token session cookie/i)).toBeInTheDocument();
    expect(screen.getByText(/sb_cookie_consent/i)).toBeInTheDocument();
    expect(screen.getByText(/zero tracking or advertising cookies/i)).toBeInTheDocument();
  });

  it('PrivacyPage explicitly discloses both httpOnly token session cookie and sb_cookie_consent preference cookie', () => {
    renderWithProviders(<PrivacyPage />);

    expect(screen.getByText(/one essential httpOnly token session cookie/i)).toBeInTheDocument();
    expect(screen.getByText(/sb_cookie_consent/i)).toBeInTheDocument();
    expect(screen.getByText(/zero tracking or advertising cookies/i)).toBeInTheDocument();
  });

  it('TermsPage explicitly discloses both httpOnly token session cookie and sb_cookie_consent preference cookie', () => {
    renderWithProviders(<TermsPage />);

    expect(screen.getByText(/one essential httpOnly token session cookie/i)).toBeInTheDocument();
    expect(screen.getByText(/sb_cookie_consent/i)).toBeInTheDocument();
    expect(screen.getByText(/No tracking or advertising cookies are ever used/i)).toBeInTheDocument();
  });
});
