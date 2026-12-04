import React, { useState } from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { FaqAccordion } from '../FaqAccordion.jsx';

const ITEMS = [
  { id: 'q1', question: 'First question?', answer: 'First answer.' },
  { id: 'q2', question: 'Second question?', answer: 'Second answer.' },
  { id: 'q3', question: 'Third question?', answer: 'Third answer.' },
];

function Harness() {
  const [openId, setOpenId] = useState('q1');
  return (
    <FaqAccordion
      items={ITEMS}
      openId={openId}
      onToggle={(id) => setOpenId((prev) => (prev === id ? null : id))}
    />
  );
}

describe('FaqAccordion', () => {
  it('toggles items with only one open at a time and sets proper ARIA attributes', async () => {
    const { container } = render(<Harness />);

    const b1 = screen.getByRole('button', { name: 'First question?' });
    const b2 = screen.getByRole('button', { name: 'Second question?' });

    expect(b1).toHaveAttribute('aria-expanded', 'true');
    expect(b1).toHaveAttribute('aria-controls', 'faq-panel-q1');
    expect(b2).toHaveAttribute('aria-expanded', 'false');

    const p1 = document.getElementById('faq-panel-q1');
    const p2 = document.getElementById('faq-panel-q2');
    expect(p1).toHaveAttribute('role', 'region');
    expect(p1).toHaveAttribute('aria-labelledby', b1.id);
    expect(p2).toHaveAttribute('inert', '');

    fireEvent.click(b2);
    expect(b1).toHaveAttribute('aria-expanded', 'false');
    expect(b2).toHaveAttribute('aria-expanded', 'true');
    expect(p1).toHaveAttribute('inert', '');
    expect(p2).not.toHaveAttribute('inert');

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('supports ArrowDown, ArrowUp, Home, End keyboard navigation', () => {
    render(<Harness />);
    const b1 = screen.getByRole('button', { name: 'First question?' });
    const b2 = screen.getByRole('button', { name: 'Second question?' });
    const b3 = screen.getByRole('button', { name: 'Third question?' });

    b1.focus();
    fireEvent.keyDown(b1, { key: 'ArrowDown' });
    expect(b2).toHaveFocus();

    fireEvent.keyDown(b2, { key: 'End' });
    expect(b3).toHaveFocus();

    fireEvent.keyDown(b3, { key: 'Home' });
    expect(b1).toHaveFocus();

    fireEvent.keyDown(b1, { key: 'ArrowUp' });
    expect(b3).toHaveFocus();
  });
});
