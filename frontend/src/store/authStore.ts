import { create } from "zustand";
import { authApi, type User } from "../api/auth.api";
import { ApiError, setAccessToken } from "../api/client";
import { sessionStorage } from "../api/sessionStorage";
import { connectSocket, disconnectSocket } from "../api/socket";
import { useCartStore } from "./cartStore";

interface AuthState {
  user: User | null;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (input: { name: string; email: string; password: string; phone?: string }) => Promise<User>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<User | null>;
}

const ACCESS_KEY = "super_delivery_access_token";
const REFRESH_KEY = "super_delivery_refresh_token";

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isReady: false,
  isLoading: false,
  error: null,
  clearError: () => set({ error: null }),
  initialize: async () => {
    set({ isLoading: true, error: null });
    try {
      const accessToken = await sessionStorage.getItemAsync(ACCESS_KEY);
      const refreshToken = await sessionStorage.getItemAsync(REFRESH_KEY);
      if (!refreshToken) {
        setAccessToken(null);
        await sessionStorage.deleteItemAsync(ACCESS_KEY);
        useCartStore.getState().reset();
        set({ user: null, isReady: true, isLoading: false });
        return;
      }
      if (accessToken) {
        setAccessToken(accessToken);
        try {
          const me = await authApi.me();
          set({ user: me.data, isReady: true, isLoading: false });
          void connectSocket();
          return;
        } catch {
          // A failed profile request may mean the access token expired; attempt refresh below.
        }
      }
      await get().refreshSession();
    } catch (error) {
      setAccessToken(null);
      useCartStore.getState().reset();
      set({
        user: null,
        isReady: true,
        isLoading: false,
        error: error instanceof Error ? error.message : "Unable to restore your session",
      });
    }
  },
  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.login(email, password);
      useCartStore.getState().reset();
      await sessionStorage.setItemAsync(ACCESS_KEY, response.data.accessToken);
      await sessionStorage.setItemAsync(REFRESH_KEY, response.data.refreshToken);
      setAccessToken(response.data.accessToken);
      set({ user: response.data.user, isReady: true, isLoading: false });
      void connectSocket();
      return response.data.user;
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : "Login failed" });
      throw error;
    }
  },
  register: async (input) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.register(input);
      useCartStore.getState().reset();
      await sessionStorage.setItemAsync(ACCESS_KEY, response.data.accessToken);
      await sessionStorage.setItemAsync(REFRESH_KEY, response.data.refreshToken);
      setAccessToken(response.data.accessToken);
      set({ user: response.data.user, isReady: true, isLoading: false });
      void connectSocket();
      return response.data.user;
    } catch (error) {
      set({ isLoading: false, error: error instanceof Error ? error.message : "Registration failed" });
      throw error;
    }
  },
  refreshSession: async () => {
    try {
      const refreshToken = await sessionStorage.getItemAsync(REFRESH_KEY);
      if (!refreshToken) {
        setAccessToken(null);
        useCartStore.getState().reset();
        set({ user: null, isReady: true, isLoading: false });
        return null;
      }
      const response = await authApi.refresh(refreshToken);
      await sessionStorage.setItemAsync(ACCESS_KEY, response.data.accessToken);
      await sessionStorage.setItemAsync(REFRESH_KEY, response.data.refreshToken);
      setAccessToken(response.data.accessToken);
      set({ user: response.data.user, isReady: true, isLoading: false });
      void connectSocket();
      return response.data.user;
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        await sessionStorage.deleteItemAsync(ACCESS_KEY);
        await sessionStorage.deleteItemAsync(REFRESH_KEY);
        setAccessToken(null);
        useCartStore.getState().reset();
      }
      set({
        user: null,
        isReady: true,
        isLoading: false,
        error: error instanceof Error ? error.message : "Unable to restore your session",
      });
      return null;
    }
  },
  logout: async () => {
    try {
      const refreshToken = await sessionStorage.getItemAsync(REFRESH_KEY);
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // Keep logout local even when the API is unavailable.
    } finally {
      disconnectSocket();
      useCartStore.getState().reset();
      await sessionStorage.deleteItemAsync(ACCESS_KEY);
      await sessionStorage.deleteItemAsync(REFRESH_KEY);
      setAccessToken(null);
      set({ user: null, error: null, isLoading: false, isReady: true });
    }
  },
}));
