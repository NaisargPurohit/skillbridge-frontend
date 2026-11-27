import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { StreakCalendar } from '../components/StreakCalendar.jsx';

describe('StreakCalendar Component (F11 & F20 reusable component)', () => {
  it('renders a 14-day heatmap grid with flame icon and streak count "Day 7"', () => {
    render(<StreakCalendar days={14} streakLabel="Day 7" activeCount={14} />);

    // Flame icon and 'Day 7' count
    const flameIcon = screen.getByTestId('streak-flame-icon');
    expect(flameIcon).toBeInTheDocument();
    expect(screen.getByTestId('streak-count')).toHaveTextContent('Day 7');

    // 14 day cells in the grid
    const cells = screen.getAllByTestId('streak-day-cell');
    expect(cells).toHaveLength(14);
  });

  it('marks 14 active days and includes visible summary chip', () => {
    render(<StreakCalendar days={14} activeCount={14} />);

    const cells = screen.getAllByTestId('streak-day-cell');
    expect(cells).toHaveLength(14);

    cells.forEach((cell) => {
      expect(cell).toHaveAttribute('data-active', 'true');
    });

    expect(screen.getByText('14 Active Days')).toBeInTheDocument();
  });

  it('provides accessible text alternatives via a hidden list of active dates', () => {
    render(<StreakCalendar days={14} activeCount={14} />);

    const hiddenList = screen.getByTestId('streak-active-dates-list');
    expect(hiddenList).toBeInTheDocument();

    const listItems = hiddenList.querySelectorAll('li');
    expect(listItems).toHaveLength(14);
    listItems.forEach((item, idx) => {
      expect(item.textContent).toContain(`Day ${idx + 1}`);
      expect(item.textContent).toContain('Active');
    });
  });

  it('does not rely on colour alone to indicate active days (includes check icon and pattern)', () => {
    render(<StreakCalendar days={14} activeCount={7} />);

    const cells = screen.getAllByTestId('streak-day-cell');
    // First 7 active
    for (let i = 0; i < 7; i++) {
      expect(cells[i]).toHaveAttribute('data-active', 'true');
      const activeIndicator = cells[i].querySelector('.streak-day-active');
      expect(activeIndicator).toHaveClass('opacity-100');
      // Contains SVG check icon
      const checkIcon = cells[i].querySelector('.streak-day-icon');
      expect(checkIcon).toBeInTheDocument();
    }

    // Days 8-14 inactive
    for (let i = 7; i < 14; i++) {
      expect(cells[i]).toHaveAttribute('data-active', 'false');
      const activeIndicator = cells[i].querySelector('.streak-day-active');
      expect(activeIndicator).toHaveClass('opacity-0');
    }
  });

  it('renders all 14 days active by default when reduced motion is enabled', () => {
    render(<StreakCalendar days={14} reduced={true} />);

    const cells = screen.getAllByTestId('streak-day-cell');
    cells.forEach((cell) => {
      expect(cell).toHaveAttribute('data-active', 'true');
    });
  });

  it('renders next milestone badge when nextMilestone prop is provided', () => {
    render(<StreakCalendar days={14} streakLabel="Day 5" activeCount={5} nextMilestone={7} />);

    const milestoneBadge = screen.getByTestId('streak-next-milestone');
    expect(milestoneBadge).toBeInTheDocument();
    expect(milestoneBadge).toHaveTextContent('Next: Day 7');
  });

  it('passes accessibility validation with axe', async () => {
    const { container } = render(<StreakCalendar days={14} activeCount={14} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
