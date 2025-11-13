import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface CartItem {
  id: string;
  productId: string;
  title: string;
  price: number;
  mrp: number;
  quantity: number;
  image?: string;
  variantSelection?: any;
}

interface CartStore {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: CartItem) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      itemCount: 0,
      subtotal: 0,
      addItem: (item) => {
        const existing = get().items.find(
          (i) => i.productId === item.productId
        );
        if (existing) {
          get().updateQuantity(existing.id, existing.quantity + item.quantity);
        } else {
          set((state) => ({
            items: [...state.items, item],
            itemCount: state.itemCount + item.quantity,
            subtotal: state.subtotal + item.price * item.quantity,
          }));
        }
      },
      removeItem: (id) => {
        set((state) => {
          const item = state.items.find((i) => i.id === id);
          if (!item) return state;
          return {
            items: state.items.filter((i) => i.id !== id),
            itemCount: state.itemCount - item.quantity,
            subtotal: state.subtotal - item.price * item.quantity,
          };
        });
      },
      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set((state) => {
          const item = state.items.find((i) => i.id === id);
          if (!item) return state;
          const diff = quantity - item.quantity;
          return {
            items: state.items.map((i) =>
              i.id === id ? { ...i, quantity } : i
            ),
            itemCount: state.itemCount + diff,
            subtotal: state.subtotal + item.price * diff,
          };
        });
      },
      clearCart: () => {
        set({ items: [], itemCount: 0, subtotal: 0 });
      },
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);

