import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { App } from './App.jsx';

describe('App skeleton', () => {
  it('renders the brand heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /skillbridge/i })).toBeInTheDocument();
  });

  it('passes automated accessibility checks with jest-axe', async () => {
    const { container } = render(<App />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
