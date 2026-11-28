import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from '../EmptyState.jsx';
import { Building2 } from 'lucide-react';

describe('EmptyState Component', () => {
  it('renders default Inbox icon when icon prop is omitted', () => {
    render(<EmptyState title="No Items Found" description="Try adjusting your filters." />);
    expect(screen.getByText('No Items Found')).toBeInTheDocument();
    expect(screen.getByText('Try adjusting your filters.')).toBeInTheDocument();
  });

  it('renders correctly when icon prop is passed as a React element', () => {
    render(
      <EmptyState
        icon={<Building2 data-testid="custom-element-icon" className="h-8 w-8" />}
        title="No Organisations"
      />
    );
    expect(screen.getByTestId('custom-element-icon')).toBeInTheDocument();
    expect(screen.getByText('No Organisations')).toBeInTheDocument();
  });

  it('renders correctly without throwing when icon prop is a component constructor (e.g. Lucide Building2)', () => {
    render(
      <EmptyState
        icon={Building2}
        title="Pending Verifications"
        description="No organisations are currently awaiting review."
      />
    );
    expect(screen.getByText('Pending Verifications')).toBeInTheDocument();
    expect(screen.getByText('No organisations are currently awaiting review.')).toBeInTheDocument();
  });
});
