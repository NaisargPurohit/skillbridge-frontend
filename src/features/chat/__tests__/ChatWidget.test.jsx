import React from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { axe } from 'jest-axe';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { routes } from '../../../routes/index.jsx';
import { queryClient } from '../../../lib/api/query.js';
import { server } from '../../../mocks/server.js';
import { http, HttpResponse } from 'msw';

describe('Help Chatbot Widget (Prompt F26)', () => {
  beforeEach(() => {
    queryClient.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the floating button on non-hero pages and opens a labelled chat region', async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });

    const { container } = render(<RouterProvider router={router} />);

    // Floating button present
    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    expect(openBtn).toBeInTheDocument();
    expect(openBtn).toHaveAttribute('aria-expanded', 'false');

    // Click to open panel
    await user.click(openBtn);
    expect(openBtn).toHaveAttribute('aria-expanded', 'true');

    // Panel is a labelled region
    const panel = screen.getByRole('region', { name: /SkillBridge Help/i });
    expect(panel).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /SkillBridge Help/i })).toBeInTheDocument();

    // Message log with aria-live polite
    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');

    // Disclaimer note present
    expect(
      screen.getByText(/AI can make mistakes\. Check important details in the/i)
    ).toBeInTheDocument();
    expect(within(panel).getByRole('link', { name: /FAQ/i })).toBeInTheDocument();

    // jest-axe check on open widget
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('sends and receives messages with role labels and handles source "faq" badges', async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });

    render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    await user.click(openBtn);

    const input = screen.getByPlaceholderText(/Ask about tasks, SkillCoins/i);
    const sendBtn = screen.getByRole('button', { name: /Send/i });

    // Send question about coins
    await user.type(input, 'Tell me about SkillCoins');
    expect(screen.getByText('24/500')).toBeInTheDocument();

    await user.click(sendBtn);

    // User message is rendered with "You" role
    expect(screen.getByText('Tell me about SkillCoins')).toBeInTheDocument();
    expect(screen.getAllByText('You').length).toBeGreaterThan(0);

    // Assistant response arrives from FAQ
    const panel = screen.getByRole('region', { name: /SkillBridge Help/i });
    await waitFor(() => {
      expect(within(panel).getByText(/You receive 100 coins on signup/i)).toBeInTheDocument();
    });

    // Contains "From our FAQ" badge
    expect(within(panel).getByText('From our FAQ')).toBeInTheDocument();
    expect(within(panel).getAllByText('SkillBridge Assistant').length).toBeGreaterThan(0);
  });

  it('handles clicking suggested questions', async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(routes, {
      initialEntries: ['/faq'],
    });

    render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    await user.click(openBtn);

    // Suggested questions buttons
    const suggestedBtn = screen.getByRole('button', { name: /How do blind reviews work\?/i });
    expect(suggestedBtn).toBeInTheDocument();

    await user.click(suggestedBtn);

    // Displays sent user message
    expect(screen.getByText('How do blind reviews work?')).toBeInTheDocument();

    // Receives FAQ answer
    await waitFor(() => {
      expect(screen.getByText(/Reviews on SkillBridge are two-way and blind/i)).toBeInTheDocument();
    });
  });

  it('handles AI_UNAVAILABLE, AI_QUOTA, and RATE_LIMITED error states gracefully in UI', async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });

    render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    await user.click(openBtn);

    const input = screen.getByPlaceholderText(/Ask about tasks, SkillCoins/i);
    const sendBtn = screen.getByRole('button', { name: /Send/i });

    // 1. Trigger AI_UNAVAILABLE
    await user.type(input, 'sim_unavailable please');
    await user.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByText(/AI assistant is temporarily unavailable/i)).toBeInTheDocument();
    });

    // 2. Trigger AI_QUOTA
    await user.type(input, 'sim_quota query');
    await user.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByText(/AI assistance quota reached for this session/i)).toBeInTheDocument();
    });

    // 3. Trigger RATE_LIMITED
    await user.type(input, 'sim_rate_limited fast');
    await user.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByText(/You are sending messages too quickly/i)).toBeInTheDocument();
    });
  });

  it('renders friendly message with link to /faq on network error (TypeError) and does not render "Failed to fetch"', async () => {
    const user = userEvent.setup();

    // Reject with network error / TypeError (simulates browser offline, DNS failure, connection refused)
    server.use(
      http.post('*/api/ai/chat', () => {
        return HttpResponse.error();
      })
    );

    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });

    render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    await user.click(openBtn);

    const input = screen.getByPlaceholderText(/Ask about tasks, SkillCoins/i);
    await user.type(input, 'What are the task requirements?');
    await user.click(screen.getByRole('button', { name: /Send/i }));

    // User's message remains in the list
    expect(screen.getByText('What are the task requirements?')).toBeInTheDocument();

    // Friendly message renders
    const panel = screen.getByRole('region', { name: /SkillBridge Help/i });
    await waitFor(() => {
      expect(
        within(panel).getByText(/I can't reach the help service right now/i)
      ).toBeInTheDocument();
    });

    // Link to /faq renders in the message and has correct href
    const faqLinks = within(panel).getAllByRole('link', { name: /faq/i });
    expect(faqLinks.length).toBeGreaterThanOrEqual(2); // One in error message, one in disclaimer note
    const msgFaqLink = faqLinks.find((link) =>
      link
        .closest('.rounded-card')
        ?.textContent.includes("I can't reach the help service right now")
    );
    expect(msgFaqLink).toBeDefined();
    expect(msgFaqLink).toHaveAttribute('href', '/faq');

    // Never renders raw browser "Failed to fetch"
    expect(within(panel).queryByText(/Failed to fetch/i)).toBeNull();

    // Try again action is available
    const tryAgainBtn = within(panel).getByRole('button', { name: /Try again/i });
    expect(tryAgainBtn).toBeInTheDocument();

    // Retrying succeeds when connection is restored
    server.use(
      http.post('*/api/ai/chat', () => {
        return HttpResponse.json({
          success: true,
          data: {
            reply: 'Task requirements are listed on each task card.',
            source: 'model',
            sessionId: 'sess_retry_ok',
          },
        });
      })
    );

    await user.click(tryAgainBtn);

    await waitFor(() => {
      expect(
        within(panel).getByText(/Task requirements are listed on each task card\./i)
      ).toBeInTheDocument();
    });

    // User message remains in the list
    expect(screen.getByText('What are the task requirements?')).toBeInTheDocument();
  });

  it('clears chat history and calls DELETE /api/ai/chat/:sessionId', async () => {
    const user = userEvent.setup();
    let deleteCalled = false;

    server.use(
      http.delete('*/api/ai/chat/:sessionId', () => {
        deleteCalled = true;
        return HttpResponse.json({ success: true, data: { cleared: true } });
      })
    );

    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });

    render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    await user.click(openBtn);

    const input = screen.getByPlaceholderText(/Ask about tasks, SkillCoins/i);
    await user.type(input, 'Test message to be cleared');
    await user.click(screen.getByRole('button', { name: /Send/i }));

    await waitFor(() => {
      expect(screen.getByText('Test message to be cleared')).toBeInTheDocument();
    });

    // Click Clear Chat
    const clearBtn = screen.getByRole('button', { name: /Clear chat history/i });
    await user.click(clearBtn);

    expect(deleteCalled).toBe(true);

    // Initial greeting restored, test message removed
    expect(screen.queryByText('Test message to be cleared')).not.toBeInTheDocument();
    expect(screen.getByText(/Hello! I am your SkillBridge campus assistant/i)).toBeInTheDocument();
  });

  it('supports keyboard navigation: Esc closes panel and returns focus to button', async () => {
    const user = userEvent.setup();
    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });

    render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    openBtn.focus();
    expect(openBtn).toHaveFocus();

    // Open via Enter
    await user.keyboard('{Enter}');
    expect(screen.getByRole('region', { name: /SkillBridge Help/i })).toBeInTheDocument();

    // Press Escape to close
    await user.keyboard('{Escape}');

    // Panel is closed
    expect(
      screen.queryByRole('region', { name: /SkillBridge Help Chat/i })
    ).not.toBeInTheDocument();

    // Focus returned to the button
    expect(openBtn).toHaveFocus();
  });

  it('strictly prevents HTML injection and renders model HTML output as plain text', async () => {
    const user = userEvent.setup();

    // Mock API returning raw HTML tags
    server.use(
      http.post('*/api/ai/chat', () => {
        return HttpResponse.json({
          success: true,
          data: {
            reply:
              '<script>window.pwned=true</script><img src="x" onerror="alert(1)"><b>Dangerous bold</b> Check /faq.',
            source: 'model',
            sessionId: 'sess_test',
          },
        });
      })
    );

    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });

    const { container } = render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    await user.click(openBtn);

    const input = screen.getByPlaceholderText(/Ask about tasks, SkillCoins/i);
    await user.type(input, 'Check XSS protection');
    await user.click(screen.getByRole('button', { name: /Send/i }));

    await waitFor(() => {
      expect(screen.getByText(/Dangerous bold/i)).toBeInTheDocument();
    });

    // Verify no script tag or img tag is injected into DOM
    expect(container.querySelector('script[src*="pwned"], script:not([type])')).toBeNull();
    expect(window.pwned).toBeUndefined();
    expect(container.querySelector('img[src="x"]')).toBeNull();

    // Check safe link detected
    expect(screen.getByRole('link', { name: '/faq' })).toBeInTheDocument();
  });

  it('rehydrates chat history from existing session on mount', async () => {
    const user = userEvent.setup();
    sessionStorage.setItem('sb_chat_session_id', 'sess_existing_123');

    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });

    render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    await user.click(openBtn);

    // Rehydrated message from GET /api/ai/chat/:sessionId
    await waitFor(() => {
      expect(screen.getByText('How do I earn SkillCoins?')).toBeInTheDocument();
    });
  });

  it('does not call GET /api/ai/chat/:sessionId when logged out and omits client-generated sessionId on first POST', async () => {
    const user = userEvent.setup();
    let getCalled = false;
    let firstPostBody = null;

    server.use(
      http.get('*/api/me', () => {
        return HttpResponse.json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Auth required' } }, { status: 401 });
      }),
      http.get('*/api/ai/chat/:sessionId', () => {
        getCalled = true;
        return HttpResponse.json({ success: true, data: { id: '507f1f77bcf86cd799439011', messages: [] } });
      }),
      http.post('*/api/ai/chat', async ({ request }) => {
        firstPostBody = await request.json();
        return HttpResponse.json({
          success: true,
          data: { reply: 'Backend reply', source: 'ai', sessionId: '507f1f77bcf86cd799439011' },
        });
      })
    );

    const router = createMemoryRouter(routes, {
      initialEntries: ['/about'],
    });
    render(<RouterProvider router={router} />);

    const openBtn = await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i });
    await user.click(openBtn);

    const input = screen.getByPlaceholderText(/Ask about tasks, SkillCoins/i);
    await user.type(input, 'Hello');
    await user.click(screen.getByRole('button', { name: /Send/i }));

    await waitFor(() => {
      expect(firstPostBody).not.toBeNull();
    });
    expect(getCalled).toBe(false);
    expect(firstPostBody.sessionId).toBeUndefined();
    expect(sessionStorage.getItem('sb_chat_session_id')).toBe('507f1f77bcf86cd799439011');
  });

  it('shows sensible fallback for harmless messages when backend returns generic mock refusal, while preserving real refusals', async () => {
    const user = userEvent.setup();
    const MOCK_REFUSAL =
      'I cannot provide medical, legal, financial, or tax advice. Please consult a qualified professional or contact campus administration.';

    server.use(
      http.post('*/api/ai/chat', async () => {
        return HttpResponse.json({
          success: true,
          data: {
            reply: MOCK_REFUSAL,
            source: 'ai',
            sessionId: '6b1424629fad5bff2e078ec0',
            suggestions: ['How does the project workflow work on SkillBridge?'],
          },
        });
      })
    );

    const router = createMemoryRouter(routes, { initialEntries: ['/about'] });
    render(<RouterProvider router={router} />);

    await user.click(await screen.findByRole('button', { name: /Open SkillBridge Help Chat/i }));
    const input = screen.getByPlaceholderText(/Ask about tasks, SkillCoins/i);

    await user.type(input, 'How do SkillCoins work?');
    await user.click(screen.getByRole('button', { name: /Send/i }));

    await waitFor(() => {
      expect(
        screen.getByText(/SkillCoins are virtual points \(with zero monetary value\)/i)
      ).toBeInTheDocument();
    });

    await user.type(input, 'Can you give me medical advice?');
    await user.click(screen.getByRole('button', { name: /Send/i }));

    await waitFor(() => {
      expect(screen.getByText(MOCK_REFUSAL)).toBeInTheDocument();
    });
  });
});
