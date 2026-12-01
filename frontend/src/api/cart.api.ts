import { apiRequest } from "./client";

export type Cart = {
  id: string;
  itemCount: number;
  subtotalPaise: number;
  items: {
    id: string;
    productId: string;
    quantity: number;
    lineTotalPaise: number;
    product: {
      id: string;
      name: string;
      slug: string;
      imageUrl: string | null;
      unit: string;
      pricePaise: number;
      originalPricePaise: number | null;
      isAvailable: boolean;
      availableStock: number;
    };
  }[];
};

export const cartApi = {
  get: () => apiRequest<Cart>("/cart"),
  add: (productId: string, quantity = 1) =>
    apiRequest<Cart>("/cart/items", { method: "POST", body: JSON.stringify({ productId, quantity }) }),
  update: (itemId: string, quantity: number) =>
    apiRequest<Cart>(`/cart/items/${itemId}`, { method: "PATCH", body: JSON.stringify({ quantity }) }),
  remove: (itemId: string) => apiRequest<Cart>(`/cart/items/${itemId}`, { method: "DELETE" }),
  clear: () => apiRequest<null>("/cart", { method: "DELETE" }),
};
