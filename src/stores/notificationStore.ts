import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification } from '@/types';
import { notifications } from '@/mock/notifications';

interface NotificationState {
  notifications: Notification[];
  markAsRead: (notificationId: string) => void;
  getUnread: (userId: string) => Notification[];
  addNotification: (notification: Notification) => void;
  notify: (userId: string, title: string, content: string, type: Notification['type'], link?: string) => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: notifications,
      markAsRead: (notificationId) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? { ...n, read: true } : n
          ),
        }));
      },
      getUnread: (userId) => {
        return get().notifications.filter((n) => n.userId === userId && !n.read);
      },
      addNotification: (notification) => {
        set((state) => ({ notifications: [notification, ...state.notifications] }));
      },
      notify: (userId, title, content, type, link) => {
        const notification: Notification = {
          id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          userId,
          title,
          content,
          type,
          read: false,
          createdAt: new Date().toISOString(),
          link,
        };
        set((state) => ({ notifications: [notification, ...state.notifications] }));
      },
    }),
    {
      name: 'notification-storage',
    }
  )
);
