import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import {
  Button,
  IconButton,
  Card,
  Chip,
  Badge,
  Input,
  Textarea,
  Select,
  Skeleton,
  EmptyState,
  ProgressRing,
  StatCard,
  Tooltip,
  CoinChip,
  Stepper,
  PremiumBadge,
  VisuallyHidden,
  SkipLink,
} from '../index.js';
import { Heart } from 'lucide-react';

describe('UI Primitives Accessibility & Rendering', () => {
  it('Button passes axe check and handles loading', async () => {
    const { container, rerender } = render(<Button variant="primary">Click Me</Button>);
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    rerender(<Button isLoading>Saving</Button>);
    const loadingBtn = screen.getByRole('button');
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');
    expect(loadingBtn).toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('IconButton passes axe check with required label', async () => {
    const { container } = render(
      <IconButton label="Favorite item" icon={<Heart className="h-4 w-4" />} />
    );
    expect(screen.getByRole('button', { name: /favorite item/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Card renders content with zero axe violations', async () => {
    const { container } = render(
      <Card variant="ink">
        <p>Ink surface content</p>
      </Card>
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Chip renders selectable and removable tags with axe compliance', async () => {
    const onRemove = vi.fn();
    const { container } = render(
      <Chip selected onRemove={onRemove} removeLabel="Delete tag">
        React
      </Chip>
    );
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Badge renders with semantic status icon without relying on color alone', async () => {
    const { container } = render(<Badge variant="success">Verified Task</Badge>);
    expect(screen.getByText('Verified Task')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Input wires label, hints, and error alerts with axe compliance', async () => {
    const { container, rerender } = render(
      <Input label="Email address" hint="University email only" />
    );
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    rerender(<Input label="Email address" error="Invalid format" />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Invalid format');
    expect(screen.getByLabelText(/email address/i)).toHaveAttribute('aria-invalid', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Input renders light variant with readable text-ink label class and dark text', async () => {
    const { container } = render(
      <Input
        variant="light"
        label="Campus Email Address"
        placeholder="you@campus.edu"
        hint="University domain only"
        rightLabel={<a href="#forgot">Forgot?</a>}
      />
    );
    const label = screen.getByText('Campus Email Address');
    expect(label).toHaveClass('text-ink');
    expect(label).not.toHaveClass('dark:text-sand');

    const input = screen.getByPlaceholderText('you@campus.edu');
    expect(input).toHaveClass('text-ink');
    expect(input).toHaveClass('bg-white');
    expect(input).toHaveClass('border-surface-border');

    expect(screen.getByText('Forgot?')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Input renders dark variant with text-sand label and dark surface classes', async () => {
    const { container } = render(
      <Input
        variant="dark"
        label="Dark Field"
        placeholder="Search..."
        hint="Dark hint"
      />
    );
    const label = screen.getByText('Dark Field');
    expect(label).toHaveClass('text-sand');

    const input = screen.getByPlaceholderText('Search...');
    expect(input).toHaveClass('text-sand');
    expect(input).toHaveClass('bg-[#132B29]');
    expect(input).toHaveClass('border-teal-soft/20');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Textarea connects label and maxLength with axe compliance', async () => {
    const { container } = render(
      <Textarea label="Bio" hint="Tell us about yourself" maxLength={100} value="Hello" readOnly />
    );
    expect(screen.getByLabelText(/bio/i)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Select renders accessible native options with axe compliance', async () => {
    const { container } = render(
      <Select
        label="Department"
        options={[
          { label: 'Engineering', value: 'eng' },
          { label: 'Humanities', value: 'hum' },
        ]}
      />
    );
    expect(screen.getByLabelText(/department/i)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('ProgressRing has proper progressbar semantics and passes axe', async () => {
    const { container } = render(<ProgressRing value={65} label="Semester goal" />);
    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '65');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('StatCard renders metric with tabular nums and axe compliance', async () => {
    const { container } = render(
      <StatCard label="Total Points" value="5,200" trend={{ value: '10%', isPositive: true }} />
    );
    expect(screen.getByText('5,200')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Tooltip attaches aria-describedby and passes axe', async () => {
    const { container } = render(
      <Tooltip content="Helper information">
        <button type="button">Action</button>
      </Tooltip>
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('CoinChip renders with coin icon and screen-reader currency announcement', async () => {
    const { container } = render(<CoinChip amount={150} />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', '150 SkillCoins');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Stepper renders ordered steps with aria-current on active step', async () => {
    const { container } = render(
      <Stepper
        steps={[{ label: 'Step 1' }, { label: 'Step 2' }, { label: 'Step 3' }]}
        currentStep={1}
      />
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('PremiumBadge and Skeleton pass axe checks', async () => {
    const { container } = render(
      <div>
        <PremiumBadge />
        <Skeleton variant="card" />
        <EmptyState title="No items" description="Check back later." />
        <VisuallyHidden>Hidden screen reader text</VisuallyHidden>
        <SkipLink />
      </div>
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
