import { apiRequest } from "./client";

export type Address = {
  id: string;
  label: string;
  fullAddress: string;
  landmark?: string | null;
  city: string;
  state: string;
  postalCode: string;
  latitude?: number | null;
  longitude?: number | null;
  deliveryInstructions?: string | null;
  isDefault: boolean;
};

export type AddressInput = Omit<Address, "id" | "isDefault"> & {
  latitude?: number;
  longitude?: number;
  isDefault?: boolean;
};

export const addressesApi = {
  list: () => apiRequest<Address[]>("/addresses"),
  create: (body: AddressInput) =>
    apiRequest<Address>("/addresses", { method: "POST", body: JSON.stringify(body) }),
  update: (id: string, body: Partial<Omit<Address, "id">>) =>
    apiRequest<Address>(`/addresses/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  remove: (id: string) => apiRequest<null>(`/addresses/${id}`, { method: "DELETE" }),
  setDefault: (id: string) => apiRequest<Address>(`/addresses/${id}/default`, { method: "PATCH" }),
};
