import { create } from "zustand";
import { cartApi, type Cart } from "../api/cart.api";

interface CartState {
  cart: Cart | null;
  isLoading: boolean;
  error: string | null;
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clear: () => Promise<void>;
  reset: () => void;
}

export const useCartStore = create<CartState>((set) => ({
  cart: null,
  isLoading: false,
  error: null,
  fetchCart: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await cartApi.get();
      set({ cart: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : "Unable to load cart" });
    }
  },
  addItem: async (productId, quantity = 1) => {
    set({ isLoading: true, error: null });
    try {
      const response = await cartApi.add(productId, quantity);
      set({ cart: response.data, isLoading: false });
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : "Unable to add item" });
      throw error;
    }
  },
  updateItem: async (itemId, quantity) => {
    const response = await cartApi.update(itemId, quantity);
    set({ cart: response.data });
  },
  removeItem: async (itemId) => {
    const response = await cartApi.remove(itemId);
    set({ cart: response.data });
  },
  clear: async () => {
    await cartApi.clear();
    set({ cart: { id: "", itemCount: 0, subtotalPaise: 0, items: [] } });
  },
  reset: () => set({ cart: null, isLoading: false, error: null }),
}));
