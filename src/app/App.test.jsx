import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { App } from './App.jsx';

describe('App skeleton', () => {
  it('renders the brand heading and link to /dev/ui', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { level: 1, name: /skillbridge/i })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /open \/dev\/ui component showcase/i })
    ).toBeInTheDocument();
  });

  it('passes automated accessibility checks with jest-axe', async () => {
    const { container } = render(
      <MemoryRouter>
        <App />
      </MemoryRouter>
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
