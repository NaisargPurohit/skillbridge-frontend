import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../../mocks/server.js';
import { ToastProvider } from '../../components/ui/Toast.jsx';
import { NotificationsPage } from '../NotificationsPage.jsx';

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

function renderNotificationsPage({ initialEntry = '/notifications' } = {}) {
  const queryClient = createTestQueryClient();
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <Routes>
              <Route path="/notifications" element={<NotificationsPage />} />
            </Routes>
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    ),
  };
}

describe('NotificationsPage Component (Prompt F20)', () => {
  it('renders single H1, notifications list, and pagination controls', async () => {
    renderNotificationsPage();

    // Verify single H1
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('Notification Centre');

    // Verify notification list rendered
    const list = await screen.findByTestId('notifications-list');
    expect(list).toBeInTheDocument();
    expect(screen.getByText('Task Assigned')).toBeInTheDocument();
    expect(screen.getByText('Streak Milestone!')).toBeInTheDocument();

    // Verify pagination
    const pagination = screen.getByTestId('notifications-pagination');
    expect(pagination).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Previous/i })).toBeDisabled();
  });

  it('reads paginated items key and queries unread count endpoint', async () => {
    server.use(
      http.get('*/api/notifications', () => {
        return HttpResponse.json({
          success: true,
          data: {
            items: [
              {
                id: 'notif_paginated_01',
                _id: 'notif_paginated_01',
                type: 'system',
                title: 'Paginated Items Title',
                message: 'Notification body message from items array.',
                read: false,
                createdAt: new Date().toISOString(),
              },
            ],
            total: 1,
            page: 1,
            limit: 5,
            totalPages: 1,
          },
        });
      }),
      http.get('*/api/notifications/unread-count', () => {
        return HttpResponse.json({
          success: true,
          data: { count: 3, unreadCount: 3 },
        });
      })
    );

    renderNotificationsPage();

    expect(await screen.findByText('Paginated Items Title')).toBeInTheDocument();
    expect(screen.getByText('Notification body message from items array.')).toBeInTheDocument();
    expect(screen.getByText(/3 unread/i)).toBeInTheDocument();
  });

  it('marks single notification as read when clicking read button', async () => {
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
    renderNotificationsPage();

    const markButtons = await screen.findAllByRole('button', { name: /Mark Read/i });
    expect(markButtons.length).toBeGreaterThan(0);

    await user.click(markButtons[0]);

    await waitFor(() => {
      expect(markReadId).toBeTruthy();
    });
  });

  it('marks all notifications as read when clicking Mark all as read', async () => {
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
    renderNotificationsPage();

    const markAllBtn = await screen.findByTestId('page-mark-all-read-btn');
    await user.click(markAllBtn);

    await waitFor(() => {
      expect(markAllReadCalled).toBe(true);
    });
  });

  it('renders empty state when there are zero notifications', async () => {
    server.use(
      http.get('*/api/notifications', () => {
        return HttpResponse.json({
          notifications: [],
          total: 0,
          page: 1,
          limit: 5,
          totalPages: 1,
          unreadCount: 0,
        });
      })
    );

    renderNotificationsPage();

    expect(await screen.findByText('No Notifications')).toBeInTheDocument();
  });
});
