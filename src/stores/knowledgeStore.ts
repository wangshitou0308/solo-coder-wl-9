import { create } from 'zustand';
import type { KnowledgeItem } from '@/types';
import { knowledgeItems } from '@/mock/knowledge';

interface KnowledgeState {
  items: KnowledgeItem[];
  searchItems: (query: string) => KnowledgeItem[];
  getByCategory: (category: string) => KnowledgeItem[];
}

export const useKnowledgeStore = create<KnowledgeState>()((set, get) => ({
  items: knowledgeItems,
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
}));
