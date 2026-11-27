import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { CookieNotice } from '../CookieNotice.jsx';

describe('CookieNotice Component', () => {
  beforeEach(() => {
    document.cookie = 'sb_cookie_consent=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
  });
  it('renders privacy-first cookie notice with explanation and link to privacy policy', () => {
    render(
      <MemoryRouter>
        <CookieNotice />
      </MemoryRouter>
    );

    const region = screen.getByRole('region', { name: /cookie and privacy notice/i });
    expect(region).toBeInTheDocument();

    expect(screen.getByText(/Privacy-First Architecture/i)).toBeInTheDocument();
    expect(
      screen.getByText(/SkillBridge uses a single, secure session cookie exclusively for account authentication/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/zero advertising cookies, third-party tracking/i)).toBeInTheDocument();

    const privacyLink = screen.getByRole('link', { name: /privacy policy/i });
    expect(privacyLink).toHaveAttribute('href', '/privacy');
  });

  it('dismisses notice when "Got it" button is clicked', () => {
    render(
      <MemoryRouter>
        <CookieNotice />
      </MemoryRouter>
    );

    expect(screen.getByRole('region', { name: /cookie and privacy notice/i })).toBeInTheDocument();

    const gotItButton = screen.getByRole('button', { name: /got it/i });
    fireEvent.click(gotItButton);

    expect(screen.queryByRole('region', { name: /cookie and privacy notice/i })).not.toBeInTheDocument();
  });

  it('dismisses notice when close icon button is clicked', () => {
    render(
      <MemoryRouter>
        <CookieNotice />
      </MemoryRouter>
    );

    const closeButton = screen.getByRole('button', { name: /dismiss cookie notice/i });
    fireEvent.click(closeButton);

    expect(screen.queryByRole('region', { name: /cookie and privacy notice/i })).not.toBeInTheDocument();
  });

  it('passes axe accessibility audit', async () => {
    const { container } = render(
      <MemoryRouter>
        <CookieNotice />
      </MemoryRouter>
    );

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
