import Constants from "expo-constants";
import { Platform } from "react-native";
import { sessionStorage } from "./sessionStorage";

export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
  meta: { page: number; limit: number; total: number; totalPages: number } | null;
};

export type ApiErrorShape = {
  status: number;
  code: string;
  message: string;
  details?: unknown;
};

const configuredUrl =
  process.env.EXPO_PUBLIC_API_URL ||
  (typeof Constants.expoConfig?.extra?.apiUrl === "string"
    ? Constants.expoConfig.extra.apiUrl
    : undefined);

function isLoopbackHost(hostname: string) {
  return ["localhost", "127.0.0.1", "::1", "[::1]"].includes(hostname.toLowerCase());
}

function getExpoHost(hostUri?: string) {
  if (!hostUri) return undefined;
  try {
    return new URL(hostUri.includes("://") ? hostUri : `http://${hostUri}`).hostname;
  } catch {
    return undefined;
  }
}

export function resolveApiBaseUrl(
  url: string | undefined,
  platform: string,
  expoHostUri?: string,
  browserHostname?: string,
) {
  const resolvedUrl = new URL(url || "http://localhost:3000/api/v1");
  if (isLoopbackHost(resolvedUrl.hostname)) {
    if (platform === "web" && browserHostname && !isLoopbackHost(browserHostname)) {
      resolvedUrl.hostname = browserHostname;
    } else if (platform !== "web") {
      const expoHost = getExpoHost(expoHostUri);
      if (expoHost && !isLoopbackHost(expoHost)) {
        resolvedUrl.hostname = expoHost;
      } else if (platform === "android") {
        resolvedUrl.hostname = "10.0.2.2";
      }
    }
  }
  return resolvedUrl.toString().replace(/\/+$/, "");
}

export const API_BASE_URL = resolveApiBaseUrl(
  configuredUrl,
  Platform.OS,
  Constants.expoConfig?.hostUri,
  typeof window === "undefined" ? undefined : window.location.hostname,
);

let accessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
const REFRESH_KEY = "super_delivery_refresh_token";
const ACCESS_KEY = "super_delivery_access_token";

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const refreshToken = await sessionStorage.getItemAsync(REFRESH_KEY);
      if (!refreshToken) {
        await sessionStorage.deleteItemAsync(ACCESS_KEY);
        setAccessToken(null);
        return null;
      }
      let response: Response;
      try {
        response = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ refreshToken }),
          signal: AbortSignal.timeout(15_000),
        });
      } catch {
        throw new ApiError({
          status: 0,
          code: "NETWORK_ERROR",
          message: getNetworkErrorMessage("Unable to refresh your session. Check your connection and try again."),
        });
      }
      if (response.status === 401 || response.status === 403) {
        await sessionStorage.deleteItemAsync(ACCESS_KEY);
        await sessionStorage.deleteItemAsync(REFRESH_KEY);
        setAccessToken(null);
        return null;
      }
      if (!response.ok) {
        throw new ApiError({
          status: response.status,
          code: "SESSION_REFRESH_FAILED",
          message: "Unable to refresh your session. Please try again.",
        });
      }
      let payload: { data?: { accessToken?: string; refreshToken?: string } };
      try {
        payload = await response.json() as typeof payload;
      } catch {
        throw new ApiError({ status: 502, code: "INVALID_REFRESH_RESPONSE", message: "The server returned an invalid session response." });
      }
      if (!payload.data?.accessToken || !payload.data.refreshToken) {
        throw new ApiError({ status: 502, code: "INVALID_REFRESH_RESPONSE", message: "The server returned an invalid session response." });
      }
      await sessionStorage.setItemAsync(ACCESS_KEY, payload.data.accessToken);
      await sessionStorage.setItemAsync(REFRESH_KEY, payload.data.refreshToken);
      setAccessToken(payload.data.accessToken);
      return payload.data.accessToken;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError({
        status: 0,
        code: "SESSION_STORAGE_ERROR",
        message: "Unable to access your saved session.",
      });
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export class ApiError extends Error {
  status: number;
  code: string;
  details?: unknown;

  constructor(shape: ApiErrorShape) {
    super(shape.message);
    this.name = "ApiError";
    this.status = shape.status;
    this.code = shape.code;
    this.details = shape.details;
  }
}

function getNetworkErrorMessage(fallback: string) {
  if (typeof __DEV__ === "undefined" || !__DEV__) return fallback;
  return `Cannot reach API at ${new URL(API_BASE_URL).origin}. Ensure the device and backend are on the same network and Expo is running in LAN mode.`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { auth?: boolean; idempotencyKey?: string; skipTokenRefresh?: boolean } = {},
): Promise<ApiResponse<T>> {
  const { auth, idempotencyKey, skipTokenRefresh, ...requestOptions } = options;
  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (auth !== false && accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }
  if (idempotencyKey) {
    headers.set("Idempotency-Key", idempotencyKey);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...requestOptions,
      headers,
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiError({ status: 408, code: "REQUEST_TIMEOUT", message: "The request timed out" });
    }
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      console.warn("API request could not reach the server", API_BASE_URL, error);
    }
    throw new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message: getNetworkErrorMessage("Unable to reach the server. Check your connection."),
    });
  } finally {
    clearTimeout(timeout);
  }

  if (response.status === 401 && auth !== false && !skipTokenRefresh) {
    const refreshedToken = await refreshAccessToken();
    if (refreshedToken) {
      return apiRequest<T>(path, { ...options, auth: true, skipTokenRefresh: true });
    }
  }

  const text = await response.text();
  let payload: { success?: boolean; message?: string; data?: T; error?: { code?: string; message?: string; details?: unknown }; meta?: ApiResponse<T>["meta"] } | null = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    throw new ApiError({
      status: response.status,
      code: payload?.error?.code || (payload?.success === false ? "REQUEST_FAILED" : "HTTP_ERROR"),
      message: payload?.error?.message || payload?.message || "The request could not be completed",
      details: payload?.error?.details,
    });
  }

  return {
    success: payload?.success ?? true,
    message: payload?.message,
    data: payload?.data as T,
    meta: payload?.meta ?? null,
  };
}
