import { apiRequest } from "./client";

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  itemCount: number;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  unit: string;
  pricePaise: number;
  originalPricePaise: number | null;
  imageUrl: string | null;
  isAvailable: boolean;
  isFeatured: boolean;
  availableStock: number;
  inStock: boolean;
  category: { id: string; name: string; slug: string; imageUrl: string | null };
};

export const catalogApi = {
  categories: () => apiRequest<Category[]>("/categories"),
  popular: () => apiRequest<Product[]>("/products/popular?page=1&limit=10"),
  featured: () => apiRequest<Product[]>("/products/featured?page=1&limit=10"),
  products: (params: string = "") => apiRequest<Product[]>(`/products${params ? `?${params}` : ""}`),
  product: (idOrSlug: string) => apiRequest<Product & { related: Product[] }>(`/products/${encodeURIComponent(idOrSlug)}`),
  search: (search: string, params: string = "") =>
    apiRequest<Product[]>(`/products/search?search=${encodeURIComponent(search)}${params ? `&${params}` : ""}`),
};
