import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from '../../routes/index.jsx';
import { ECONOMY } from '../../config/economy.js';
import { queryClient } from '../../lib/api/query.js';

describe('Static, Legal, and Trust Pages (Prompt F27)', () => {
  beforeEach(() => {
    queryClient.clear();
  });

  describe('/about (How it works)', () => {
    it('renders the 5-step workflow, economy fairness rules, and no-cash-value disclaimers', async () => {
      const router = createMemoryRouter(routes, {
        initialEntries: ['/about'],
      });

      const { container } = render(<RouterProvider router={router} />);

      // Workflow heading & 5 steps
      expect(await screen.findByRole('heading', { name: /The Five-Step Workflow/i })).toBeInTheDocument();
      expect(screen.getByText('Explore & Match')).toBeInTheDocument();
      expect(screen.getByText('Apply & Stake')).toBeInTheDocument();
      expect(screen.getByText('Do the Work')).toBeInTheDocument();
      expect(screen.getByText('Two-Way Blind Review')).toBeInTheDocument();
      expect(screen.getByText('Build Your Impact Passport')).toBeInTheDocument();

      // Economy token rules from config
      expect(screen.getByText(new RegExp(`${ECONOMY.INITIAL_WELCOME_COINS} SkillCoins`, 'i'))).toBeInTheDocument();
      expect(screen.getAllByText(new RegExp(`\\+${ECONOMY.TASK_COMPLETED_REWARD}`, 'i')).length).toBeGreaterThan(0);
      expect(screen.getByText(new RegExp(`${ECONOMY.PREMIUM_7_DAYS_COST} / ${ECONOMY.PREMIUM_30_DAYS_COST} Coins`, 'i'))).toBeInTheDocument();
      expect(screen.getAllByText(new RegExp(`${ECONOMY.PAID_WORK_CLAIM_STAKE}-Coin Stake`, 'i')).length).toBeGreaterThan(0);

      // What platform does not do
      expect(screen.getByRole('heading', { name: /What SkillBridge Does Not Do/i })).toBeInTheDocument();
      expect(screen.getByText(/No Financial Payments/i)).toBeInTheDocument();
      expect(screen.getByText(/No Direct File Uploads/i)).toBeInTheDocument();

      // Plain language promise
      expect(screen.getByText(/SkillCoins have no cash value and cannot be bought/i)).toBeInTheDocument();

      // jest-axe check
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('/faq (Knowledge Base Accordion)', () => {
    it('renders categories from faq.json, toggles accordion panels, and supports keyboard navigation', async () => {
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/faq'],
      });

      const { container } = render(<RouterProvider router={router} />);

      expect(await screen.findByRole('heading', { name: /Frequently Asked Questions/i })).toBeInTheDocument();

      // Find first question button
      const firstQuestionBtn = screen.getByRole('button', { name: /Do SkillCoins have real cash value\?/i });
      expect(firstQuestionBtn).toBeInTheDocument();
      expect(firstQuestionBtn).toHaveAttribute('aria-expanded', 'true'); // First is open by default

      // Click to collapse
      await user.click(firstQuestionBtn);
      expect(firstQuestionBtn).toHaveAttribute('aria-expanded', 'false');

      // Click to expand
      await user.click(firstQuestionBtn);
      expect(firstQuestionBtn).toHaveAttribute('aria-expanded', 'true');

      // Check second question
      const secondQuestionBtn = screen.getByRole('button', { name: /How do students earn SkillCoins\?/i });
      expect(secondQuestionBtn).toHaveAttribute('aria-expanded', 'false');

      // Arrow navigation
      firstQuestionBtn.focus();
      expect(firstQuestionBtn).toHaveFocus();
      await user.keyboard('{ArrowDown}');
      expect(secondQuestionBtn).toHaveFocus();

      // Toggle via Enter
      await user.keyboard('{Enter}');
      expect(secondQuestionBtn).toHaveAttribute('aria-expanded', 'true');

      // Search filtering
      const searchInput = screen.getByRole('searchbox', { name: /Search FAQ/i });
      await user.type(searchInput, 'uploads');
      expect(screen.getByRole('button', { name: /Can I upload files directly to SkillBridge\?/i })).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Do SkillCoins have real cash value\?/i })).not.toBeInTheDocument();

      // Clear search
      await user.clear(searchInput);

      // jest-axe check
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('/terms (Terms & Honor Code)', () => {
    it('renders terms with no cash value, AI review policy, and moderation rules', async () => {
      const router = createMemoryRouter(routes, {
        initialEntries: ['/terms'],
      });

      const { container } = render(<RouterProvider router={router} />);

      expect(await screen.findByRole('heading', { name: /Platform Terms & Student Honor Code/i })).toBeInTheDocument();
      expect(screen.getByText(/1\. Nature of SkillCoins & Virtual Economy/i)).toBeInTheDocument();
      expect(screen.getByText(/2\. No Financial Payments/i)).toBeInTheDocument();
      expect(screen.getByText(/3\. No Direct File Uploads/i)).toBeInTheDocument();
      expect(screen.getByText(/4\. Task Scopes & Estimated Hours/i)).toBeInTheDocument();
      expect(screen.getByText(/5\. Two-Way Blind Reviews/i)).toBeInTheDocument();
      expect(screen.getByText(/6\. Academic Integrity & AI Drafts/i)).toBeInTheDocument();
      expect(screen.getByText(/7\. Moderation & Content Removal/i)).toBeInTheDocument();

      // Verify AI drafts rule
      expect(screen.getByText(/AI drafts must be reviewed and verified by the student prior to submission/i)).toBeInTheDocument();

      // jest-axe check
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('/privacy (Privacy Policy & Retention)', () => {
    it('renders privacy info, fetches retention from GET /api/privacy/retention, and passes axe audit', async () => {
      const router = createMemoryRouter(routes, {
        initialEntries: ['/privacy'],
      });

      const { container } = render(<RouterProvider router={router} />);

      expect(await screen.findByRole('heading', { name: /Your Privacy & Data Protection/i })).toBeInTheDocument();
      expect(screen.getByText(/Single Secure Session Cookie/i)).toBeInTheDocument();
      expect(screen.getByText(/Profile-View Behaviour & Visibility Controls/i)).toBeInTheDocument();

      // Retention schedule items from mock API
      await waitFor(() => {
        expect(screen.getByText(/5 years after graduation or last activity for verification/i)).toBeInTheDocument();
      });
      expect(screen.getByText(/90 days for security review and anomaly detection/i)).toBeInTheDocument();

      // Export / Delete info
      expect(screen.getByText(/How to Export or Delete Your Data/i)).toBeInTheDocument();

      // Disclosures box from GET /api/privacy/disclosures
      expect(await screen.findByTestId('privacy-disclosure-box')).toBeInTheDocument();
      expect(screen.getByText(/Campus Organisation Visibility Transparency/i)).toBeInTheDocument();

      // jest-axe check
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });

    it('renders data export button and delete account dialog when authenticated', async () => {
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/privacy'],
      });

      render(<RouterProvider router={router} />);

      const exportBtn = await screen.findByTestId('export-data-btn');
      expect(exportBtn).toBeInTheDocument();

      const deleteBtn = screen.getByTestId('delete-account-btn');
      expect(deleteBtn).toBeInTheDocument();
      await user.click(deleteBtn);

      expect(screen.getByRole('heading', { name: /Delete Account & Anonymize Data/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/Account Password/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/Type "DELETE" to confirm/i)).toBeInTheDocument();
    });
  });

  describe('/accessibility (Accessibility Statement)', () => {
    it('renders WCAG 2.2 AA target, known gaps, and contact information', async () => {
      const router = createMemoryRouter(routes, {
        initialEntries: ['/accessibility'],
      });

      const { container } = render(<RouterProvider router={router} />);

      expect(await screen.findByRole('heading', { name: /Commitment to Inclusive Digital Access/i })).toBeInTheDocument();
      expect(screen.getAllByText(/WCAG.*2\.2 Level AA/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/Full Keyboard Navigation/i)).toBeInTheDocument();
      expect(screen.getByText(/Reduced Motion Support/i)).toBeInTheDocument();

      // Known gaps
      expect(screen.getByRole('heading', { name: /Known Gaps & Workarounds/i })).toBeInTheDocument();
      expect(screen.getByText(/Interactive Canvas Sequences/i)).toBeInTheDocument();

      // Feedback contact
      expect(screen.getByText('accessibility@skillbridge.edu')).toBeInTheDocument();

      // jest-axe check
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('/contact (Contact & Support)', () => {
    it('renders marked placeholder address, validates contact form, and passes axe audit', async () => {
      const user = userEvent.setup();
      const router = createMemoryRouter(routes, {
        initialEntries: ['/contact'],
      });

      const { container } = render(<RouterProvider router={router} />);

      expect(await screen.findByRole('heading', { name: /Get in Touch with SkillBridge/i })).toBeInTheDocument();

      // Address with visible TODO
      expect(screen.getByText(/TODO: Replace with official campus office room address/i)).toBeInTheDocument();

      // Form validation
      const submitBtn = screen.getByRole('button', { name: /Send Inquiry/i });
      await user.click(submitBtn);

      expect(await screen.findByText('Please enter your name.')).toBeInTheDocument();
      expect(screen.getByText('Please enter your campus or personal email.')).toBeInTheDocument();
      expect(screen.getByText('Please provide details about your inquiry.')).toBeInTheDocument();

      // Fill out form
      const nameInput = screen.getByLabelText(/Your Full Name/i);
      const emailInput = screen.getByLabelText(/Campus or Personal Email/i);
      const messageInput = screen.getByLabelText(/Your Message/i);

      await user.type(nameInput, 'Alex Chen');
      await user.type(emailInput, 'alex@skillbridge.edu');
      await user.type(messageInput, 'Need assistance with accessibility screen reader.');

      await user.click(submitBtn);

      // Submission confirmation
      expect(await screen.findByRole('heading', { name: /Message Received/i })).toBeInTheDocument();
      expect(screen.getByText(/Thank you for reaching out, Alex Chen\./i)).toBeInTheDocument();

      // jest-axe check
      const results = await axe(container);
      expect(results).toHaveNoViolations();
    });
  });

  describe('Footer Navigation Links', () => {
    it('resolves all footer links cleanly to their real routes', async () => {
      const paths = ['/about', '/faq', '/terms', '/privacy', '/accessibility', '/contact'];

      for (const path of paths) {
        const router = createMemoryRouter(routes, {
          initialEntries: [path],
        });
        const { unmount } = render(<RouterProvider router={router} />);
        // Heading should render for every page without hitting NotFound
        expect(screen.queryByText(/Bridge Not Found/i)).not.toBeInTheDocument();
        unmount();
      }
    });
  });
});
