import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { notificationsApi, type Notification } from "@/api/notifications.api";
import { routes } from "@/constants/routes";

export default function NotificationsScreen() {
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await notificationsApi.list();
      setNotifications(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load notifications");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  const markAllRead = async () => {
    try {
      await notificationsApi.markAllRead();
      setNotifications((current) => current.map((notification) => ({ ...notification, isRead: true })));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to mark notifications as read");
    }
  };

  const open = async (notification: Notification) => {
    try {
      if (!notification.isRead) await notificationsApi.markRead(notification.id);
      setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, isRead: true } : item));
      const orderId = notification.data?.orderId;
      if (typeof orderId === "string") {
        router.push({ pathname: routes.customerOrderDetail, params: { orderId } });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to open this notification");
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, paddingTop: 20 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
      >
        <View className="mx-auto mb-5 w-full max-w-3xl flex-row items-center justify-between">
          <View>
          <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-leaf">Updates</Text>
          <Text className="font-inter-bold mt-1 text-[27px] tracking-[-0.7px] text-ink">Notifications</Text>
          </View>
          <Pressable onPress={() => void markAllRead()}>
            <Text className="font-inter-semibold text-xs text-leaf">Mark all read</Text>
          </Pressable>
        </View>
        <View className="mx-auto w-full max-w-3xl">
        {loading && notifications.length === 0 ? <ActivityIndicator color="#183B32" /> : null}
        {error ? <Text accessibilityRole="alert" className="mb-4 text-xs text-danger">{error}</Text> : null}
        {!loading && !error && notifications.length === 0 ? (
          <View className="rounded-[20px] border border-line bg-surface p-5">
            <Text className="text-sm text-muted">You are all caught up.</Text>
          </View>
        ) : null}
        <View className="gap-3">
          {notifications.map((notification, index) => (
            <Pressable
              key={notification.id}
              onPress={() => void open(notification)}
              className={`rounded-[20px] border p-4 ${notification.isRead ? "border-line bg-surface" : "border-[#D6E4D6] bg-[#F0F5EF]"}`}
            >
              <Text className="font-inter-semibold text-[13px] text-ink">{notification.title}</Text>
              <Text className="mt-1 text-[11px] leading-5 text-muted">{notification.message}</Text>
              <Text className="mt-2 text-[10px] text-muted">{new Date(notification.createdAt).toLocaleString()}</Text>
            </Pressable>
          ))}
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
