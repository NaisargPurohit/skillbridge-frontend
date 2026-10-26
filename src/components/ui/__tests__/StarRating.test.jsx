import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { StarRating } from '../StarRating.jsx';

function StarRatingWrapper({ initial = 3, onChange = vi.fn() }) {
  const [val, setVal] = useState(initial);

  const handleChange = (newVal) => {
    setVal(newVal);
    onChange(newVal);
  };

  return <StarRating value={val} onChange={handleChange} max={5} label="Task Score" />;
}

describe('StarRating Accessibility & Keyboard Navigation', () => {
  it('renders radiogroup and passes axe check', async () => {
    const { container } = render(<StarRatingWrapper initial={3} />);
    const group = screen.getByRole('radiogroup');
    expect(group).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('increments rating on ArrowRight/ArrowUp and decrements on ArrowLeft/ArrowDown', () => {
    const onChange = vi.fn();
    render(<StarRatingWrapper initial={3} onChange={onChange} />);

    const star3 = screen.getByRole('radio', { name: /3 of 5 stars/i });
    star3.focus();

    // ArrowRight: 3 -> 4
    fireEvent.keyDown(star3, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(4);

    // ArrowUp: 4 -> 5
    fireEvent.keyDown(star3, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith(5);

    // ArrowLeft: 5 -> 4
    fireEvent.keyDown(star3, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(4);

    // ArrowDown: 4 -> 3
    fireEvent.keyDown(star3, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it('jumps to minimum with Home and maximum with End', () => {
    const onChange = vi.fn();
    render(<StarRatingWrapper initial={3} onChange={onChange} />);

    const star3 = screen.getByRole('radio', { name: /3 of 5 stars/i });
    star3.focus();

    // Home -> 1
    fireEvent.keyDown(star3, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith(1);

    // End -> 5
    fireEvent.keyDown(star3, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(5);
  });
});
