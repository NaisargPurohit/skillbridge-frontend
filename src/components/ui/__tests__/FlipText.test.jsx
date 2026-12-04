import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { FlipText } from '../FlipText.jsx';

describe('FlipText', () => {
  it('splits characters with data-char and --flip-* variables while preserving full heading text', async () => {
    const { container } = render(
      <h1 aria-label="Skills meet real work.">
        <FlipText>Skills meet real work.</FlipText>
      </h1>
    );

    const heading = screen.getByRole('heading', { level: 1, name: 'Skills meet real work.' });
    expect(heading).toBeInTheDocument();
    expect(heading.textContent).toBe('Skills meet real work.');

    const chars = container.querySelectorAll('[data-char]');
    expect(chars.length).toBe('Skillsmeetrealwork.'.length);
    expect(chars[0]).toHaveAttribute('data-char', 'S');
    expect(chars[0].style.getPropertyValue('--flip-duration')).toBe('2.2s');
    expect(chars[0].style.getPropertyValue('--flip-delay')).toBe('0s');
    expect(chars[0].style.getPropertyValue('--flip-iteration')).toBe('infinite');
    expect(chars[1].style.getPropertyValue('--flip-delay')).not.toBe('0s');

    const visualWrapper = container.querySelector('[aria-hidden="true"]');
    expect(visualWrapper).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('renders plain static text when reduced is true', () => {
    const { container } = render(
      <h1 aria-label="Skills meet real work.">
        <FlipText reduced>Skills meet real work.</FlipText>
      </h1>
    );

    expect(container.querySelectorAll('[data-char]').length).toBe(0);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Skills meet real work.');
  });
});
