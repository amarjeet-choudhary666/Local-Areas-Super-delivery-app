import { afterEach, describe, expect, it, vi } from "vitest";
import { sessionStorage } from "./sessionStorage";

vi.mock("react-native", () => ({ Platform: { OS: "web" } }));
vi.mock("expo-secure-store", () => ({
  getItemAsync: vi.fn(),
  setItemAsync: vi.fn(),
  deleteItemAsync: vi.fn(),
}));

describe("web session storage", () => {
  const browserStorage = {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  };

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("reads and writes tokens in the current browser session", async () => {
    browserStorage.getItem.mockReturnValue("session-refresh-token");
    vi.stubGlobal("sessionStorage", browserStorage);

    await expect(sessionStorage.getItemAsync("refresh")).resolves.toBe("session-refresh-token");
    await sessionStorage.setItemAsync("refresh", "rotated-token");

    expect(browserStorage.getItem).toHaveBeenCalledWith("refresh");
    expect(browserStorage.setItem).toHaveBeenCalledWith("refresh", "rotated-token");
  });

  it("removes a token from the current browser session", async () => {
    vi.stubGlobal("sessionStorage", browserStorage);

    await sessionStorage.deleteItemAsync("refresh");

    expect(browserStorage.removeItem).toHaveBeenCalledWith("refresh");
  });
});
