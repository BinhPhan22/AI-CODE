"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartLine {
  slug: string;
  name: string;
  priceVnd: number;
  thumbnail: string;
  quantity: number;
}

interface CartStore {
  lines: CartLine[];
  add: (line: Omit<CartLine, "quantity">, qty?: number) => void;
  remove: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  clear: () => void;
  totalItems: () => number;
  subtotal: () => number;
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      lines: [],
      add: (line, qty = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.slug === line.slug);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.slug === line.slug ? { ...l, quantity: l.quantity + qty } : l,
              ),
            };
          }
          return { lines: [...s.lines, { ...line, quantity: qty }] };
        }),
      remove: (slug) => set((s) => ({ lines: s.lines.filter((l) => l.slug !== slug) })),
      setQty: (slug, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.slug !== slug)
              : s.lines.map((l) => (l.slug === slug ? { ...l, quantity: qty } : l)),
        })),
      clear: () => set({ lines: [] }),
      totalItems: () => get().lines.reduce((a, l) => a + l.quantity, 0),
      subtotal: () => get().lines.reduce((a, l) => a + l.priceVnd * l.quantity, 0),
    }),
    { name: "vihealth-cart" },
  ),
);
