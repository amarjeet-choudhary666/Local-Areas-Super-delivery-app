import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { ordersApi, type OrderDetail } from "@/api/orders.api";
import { routes } from "@/constants/routes";

const money = (paise: number) => `₹${(paise / 100).toFixed(2)}`;
const canCancel = (status: string) => status === "PENDING" || status === "CONFIRMED";

export default function OrderDetailScreen() {
  const router = useRouter();
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!orderId) return;
    setLoading(true);
    setError(null);
    try {
      const response = await ordersApi.detail(orderId);
      setOrder(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load this order");
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  const cancel = async () => {
    if (!order) return;
    setBusy(true);
    setError(null);
    try {
      const response = await ordersApi.cancel(order.id, "Cancelled by customer");
      setOrder(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to cancel this order");
    } finally {
      setBusy(false);
    }
  };

  const reorder = async () => {
    if (!order) return;
    setBusy(true);
    setError(null);
    try {
      const result = await ordersApi.reorder(order.id);
      const unavailable = result.data.items.filter((item) => !item.available).length;
      if (unavailable > 0) setError(`${unavailable} item${unavailable === 1 ? " is" : "s are"} currently unavailable. Available items were added to your cart.`);
      router.push(routes.customerCart);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to reorder these products");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36, paddingTop: 20 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
      >
        <View className="mx-auto w-full max-w-3xl">
        <Pressable onPress={() => router.back()} className="mb-5 self-start">
          <Text className="font-inter-semibold text-xs text-leaf">‹  Back to orders</Text>
        </Pressable>
        {loading ? <ActivityIndicator color="#183B32" /> : null}
        {error && !order ? (
          <View className="rounded-[20px] border border-line bg-surface p-4">
            <Text accessibilityRole="alert" className="text-sm text-danger">{error}</Text>
            <Pressable onPress={() => void load()} className="mt-3"><Text className="font-inter-semibold text-xs text-leaf">Retry</Text></Pressable>
          </View>
        ) : null}
        {order ? (
          <>
            <View className="rounded-[24px] bg-forest p-5">
              <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.1px] text-[#C7D5C9]">Order {order.orderNumber}</Text>
              <Text className="font-inter-bold mt-2 text-[23px] tracking-[-0.5px] text-white">{order.status.replaceAll("_", " ")}</Text>
              {order.delivery ? <Text className="mt-2 text-[11px] text-[#D3DED6]">Delivery: {order.delivery.status.replaceAll("_", " ").toLowerCase()}</Text> : null}
              {order.delivery?.riderProfile?.user ? (
                <Text className="mt-2 text-[11px] text-[#D3DED6]">
                  Rider: {order.delivery.riderProfile.user.name}{order.delivery.riderProfile.user.phone ? ` - ${order.delivery.riderProfile.user.phone}` : ""}
                </Text>
              ) : null}
            </View>

            <View className="mt-3 rounded-[20px] border border-line bg-surface p-5">
              <Text className="font-inter-semibold mb-4 text-[14px] text-ink">Items</Text>
              {order.items?.map((item) => (
                <View key={item.id} className="mb-3 flex-row justify-between">
                  <Text className="flex-1 pr-3 text-[12px] text-muted">{item.productNameSnapshot} × {item.quantity}</Text>
                  <Text className="text-[12px] text-ink">{money(item.totalPaise)}</Text>
                </View>
              ))}
            </View>

            {order.address ? (
              <View className="mt-3 rounded-[20px] border border-line bg-surface p-5">
                <Text className="font-inter-semibold text-[13px] text-ink">Delivery address</Text>
                <Text className="mt-2 text-[11px] leading-5 text-muted">
                  {order.address.fullAddress}, {order.address.city}, {order.address.state} {order.address.postalCode}
                </Text>
              </View>
            ) : null}

            <View className="mt-3 rounded-[20px] border border-line bg-surface p-5">
              <Text className="font-inter-semibold mb-4 text-[13px] text-ink">Payment summary</Text>
              {[
                ["Subtotal", order.subtotalPaise],
                ["Delivery", order.deliveryFeePaise],
                ["Tax", order.taxPaise],
                ["Discount", -order.discountPaise],
                ["Total", order.totalPaise],
              ].map(([label, amount]) => (
                <View key={label} className="mb-2 flex-row justify-between">
                  <Text className={`text-[12px] ${label === "Total" ? "font-inter-bold text-ink" : "text-muted"}`}>{label}</Text>
                  <Text className={`text-[12px] ${label === "Total" ? "font-inter-bold text-ink" : "text-ink"}`}>{money(Number(amount))}</Text>
                </View>
              ))}
              <Text className="mt-1 text-[10px] uppercase tracking-[0.5px] text-muted">
                {order.paymentMethod.replaceAll("_", " ")} - {order.paymentStatus.toLowerCase()}
              </Text>
            </View>

            {order.statusHistory?.length ? (
              <View className="mt-3 rounded-[20px] border border-line bg-surface p-5">
                <Text className="font-inter-semibold mb-4 text-[13px] text-ink">Order updates</Text>
                {order.statusHistory.map((entry) => (
                  <View key={entry.id} className="mb-3 border-l-2 border-[#D9E5D6] pl-3">
                    <Text className="font-inter-semibold text-[11px] text-ink">{entry.newStatus.replaceAll("_", " ")}</Text>
                    <Text className="mt-1 text-[10px] leading-4 text-muted">
                      {new Date(entry.createdAt).toLocaleString()}{entry.note ? ` - ${entry.note}` : ""}
                    </Text>
                  </View>
                ))}
              </View>
            ) : null}

            {error ? <Text accessibilityRole="alert" className="mt-4 text-xs leading-5 text-danger">{error}</Text> : null}
            {canCancel(order.status) ? (
              <Pressable
                onPress={() => Alert.alert("Cancel order?", "This will cancel the order and release reserved stock.", [
                  { text: "Keep order", style: "cancel" },
                  { text: "Cancel order", style: "destructive", onPress: () => void cancel() },
                ])}
                disabled={busy}
                className="mt-4 h-11 items-center justify-center rounded-xl border border-danger bg-surface"
              >
                <Text className="font-inter-semibold text-[12px] text-danger">{busy ? "Please wait..." : "Cancel order"}</Text>
              </Pressable>
            ) : null}
            {(order.status === "DELIVERED" || order.status === "CANCELLED") ? (
              <Pressable onPress={() => void reorder()} disabled={busy} className="mt-3 h-11 items-center justify-center rounded-xl bg-forest">
                <Text className="font-inter-semibold text-[12px] text-white">{busy ? "Please wait..." : "Order again"}</Text>
              </Pressable>
            ) : null}
          </>
        ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
