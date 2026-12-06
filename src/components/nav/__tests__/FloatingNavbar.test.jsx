import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, within, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '../../../lib/theme/ThemeContext.jsx';
import { FloatingNavbar } from '../FloatingNavbar.jsx';

function renderNavbar({ initialEntry = '/about', variant = 'surface', isAuthenticated = false } = {}) {
  return render(
    <ThemeProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <FloatingNavbar
          variant={variant}
          isAuthenticated={isAuthenticated}
          navLinks={[
            { label: 'Explore Tasks', href: '/tasks' },
            { label: 'About us', href: '/about' },
            { label: 'Contact', href: '/contact' },
          ]}
        />
      </MemoryRouter>
    </ThemeProvider>
  );
}

describe('FloatingNavbar auth links and active states', () => {
  it('links Sign In to /login and Get Started to /register in desktop surface navbar', () => {
    renderNavbar({ initialEntry: '/about', variant: 'surface' });

    const nav = screen.getByRole('navigation', { name: 'Main Navigation' });
    const signIn = within(nav).getByRole('link', { name: 'Sign In' });
    const getStarted = within(nav).getByRole('link', { name: 'Get Started' });

    expect(signIn).toHaveAttribute('href', '/login');
    expect(getStarted).toHaveAttribute('href', '/register');
    expect(signIn).not.toHaveAttribute('aria-current');
    expect(getStarted).not.toHaveAttribute('aria-current');
  });

  it('marks Sign In as aria-current="page" on /login and Get Started on /register', () => {
    const { unmount } = renderNavbar({ initialEntry: '/login', variant: 'surface' });
    const loginNav = screen.getByRole('navigation', { name: 'Main Navigation' });
    expect(within(loginNav).getByRole('link', { name: 'Sign In' })).toHaveAttribute('aria-current', 'page');
    expect(within(loginNav).getByRole('link', { name: 'Get Started' })).not.toHaveAttribute('aria-current');
    expect(within(loginNav).getByRole('link', { name: 'Get Started' })).toHaveAttribute('href', '/register');
    unmount();

    renderNavbar({ initialEntry: '/register', variant: 'surface' });
    const regNav = screen.getByRole('navigation', { name: 'Main Navigation' });
    expect(within(regNav).getByRole('link', { name: 'Get Started' })).toHaveAttribute('aria-current', 'page');
    expect(within(regNav).getByRole('link', { name: 'Sign In' })).not.toHaveAttribute('aria-current');
    expect(within(regNav).getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', '/login');
  });

  it('sets targets and aria-current="page" in mobile drawer', () => {
    const { unmount } = renderNavbar({ initialEntry: '/login', variant: 'surface' });
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));

    const mobileNavLogin = screen.getByRole('navigation', { name: 'Mobile Navigation' });
    const mobileSignIn = within(mobileNavLogin).getByRole('link', { name: 'Sign In' });
    const mobileGetStarted = within(mobileNavLogin).getByRole('link', { name: 'Get Started' });

    expect(mobileSignIn).toHaveAttribute('href', '/login');
    expect(mobileSignIn).toHaveAttribute('aria-current', 'page');
    expect(mobileGetStarted).toHaveAttribute('href', '/register');
    expect(mobileGetStarted).not.toHaveAttribute('aria-current');
    unmount();

    renderNavbar({ initialEntry: '/register', variant: 'surface' });
    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));

    const mobileNavReg = screen.getByRole('navigation', { name: 'Mobile Navigation' });
    expect(within(mobileNavReg).getByRole('link', { name: 'Get Started' })).toHaveAttribute('aria-current', 'page');
    expect(within(mobileNavReg).getByRole('link', { name: 'Sign In' })).not.toHaveAttribute('aria-current');
  });

  it('links Login to /login and Sign up to /register in hero navbar (desktop and mobile)', () => {
    renderNavbar({ initialEntry: '/', variant: 'hero' });

    const nav = screen.getByRole('navigation', { name: 'Main Navigation' });
    expect(within(nav).getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login');
    expect(within(nav).getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register');

    fireEvent.click(screen.getByRole('button', { name: 'Open navigation' }));
    const mobileNav = screen.getByRole('navigation', { name: 'Mobile Navigation' });
    expect(within(mobileNav).getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login');
    expect(within(mobileNav).getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register');
  });
});
