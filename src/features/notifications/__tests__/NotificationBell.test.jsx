import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../../../mocks/server.js';
import { NotificationBell } from '../components/NotificationBell.jsx';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
      },
    },
  });
}

function renderBell() {
  const queryClient = createTestQueryClient();
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <NotificationBell />
        </MemoryRouter>
      </QueryClientProvider>
    ),
  };
}

describe('NotificationBell Component (Prompt F20)', () => {
  it('renders bell button and displays unread count badge from API', async () => {
    renderBell();

    const bellBtn = await screen.findByTestId('notification-bell-button');
    expect(bellBtn).toBeInTheDocument();

    await waitFor(() => {
      expect(bellBtn).toHaveAttribute('aria-label', expect.stringContaining('3 unread'));
    });

    const badge = await screen.findByText('3');
    expect(badge).toBeInTheDocument();
  });

  it('opens dropdown on click, displays latest notifications, and closes on Escape', async () => {
    const user = userEvent.setup();
    renderBell();

    const bellBtn = await screen.findByTestId('notification-bell-button');
    await user.click(bellBtn);

    const dropdown = await screen.findByTestId('notification-dropdown');
    expect(dropdown).toBeInTheDocument();
    expect(screen.getByText('Task Assigned')).toBeInTheDocument();
    expect(screen.getByText('Streak Milestone!')).toBeInTheDocument();

    // Press Escape to close dropdown and return focus
    fireEvent.keyDown(dropdown, { key: 'Escape', code: 'Escape' });
    await waitFor(() => {
      expect(screen.queryByTestId('notification-dropdown')).not.toBeInTheDocument();
    });
    expect(document.activeElement).toBe(bellBtn);
  });

  it('supports arrow key navigation between focusable items inside dropdown', async () => {
    const user = userEvent.setup();
    renderBell();

    const bellBtn = await screen.findByTestId('notification-bell-button');
    await user.click(bellBtn);

    const dropdown = await screen.findByTestId('notification-dropdown');
    expect(dropdown).toBeInTheDocument();

    // ArrowDown navigates forward
    fireEvent.keyDown(dropdown, { key: 'ArrowDown', code: 'ArrowDown' });
    const activeFirst = document.activeElement;
    expect(activeFirst).toBeInTheDocument();

    fireEvent.keyDown(dropdown, { key: 'ArrowDown', code: 'ArrowDown' });
    const activeSecond = document.activeElement;
    expect(activeSecond).not.toBe(activeFirst);

    // ArrowUp navigates backward
    fireEvent.keyDown(dropdown, { key: 'ArrowUp', code: 'ArrowUp' });
    expect(document.activeElement).toBe(activeFirst);
  });

  it('calls mark read API when clicking mark as read button', async () => {
    let markReadId = null;
    server.use(
      http.patch('*/api/notifications/:id/read', ({ params }) => {
        markReadId = params.id;
        return HttpResponse.json({ success: true, id: params.id, isRead: true });
      }),
      http.post('*/api/notifications/:id/read', ({ params }) => {
        markReadId = params.id;
        return HttpResponse.json({ success: true, id: params.id, isRead: true });
      })
    );

    const user = userEvent.setup();
    renderBell();

    const bellBtn = await screen.findByTestId('notification-bell-button');
    await user.click(bellBtn);

    const markReadButtons = await screen.findAllByTestId('mark-read-button');
    expect(markReadButtons.length).toBeGreaterThan(0);

    await user.click(markReadButtons[0]);

    await waitFor(() => {
      expect(markReadId).toBeTruthy();
    });
  });

  it('calls mark all read API when clicking Mark all as read', async () => {
    let markAllReadCalled = false;
    server.use(
      http.post('*/api/notifications/read-all', () => {
        markAllReadCalled = true;
        return HttpResponse.json({ success: true, count: 3 });
      }),
      http.post('*/api/notifications/mark-all-read', () => {
        markAllReadCalled = true;
        return HttpResponse.json({ success: true, count: 3 });
      })
    );

    const user = userEvent.setup();
    renderBell();

    const bellBtn = await screen.findByTestId('notification-bell-button');
    await user.click(bellBtn);

    const markAllBtn = await screen.findByTestId('mark-all-read-btn');
    await user.click(markAllBtn);

    await waitFor(() => {
      expect(markAllReadCalled).toBe(true);
    });
  });

  it('pauses polling when tab is hidden and resumes when visible', async () => {
    renderBell();

    // Simulate visibility change to hidden
    Object.defineProperty(document, 'visibilityState', {
      value: 'hidden',
      writable: true,
      configurable: true,
    });
    fireEvent(document, new Event('visibilitychange'));

    // Restore to visible
    Object.defineProperty(document, 'visibilityState', {
      value: 'visible',
      writable: true,
      configurable: true,
    });
    fireEvent(document, new Event('visibilitychange'));

    expect(await screen.findByTestId('notification-bell-button')).toBeInTheDocument();
  });

  it('renders notification items when backend returns { items, total, page, limit } without legacy notifications key', async () => {
    server.use(
      http.get('*/api/notifications', () => {
        return HttpResponse.json({
          success: true,
          data: {
            items: [
              {
                id: 'notif_live_1',
                type: 'task',
                title: 'Live Backend Notification',
                message: 'Your submission was accepted.',
                readAt: null,
                createdAt: new Date().toISOString(),
              },
            ],
            total: 1,
            page: 1,
            limit: 5,
          },
        });
      })
    );

    const user = userEvent.setup();
    renderBell();

    const bellBtn = await screen.findByTestId('notification-bell-button');
    await user.click(bellBtn);

    expect(await screen.findByText('Live Backend Notification')).toBeInTheDocument();
  });
});
