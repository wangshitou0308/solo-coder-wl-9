import { create } from 'zustand';
import type { Announcement } from '@/types';
import { announcements } from '@/mock/announcements';

interface AnnouncementState {
  items: Announcement[];
  addAnnouncement: (announcement: Announcement) => void;
  markAsRead: (userId: string, announcementId: string) => void;
  getByType: (type: Announcement['type']) => Announcement[];
  getUnread: (userId: string) => Announcement[];
}

export const useAnnouncementStore = create<AnnouncementState>()((set, get) => ({
  items: announcements,
  addAnnouncement: (announcement) => {
    set((state) => ({ items: [announcement, ...state.items] }));
  },
  markAsRead: (userId, announcementId) => {
    set((state) => ({
      items: state.items.map((item) =>
        item.id === announcementId && !item.readBy.includes(userId)
          ? { ...item, readBy: [...item.readBy, userId] }
          : item
      ),
    }));
  },
  getByType: (type) => {
    return get().items.filter((item) => item.type === type);
  },
  getUnread: (userId) => {
    return get().items.filter((item) => !item.readBy.includes(userId));
  },
}));
