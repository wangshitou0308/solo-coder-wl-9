import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { KnowledgeItem } from '@/types';
import { knowledgeItems } from '@/mock/knowledge';

interface KnowledgeState {
  items: KnowledgeItem[];
  addKnowledgeItem: (item: KnowledgeItem) => void;
  updateKnowledgeItem: (id: string, data: Partial<KnowledgeItem>) => void;
  deleteKnowledgeItem: (id: string) => void;
  searchItems: (query: string) => KnowledgeItem[];
  getByCategory: (category: string) => KnowledgeItem[];
}

export const useKnowledgeStore = create<KnowledgeState>()(
  persist(
    (set, get) => ({
      items: knowledgeItems,
      addKnowledgeItem: (item) => {
        set((state) => ({ items: [...state.items, item] }));
      },
      updateKnowledgeItem: (id, data) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.id === id ? { ...item, ...data } : item
          ),
        }));
      },
      deleteKnowledgeItem: (id) => {
        set((state) => ({
          items: state.items.filter((item) => item.id !== id),
        }));
      },
      searchItems: (query) => {
        const q = query.toLowerCase();
        return get().items.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.content.toLowerCase().includes(q)
        );
      },
      getByCategory: (category) => {
        return get().items.filter((item) => item.category === category);
      },
    }),
    {
      name: 'knowledge-storage',
    }
  )
);
