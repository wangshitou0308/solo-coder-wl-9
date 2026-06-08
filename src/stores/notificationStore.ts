import { create } from 'zustand';
import type { Notification } from '@/types';
import { notifications } from '@/mock/notifications';

interface NotificationState {
  notifications: Notification[];
  markAsRead: (notificationId: string) => void;
  getUnread: (userId: string) => Notification[];
  addNotification: (notification: Notification) => void;
}

export const useNotificationStore = create<NotificationState>()((set, get) => ({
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
}));
