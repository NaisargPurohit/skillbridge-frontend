import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { FaqButton } from '../FaqButton.jsx';

describe('FaqButton', () => {
  it('renders link to /faq with accessible name "FAQs" and decorative tooltip', async () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/']}>
        <FaqButton />
      </MemoryRouter>
    );

    const link = screen.getByRole('link', { name: 'FAQs' });
    expect(link).toHaveAttribute('href', '/faq');
    expect(link).not.toHaveAttribute('aria-current');
    expect(screen.getByText('FAQ')).toHaveAttribute('aria-hidden', 'true');

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('sets aria-current="page" when on /faq', () => {
    render(
      <MemoryRouter initialEntries={['/faq']}>
        <FaqButton />
      </MemoryRouter>
    );

    const link = screen.getByRole('link', { name: 'FAQs' });
    expect(link).toHaveAttribute('aria-current', 'page');
  });
});
