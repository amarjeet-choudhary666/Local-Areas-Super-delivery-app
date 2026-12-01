import { io, type Socket } from "socket.io-client";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL, getAccessToken } from "./client";

let socket: Socket | null = null;

export async function connectSocket() {
  if (socket?.connected) return socket;
  const token = getAccessToken() || await SecureStore.getItemAsync("super_delivery_access_token");
  if (!token) return null;
  const serverUrl = API_BASE_URL.replace(/\/api\/v1\/?$/, "");
  socket = io(serverUrl, {
    transports: ["websocket"],
    auth: { token },
  });
  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
