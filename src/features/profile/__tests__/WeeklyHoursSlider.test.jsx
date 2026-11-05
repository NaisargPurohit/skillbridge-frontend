import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { WeeklyHoursSlider } from '../components/WeeklyHoursSlider.jsx';

function WeeklyHoursSliderWrapper({ initialValue = 8, onChange = vi.fn() }) {
  const [val, setVal] = useState(initialValue);

  const handleChange = (newVal) => {
    setVal(newVal);
    onChange(newVal);
  };

  return <WeeklyHoursSlider value={val} onChange={handleChange} />;
}

describe('WeeklyHoursSlider Component', () => {
  it('renders slider role, accessible name, value, and passes axe check', async () => {
    const { container } = render(<WeeklyHoursSliderWrapper initialValue={8} />);
    const slider = screen.getByRole('slider', { name: /weekly availability/i });

    expect(slider).toBeInTheDocument();
    expect(slider).toHaveAttribute('aria-valuenow', '8');
    expect(slider).toHaveAttribute('aria-valuemin', '1');
    expect(slider).toHaveAttribute('aria-valuemax', '40');
    expect(slider).toHaveAttribute(
      'aria-valuetext',
      '8 hours per week. Moderate contributor (~2-4 tasks per week)'
    );
    expect(slider.style.background).toContain('linear-gradient');

    expect(await axe(container)).toHaveNoViolations();
  });

  it('handles keyboard navigation with arrow keys, Home, and End', () => {
    const onChange = vi.fn();
    render(<WeeklyHoursSliderWrapper initialValue={10} onChange={onChange} />);

    const slider = screen.getByRole('slider', { name: /weekly availability/i });
    expect(slider).toHaveAttribute('aria-valuenow', '10');

    // ArrowRight increments from 10 to 11
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(11);

    // ArrowLeft decrements from 11 back to 10
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(10);

    // ArrowUp increments from 10 to 11
    fireEvent.keyDown(slider, { key: 'ArrowUp' });
    expect(onChange).toHaveBeenLastCalledWith(11);

    // ArrowDown decrements from 11 back to 10
    fireEvent.keyDown(slider, { key: 'ArrowDown' });
    expect(onChange).toHaveBeenLastCalledWith(10);

    // Home jumps to min (1)
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith(1);

    // End jumps to max (40)
    fireEvent.keyDown(slider, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(40);
  });

  it('updates value and calls onChange on range change event', () => {
    const onChange = vi.fn();
    render(<WeeklyHoursSliderWrapper initialValue={8} onChange={onChange} />);

    const slider = screen.getByRole('slider', { name: /weekly availability/i });
    fireEvent.change(slider, { target: { value: '25' } });

    expect(onChange).toHaveBeenCalledWith(25);
  });
});
