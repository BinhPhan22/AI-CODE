"use client";

import { create } from "zustand";

interface SuggestedStore {
  /** Slug sản phẩm AI vừa gợi ý trong hội thoại. */
  slugs: string[];
  /** True khi AI đã đưa ra gợi ý ít nhất 1 lần. */
  hasSuggestions: boolean;
  setSlugs: (slugs: string[]) => void;
  clear: () => void;
}

export const useSuggestedProducts = create<SuggestedStore>((set) => ({
  slugs: [],
  hasSuggestions: false,
  setSlugs: (slugs) =>
    set({
      slugs: Array.from(new Set(slugs)).slice(0, 6),
      hasSuggestions: slugs.length > 0,
    }),
  clear: () => set({ slugs: [], hasSuggestions: false }),
}));
