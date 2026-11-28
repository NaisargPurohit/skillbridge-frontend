import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { axe } from 'jest-axe';
import { ProfileSkillsManager } from '../components/ProfileSkillsManager.jsx';

function renderWithQuery(ui) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      {ui}
    </QueryClientProvider>
  );
}

describe('ProfileSkillsManager Component', () => {
  it('renders skills count, existing skills chips, and passes axe audit', async () => {
    const existingSkills = [
      { skill: 'React', level: 4 },
      { skill: 'Python', level: 3 },
    ];
    const { container } = renderWithQuery(
      <ProfileSkillsManager skills={existingSkills} onChange={() => {}} />
    );

    expect(screen.getByText('2/15 skills added')).toBeInTheDocument();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Python')).toBeInTheDocument();

    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('normalizes alias input via POST /api/skills/normalize when adding a skill', async () => {
    const user = userEvent.setup();
    const onChangeSpy = vi.fn();

    renderWithQuery(
      <ProfileSkillsManager skills={[]} onChange={onChangeSpy} />
    );

    const input = await screen.findByRole('combobox', { name: /search approved skill/i });
    await waitFor(() => {
      expect(input).not.toBeDisabled();
    });

    await user.type(input, 'python programming');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /add skill to profile/i })).not.toBeDisabled();
    });

    const addBtn = screen.getByRole('button', { name: /add skill to profile/i });
    await user.click(addBtn);

    // Normalization should map 'python programming' to canonical 'Python'
    await waitFor(() => {
      expect(onChangeSpy).toHaveBeenCalledWith([
        { skill: 'Python', level: 3 },
      ]);
    });
  });
});
