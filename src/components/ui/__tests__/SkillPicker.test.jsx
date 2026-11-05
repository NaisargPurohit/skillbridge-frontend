import React, { useState } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { SkillPicker } from '../SkillPicker.jsx';

const sampleList = ['React', 'Python', 'UX Research', 'Copywriting'];

function SkillPickerWrapper({ onChange = vi.fn() }) {
  const [val, setVal] = useState({ skill: 'React', level: 3 });

  const handleChange = (newVal) => {
    setVal(newVal);
    onChange(newVal);
  };

  return <SkillPicker list={sampleList} value={val} onChange={handleChange} />;
}

describe('SkillPicker Accessibility & Keyboard Navigation', () => {
  it('renders skill picker combobox and slider, passing axe check', async () => {
    const { container } = render(<SkillPickerWrapper />);
    expect(screen.getByRole('combobox')).toBeInTheDocument();
    expect(screen.getByRole('slider')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('navigates autocomplete options using ArrowDown and selects with Enter', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();
    render(<SkillPickerWrapper onChange={onChange} />);

    const combobox = screen.getByRole('combobox');
    await user.clear(combobox);
    await user.type(combobox, 'py');

    expect(screen.getByRole('listbox')).toBeInTheDocument();

    // Arrow down highlights Python
    fireEvent.keyDown(combobox, { key: 'ArrowDown' });
    fireEvent.keyDown(combobox, { key: 'Enter' });

    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ skill: 'Python' }));
  });

  it('adjusts proficiency level via slider with keyboard arrow keys', () => {
    const onChange = vi.fn();
    render(<SkillPickerWrapper onChange={onChange} />);

    const slider = screen.getByRole('slider', { name: /proficiency level/i });
    expect(slider).toHaveAttribute('aria-valuenow', '3');
    expect(slider).toHaveAttribute('aria-valuemin', '1');
    expect(slider).toHaveAttribute('aria-valuemax', '5');
    expect(slider).toHaveAttribute('aria-valuetext', 'Level 3: Intermediate (Independent work)');
    expect(slider.style.background).toContain('linear-gradient');

    // ArrowRight increases from 3 to 4
    fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ level: 4 }));

    // ArrowLeft decreases from 4 back to 3
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ level: 3 }));

    // Home jumps to min (1)
    fireEvent.keyDown(slider, { key: 'Home' });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ level: 1 }));

    // End jumps to max (5)
    fireEvent.keyDown(slider, { key: 'End' });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ level: 5 }));

    // Change event
    fireEvent.change(slider, { target: { value: '2' } });
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ level: 2 }));
  });
});
