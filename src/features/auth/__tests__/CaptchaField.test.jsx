import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { CaptchaField } from '../components/CaptchaField.jsx';

describe('CaptchaField component', () => {
  it('renders nothing when provider is "off" or unset', () => {
    const { container, rerender } = render(
      <CaptchaField onChange={vi.fn()} provider="off" />
    );
    expect(container.firstChild).toBeNull();
    expect(screen.queryByTestId('captcha-field')).toBeNull();

    rerender(<CaptchaField onChange={vi.fn()} provider="" />);
    expect(container.firstChild).toBeNull();
  });

  it('renders security widget when provider is set to a valid provider', () => {
    render(<CaptchaField onChange={vi.fn()} provider="turnstile" />);

    expect(screen.getByTestId('captcha-field')).toBeInTheDocument();
    expect(screen.getByText(/cloudflare turnstile/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/verify with cloudflare turnstile/i)).toBeInTheDocument();
  });

  it('invokes onChange with token when user interacts with verification checkbox', async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    render(<CaptchaField onChange={handleChange} provider="turnstile" />);

    const checkbox = screen.getByRole('checkbox', {
      name: /verify with cloudflare turnstile/i,
    });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(handleChange).toHaveBeenCalledWith(expect.stringContaining('captcha_turnstile_'));
    expect(screen.getByText(/verification passed/i)).toBeInTheDocument();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
    expect(handleChange).toHaveBeenCalledWith('');
  });

  it('displays error message when error prop is provided', () => {
    render(
      <CaptchaField
        onChange={vi.fn()}
        provider="recaptcha"
        error="Please complete the security check"
      />
    );

    const errorEl = screen.getByRole('alert');
    expect(errorEl).toHaveTextContent(/please complete the security check/i);
  });
});

