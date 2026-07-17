'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { apiFetch, ApiClientError } from '@/lib/fetcher';
import type { CartItemDTO, ProductDTO } from '@/lib/types';
import { effectivePrice } from '@/lib/constants';

export interface CartLine {
  key: string; // stable local id: productId::size::color
  serverId?: string; // CartItem.id when synced to the DB
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
  stock: number;
}

export interface CartActionResult {
  ok: boolean;
  error?: string;
}

interface CartState {
  items: CartLine[];
  isOpen: boolean;
  authenticated: boolean;
  hydrated: boolean;

  // ui
  open: () => void;
  close: () => void;
  toggle: () => void;

  // derived
  totalItems: () => number;
  subtotal: () => number;

  // mutations
  addItem: (
    product: Pick<ProductDTO, 'id' | 'name' | 'slug' | 'images' | 'price' | 'salePrice' | 'stock'>,
    size: string,
    color: string,
    quantity: number,
  ) => Promise<CartActionResult>;
  updateQuantity: (key: string, quantity: number) => Promise<CartActionResult>;
  removeItem: (key: string) => Promise<CartActionResult>;
  clearLocal: () => void;

  // auth-driven sync
  setHydrated: () => void;
  syncOnLogin: () => Promise<void>;
  onLogout: () => void;
}

const keyFor = (productId: string, size: string, color: string) =>
  `${productId}::${size}::${color}`;

function fromDTO(dto: CartItemDTO): CartLine {
  return {
    key: keyFor(dto.productId, dto.size, dto.color),
    serverId: dto.id,
    productId: dto.productId,
    name: dto.name,
    slug: dto.slug,
    image: dto.image,
    price: dto.price,
    size: dto.size,
    color: dto.color,
    quantity: dto.quantity,
    stock: dto.stock,
  };
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      authenticated: false,
      hydrated: false,

      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
      toggle: () => set((s) => ({ isOpen: !s.isOpen })),

      totalItems: () => get().items.reduce((n, i) => n + i.quantity, 0),
      subtotal: () => get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      addItem: async (product, size, color, quantity) => {
        const key = keyFor(product.id, size, color);
        const existing = get().items.find((i) => i.key === key);
        const desired = (existing?.quantity ?? 0) + quantity;
        if (desired > product.stock) {
          return { ok: false, error: 'Not enough stock available' };
        }

        if (get().authenticated) {
          try {
            const res = await apiFetch<{ items: CartItemDTO[] }>('/api/cart', {
              method: 'POST',
              body: JSON.stringify({ productId: product.id, size, color, quantity }),
            });
            set({ items: res.items.map(fromDTO), isOpen: true });
            return { ok: true };
          } catch (err) {
            return { ok: false, error: err instanceof ApiClientError ? err.message : 'Failed to add to cart' };
          }
        }

        // Guest: update local state.
        const price = effectivePrice(product.price, product.salePrice);
        const line: CartLine = {
          key,
          productId: product.id,
          name: product.name,
          slug: product.slug,
          image: product.images[0] ?? '',
          price,
          size,
          color,
          quantity: desired,
          stock: product.stock,
        };
        set((s) => ({
          isOpen: true,
          items: existing
            ? s.items.map((i) => (i.key === key ? line : i))
            : [...s.items, line],
        }));
        return { ok: true };
      },

      updateQuantity: async (key, quantity) => {
        const line = get().items.find((i) => i.key === key);
        if (!line) return { ok: false, error: 'Item not found' };
        if (quantity > line.stock) return { ok: false, error: 'Not enough stock available' };
        if (quantity < 1) return get().removeItem(key);

        if (get().authenticated && line.serverId) {
          try {
            const res = await apiFetch<{ items: CartItemDTO[] }>('/api/cart', {
              method: 'PATCH',
              body: JSON.stringify({ id: line.serverId, quantity }),
            });
            set({ items: res.items.map(fromDTO) });
            return { ok: true };
          } catch (err) {
            return { ok: false, error: err instanceof ApiClientError ? err.message : 'Failed to update' };
          }
        }

        set((s) => ({
          items: s.items.map((i) => (i.key === key ? { ...i, quantity } : i)),
        }));
        return { ok: true };
      },

      removeItem: async (key) => {
        const line = get().items.find((i) => i.key === key);
        if (!line) return { ok: true };

        if (get().authenticated && line.serverId) {
          try {
            const res = await apiFetch<{ items: CartItemDTO[] }>('/api/cart', {
              method: 'DELETE',
              body: JSON.stringify({ id: line.serverId }),
            });
            set({ items: res.items.map(fromDTO) });
            return { ok: true };
          } catch (err) {
            return { ok: false, error: err instanceof ApiClientError ? err.message : 'Failed to remove' };
          }
        }

        set((s) => ({ items: s.items.filter((i) => i.key !== key) }));
        return { ok: true };
      },

      clearLocal: () => set({ items: [] }),

      setHydrated: () => set({ hydrated: true }),

      // On login: push the guest cart to the server (merge), then adopt the
      // server cart as the source of truth.
      syncOnLogin: async () => {
        const local = get().items;
        try {
          const res = await apiFetch<{ items: CartItemDTO[] }>('/api/cart/merge', {
            method: 'POST',
            body: JSON.stringify({
              items: local.map((i) => ({
                productId: i.productId,
                size: i.size,
                color: i.color,
                quantity: i.quantity,
              })),
            }),
          });
          set({ items: res.items.map(fromDTO), authenticated: true });
        } catch {
          // If the merge fails, still flag authenticated and try a plain load.
          try {
            const res = await apiFetch<{ items: CartItemDTO[] }>('/api/cart');
            set({ items: res.items.map(fromDTO), authenticated: true });
          } catch {
            set({ authenticated: true });
          }
        }
      },

      onLogout: () => set({ authenticated: false, items: [] }),
    }),
    {
      name: 'atelier-cart',
      // Only persist the guest line items; never persist auth/ui flags.
      partialize: (s) => ({ items: s.authenticated ? [] : s.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
      },
    },
  ),
);
