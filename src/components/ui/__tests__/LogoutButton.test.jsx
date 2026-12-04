import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { LogoutButton } from '../LogoutButton.jsx';

describe('LogoutButton', () => {
  it('renders with accessible name "Log out" and calls onClick', async () => {
    const onClick = vi.fn();
    const { container } = render(<LogoutButton onClick={onClick} />);

    const btn = screen.getByRole('button', { name: 'Log out' });
    expect(btn).toBeInTheDocument();
    expect(btn).toHaveAttribute('type', 'button');

    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('supports compact variant and custom label', () => {
    render(<LogoutButton compact label="Sign out" />);
    const btn = screen.getByRole('button', { name: 'Log out' });
    expect(btn).toBeInTheDocument();
    expect(screen.getByText('Sign out')).toHaveAttribute('aria-hidden', 'true');
  });
});
