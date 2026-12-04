import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { axe } from 'jest-axe';
import { AuthProvider } from '../AuthContext.jsx';
import { ThemeProvider } from '../../../lib/theme/ThemeContext.jsx';
import { GoogleSignInButton } from '../components/GoogleSignInButton.jsx';

function renderGoogle(props = {}) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <ThemeProvider>
        <AuthProvider>
          <GoogleSignInButton {...props} />
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

describe('GoogleSignInButton', () => {
  beforeEach(() => {
    delete window.google;
    vi.restoreAllMocks();
  });

  it('renders nothing when clientId / VITE_GOOGLE_CLIENT_ID is not set', () => {
    const { container } = renderGoogle({ clientId: '' });
    expect(container).toBeEmptyDOMElement();
  });

  it('renders Google button when clientId is set, signs in existing user, and passes axe', async () => {
    let gsiCallback = null;
    window.google = {
      accounts: {
        id: {
          initialize: vi.fn((cfg) => {
            gsiCallback = cfg.callback;
          }),
          renderButton: vi.fn((el) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = 'Continue with Google';
            el.appendChild(btn);
          }),
        },
      },
    };

    const onSuccess = vi.fn();
    const { container } = renderGoogle({ clientId: 'test-client-id', onSuccess });

    expect(await screen.findByTestId('google-auth-section')).toBeInTheDocument();
    await waitFor(() => expect(window.google.accounts.id.initialize).toHaveBeenCalled());

    const results = await axe(container);
    expect(results).toHaveNoViolations();

    gsiCallback({ credential: 'mock-google-credential-student' });
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  });

  it('handles NEEDS_PROFILE by showing Finish your profile form and resubmitting', async () => {
    const user = userEvent.setup();
    let gsiCallback = null;
    window.google = {
      accounts: {
        id: {
          initialize: vi.fn((cfg) => {
            gsiCallback = cfg.callback;
          }),
          renderButton: vi.fn((el) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = 'Continue with Google';
            el.appendChild(btn);
          }),
        },
      },
    };

    const onSuccess = vi.fn();
    renderGoogle({ clientId: 'test-client-id', onSuccess });

    await waitFor(() => expect(gsiCallback).toBeTypeOf('function'));
    gsiCallback({ credential: 'mock-google-credential-new' });

    expect(await screen.findByTestId('google-finish-profile-form')).toBeInTheDocument();
    await user.type(screen.getByLabelText(/college or institution/i), 'BMS College of Engineering');
    await user.click(screen.getByTestId('google-finish-submit'));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
  });
});
