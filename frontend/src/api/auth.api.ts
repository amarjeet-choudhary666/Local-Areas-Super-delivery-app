import { apiRequest } from "./client";

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "RIDER" | "ADMIN";
  isActive?: boolean;
};

export type AuthSession = {
  user: User;
  accessToken: string;
  refreshToken: string;
};

export const authApi = {
  register: (body: { name: string; email: string; password: string; phone?: string }) =>
    apiRequest<AuthSession>("/auth/register", { method: "POST", body: JSON.stringify(body), auth: false }),
  login: (email: string, password: string) =>
    apiRequest<AuthSession>("/auth/login", { method: "POST", body: JSON.stringify({ email, password }), auth: false }),
  refresh: (refreshToken: string) =>
    apiRequest<AuthSession>("/auth/refresh", { method: "POST", body: JSON.stringify({ refreshToken }), auth: false }),
  me: () => apiRequest<User>("/auth/me"),
  logout: (refreshToken: string) =>
    apiRequest<null>("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) }),
  logoutAll: () => apiRequest<null>("/auth/logout-all", { method: "POST" }),
};
