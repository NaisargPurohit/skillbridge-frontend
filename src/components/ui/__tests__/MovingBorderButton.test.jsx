import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { MovingBorderButton } from '../MovingBorderButton.jsx';

describe('MovingBorderButton', () => {
  it('renders link with accessible name, aria-current, and decorative moving glow', async () => {
    const { container } = render(
      <MemoryRouter>
        <MovingBorderButton to="/about" active>
          About us
        </MovingBorderButton>
      </MemoryRouter>
    );

    const link = screen.getByRole('link', { name: 'About us' });
    expect(link).toHaveAttribute('href', '/about');
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders primary variant button', () => {
    render(
      <MemoryRouter>
        <MovingBorderButton to="/register" variant="primary">
          Sign up
        </MovingBorderButton>
      </MemoryRouter>
    );
    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/register');
  });
});
