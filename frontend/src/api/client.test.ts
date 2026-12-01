// Runtime validation coverage for session refresh and authenticated requests.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as SecureStore from "expo-secure-store";

import { ApiError, apiRequest, getAccessToken, resolveApiBaseUrl, setAccessToken } from "./client";

vi.mock("expo-constants", () => ({ default: { expoConfig: null } }));
vi.mock("react-native", () => ({ Platform: { OS: "ios" } }));
vi.mock("expo-secure-store", () => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}));

const fetchMock = vi.fn<typeof fetch>();
const jsonResponse = (data: unknown, status = 200) =>
  new Response(JSON.stringify({ success: status < 400, data, meta: null }), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("authenticated API requests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", fetchMock);
    vi.mocked(SecureStore.getItemAsync).mockResolvedValue("refresh-token");
    setAccessToken("expired-access-token");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    setAccessToken(null);
  });

  it("uses the Expo host instead of device-local localhost for native requests", () => {
    expect(resolveApiBaseUrl(
      "http://localhost:3000/api/v1",
      "android",
      "192.168.1.35:8081",
    )).toBe("http://192.168.1.35:3000/api/v1");
  });

  it("uses the Android emulator host when Expo host information is unavailable", () => {
    expect(resolveApiBaseUrl("http://localhost:3000/api/v1", "android"))
      .toBe("http://10.0.2.2:3000/api/v1");
  });

  it("uses the browser host when a web app is opened over the local network", () => {
    expect(resolveApiBaseUrl(
      "http://localhost:3000/api/v1",
      "web",
      undefined,
      "192.168.1.35",
    )).toBe("http://192.168.1.35:3000/api/v1");
  });

  it("refreshes an expired access token once and retries with the new token", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(null, 401))
      .mockResolvedValueOnce(jsonResponse({ accessToken: "new-access-token", refreshToken: "new-refresh-token" }))
      .mockResolvedValueOnce(jsonResponse({ id: "order-1" }));

    const response = await apiRequest<{ id: string }>("/orders");

    expect(response.data.id).toBe("order-1");
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get("Authorization")).toBe("Bearer expired-access-token");
    expect(new Headers(fetchMock.mock.calls[2][1]?.headers).get("Authorization")).toBe("Bearer new-access-token");
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith("super_delivery_refresh_token", "new-refresh-token");
  });

  it("does not loop when the retried request remains unauthorized", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(null, 401))
      .mockResolvedValueOnce(jsonResponse({ accessToken: "new-access-token", refreshToken: "new-refresh-token" }))
      .mockResolvedValueOnce(jsonResponse(null, 401));

    await expect(apiRequest("/orders")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("preserves the refresh session when token refresh fails because of a network error", async () => {
    fetchMock
      .mockResolvedValueOnce(jsonResponse(null, 401))
      .mockRejectedValueOnce(new TypeError("Network unavailable"));

    await expect(apiRequest("/orders")).rejects.toMatchObject({
      status: 0,
      code: "NETWORK_ERROR",
    });
    expect(getAccessToken()).toBe("expired-access-token");
    expect(SecureStore.deleteItemAsync).not.toHaveBeenCalled();
  });

  it("surfaces API errors as typed request failures", async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse(null, 401));
    vi.mocked(SecureStore.getItemAsync).mockResolvedValue(null);

    await expect(apiRequest("/orders")).rejects.toBeInstanceOf(ApiError);
  });
});
