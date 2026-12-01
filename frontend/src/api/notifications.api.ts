import { apiRequest } from "./client";

export type Notification = {
  id: string;
  type: string;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
};

export const notificationsApi = {
  list: (page = 1, unreadOnly = false) =>
    apiRequest<Notification[]>(`/notifications?page=${page}&limit=20&unreadOnly=${unreadOnly}`),
  markRead: (id: string) => apiRequest<Notification>(`/notifications/${id}/read`, { method: "PATCH" }),
  markAllRead: () => apiRequest<{ updated: number }>("/notifications/read-all", { method: "PATCH" }),
  remove: (id: string) => apiRequest<null>(`/notifications/${id}`, { method: "DELETE" }),
};
