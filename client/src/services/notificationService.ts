import type { Notification } from '../types';
import { apiClient, mockDelay, USE_MOCK_API } from './api';
import { authService } from './authService';
import { mockStore } from './mockStore';

export const notificationService = {
  async getNotifications(): Promise<Notification[]> {
    if (!USE_MOCK_API) {
      return apiClient.get<Notification[]>('/notifications');
    }

    const user = authService.getCurrentUser();
    if (!user) return mockDelay([]);
    const items = mockStore.notifications
      .filter((n) => n.userId === user.id)
      .sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    return mockDelay(items);
  },

  async markAsRead(id: string): Promise<Notification> {
    if (!USE_MOCK_API) {
      return apiClient.patch<Notification>(`/notifications/${id}/read`);
    }

    const notif = mockStore.notifications.find((n) => n.id === id);
    if (notif) notif.isRead = true;
    return mockDelay(notif as Notification);
  },

  async markAllAsRead(): Promise<void> {
    if (!USE_MOCK_API) {
      await apiClient.patch('/notifications/read-all');
      return;
    }

    const user = authService.getCurrentUser();
    if (!user) return;
    mockStore.notifications.forEach((n) => {
      if (n.userId === user.id) n.isRead = true;
    });
    await mockDelay(undefined, 150);
  },
};
