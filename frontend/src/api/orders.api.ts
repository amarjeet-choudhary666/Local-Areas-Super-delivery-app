import { apiRequest } from "./client";

export type OrderCheckout = {
  addressId: string;
  deliveryInstructions?: string;
  paymentMethod: "COD" | "DEMO_UPI" | "DEMO_CARD";
};

export type OrderSummary = {
  id: string;
  orderNumber: string;
  status: string;
  totalPaise: number;
  createdAt: string;
  customer?: { name: string };
  items?: { id: string; productNameSnapshot: string; quantity: number; totalPaise: number }[];
};

export type OrderDetail = OrderSummary & {
  subtotalPaise: number;
  deliveryFeePaise: number;
  taxPaise: number;
  discountPaise: number;
  paymentMethod: string;
  paymentStatus: string;
  address?: { fullAddress: string; city: string; state: string; postalCode: string };
  delivery?: {
    status: string;
    riderProfile?: { user?: { name: string; phone: string | null } };
  } | null;
  statusHistory?: { id: string; newStatus: string; note: string | null; createdAt: string }[];
};

export type CheckoutPreview = {
  items: { productId: string; name: string; quantity: number; unitPricePaise: number; totalPaise: number }[];
  pricing: {
    subtotalPaise: number;
    discountPaise: number;
    deliveryFeePaise: number;
    taxPaise: number;
    totalPaise: number;
    currency: string;
  };
  deliveryEstimate: { minimumMinutes: number; maximumMinutes: number };
  eligible: boolean;
  address: { id: string; city: string; postalCode: string };
};

export type AvailableRider = {
  id: string;
  vehicleType: string | null;
  vehicleNumber: string | null;
  rating: number;
  user: { id: string; name: string; phone: string | null };
};

export const adminApi = {
  dashboard: () => apiRequest<Record<string, unknown>>("/admin/dashboard"),
  orders: (params: string = "") => apiRequest<OrderSummary[]>(`/admin/orders${params ? `?${params}` : ""}`),
  availableRiders: () => apiRequest<AvailableRider[]>("/admin/riders/available"),
  assignRider: (orderId: string, riderProfileId: string) =>
    apiRequest<unknown>(`/admin/orders/${orderId}/assign-rider`, {
      method: "POST",
      body: JSON.stringify({ riderProfileId }),
    }),
  updateOrderStatus: (orderId: string, status: "CONFIRMED" | "PREPARING" | "READY_FOR_PICKUP") =>
    apiRequest<OrderSummary>(`/admin/orders/${orderId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
};

export const riderApi = {
  me: () => apiRequest<Record<string, unknown>>("/riders/me"),
  dashboard: () => apiRequest<Record<string, unknown>>("/riders/me/dashboard"),
  availability: (isOnline: boolean) =>
    apiRequest<Record<string, unknown>>("/riders/me/availability", { method: "PATCH", body: JSON.stringify({ isOnline }) }),
  activeDelivery: () => apiRequest<Record<string, unknown> | null>("/riders/me/deliveries/active"),
  location: (latitude: number, longitude: number) =>
    apiRequest<Record<string, unknown>>("/riders/me/location", { method: "POST", body: JSON.stringify({ latitude, longitude }) }),
  deliveryAction: (deliveryId: string, action: "accept" | "reject" | "arrived-pickup" | "pickup" | "start" | "arrived-dropoff" | "complete", reason?: string) =>
    apiRequest<Record<string, unknown>>(`/rider/deliveries/${deliveryId}/${action}`, {
      method: "POST",
      body: reason ? JSON.stringify({ reason }) : undefined,
    }),
};

export const ordersApi = {
  preview: (body: OrderCheckout) =>
    apiRequest<CheckoutPreview>("/orders/checkout/preview", { method: "POST", body: JSON.stringify(body) }),
  create: (body: OrderCheckout, idempotencyKey: string) =>
    apiRequest<OrderDetail>("/orders", { method: "POST", body: JSON.stringify(body), idempotencyKey }),
  list: (params: string = "") => apiRequest<OrderSummary[]>(`/orders${params ? `?${params}` : ""}`),
  detail: (orderId: string) => apiRequest<OrderDetail>(`/orders/${orderId}`),
  cancel: (orderId: string, reason: string) =>
    apiRequest<OrderDetail>(`/orders/${orderId}/cancel`, { method: "POST", body: JSON.stringify({ reason }) }),
  reorder: (orderId: string) =>
    apiRequest<{ items: { productId: string; available: boolean; quantityAdded?: number }[] }>(`/orders/${orderId}/reorder`, { method: "POST" }),
  tracking: (orderId: string) => apiRequest<Record<string, unknown>>(`/orders/${orderId}/tracking`),
};
