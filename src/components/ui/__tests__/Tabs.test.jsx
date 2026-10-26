import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { Tabs } from '../Tabs.jsx';

const sampleTabs = [
  { id: 'tab1', label: 'First Tab', content: <p>Panel 1 Content</p> },
  { id: 'tab2', label: 'Second Tab', content: <p>Panel 2 Content</p> },
  { id: 'tab3', label: 'Third Tab', content: <p>Panel 3 Content</p> },
];

describe('Tabs Accessibility & Keyboard Navigation', () => {
  it('renders tabs and passes axe check', async () => {
    const { container } = render(<Tabs tabs={sampleTabs} />);
    expect(screen.getByRole('tablist')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('switches tabs and focuses via ArrowRight and ArrowLeft', () => {
    render(<Tabs tabs={sampleTabs} />);

    const tab1 = screen.getByRole('tab', { name: /first tab/i });
    const tab2 = screen.getByRole('tab', { name: /second tab/i });
    const tab3 = screen.getByRole('tab', { name: /third tab/i });

    tab1.focus();
    expect(document.activeElement).toBe(tab1);

    // ArrowRight moves to Tab 2
    fireEvent.keyDown(tab1, { key: 'ArrowRight' });
    expect(tab2).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Panel 2 Content')).toBeInTheDocument();

    // ArrowRight moves to Tab 3
    fireEvent.keyDown(tab2, { key: 'ArrowRight' });
    expect(tab3).toHaveAttribute('aria-selected', 'true');

    // ArrowRight wraps around to Tab 1
    fireEvent.keyDown(tab3, { key: 'ArrowRight' });
    expect(tab1).toHaveAttribute('aria-selected', 'true');

    // ArrowLeft wraps around backwards to Tab 3
    fireEvent.keyDown(tab1, { key: 'ArrowLeft' });
    expect(tab3).toHaveAttribute('aria-selected', 'true');
  });

  it('supports Home and End keys to jump to first and last tabs', () => {
    render(<Tabs tabs={sampleTabs} />);

    const tab1 = screen.getByRole('tab', { name: /first tab/i });
    const tab3 = screen.getByRole('tab', { name: /third tab/i });

    tab1.focus();

    // End key jumps to last tab
    fireEvent.keyDown(tab1, { key: 'End' });
    expect(tab3).toHaveAttribute('aria-selected', 'true');

    // Home key jumps to first tab
    fireEvent.keyDown(tab3, { key: 'Home' });
    expect(tab1).toHaveAttribute('aria-selected', 'true');
  });
});
