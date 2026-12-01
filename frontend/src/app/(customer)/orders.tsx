import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronRight, Package } from "lucide-react-native";

import { ordersApi, type OrderSummary } from "@/api/orders.api";
import { routes } from "@/constants/routes";

const money = (paise: number) => `₹${(paise / 100).toFixed(2)}`;

export default function OrdersScreen() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await ordersApi.list("page=1&limit=50");
      setOrders(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your orders");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 112, paddingTop: 20 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
      >
        <View className="mx-auto w-full max-w-3xl">
        <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-leaf">Order history</Text>
        <Text className="font-inter-bold mb-5 mt-1 text-[27px] tracking-[-0.7px] text-ink">Your orders</Text>
        {loading && orders.length === 0 ? <ActivityIndicator color="#183B32" /> : null}
        {error ? (
          <Pressable onPress={() => void load()} className="mb-4 rounded-2xl border border-line bg-surface p-4">
            <Text accessibilityRole="alert" className="text-xs text-danger">{error}</Text>
            <Text className="font-inter-semibold mt-2 text-xs text-leaf">Retry</Text>
          </Pressable>
        ) : null}
        {!loading && !error && orders.length === 0 ? (
          <View className="items-center rounded-[24px] border border-line bg-surface px-5 py-10">
            <View className="h-14 w-14 items-center justify-center rounded-[20px] bg-sage">
              <Package size={23} color="#183B32" />
            </View>
            <Text className="font-inter-bold mt-4 text-[15px] text-ink">Your next order starts here</Text>
            <Text className="mt-2 max-w-[270px] text-center text-[12px] leading-5 text-muted">Once you place an order, its progress and delivery details will live here.</Text>
            <Pressable onPress={() => router.push(routes.customerBrowse)} className="mt-5 rounded-xl bg-forest px-5 py-3">
              <Text className="font-inter-semibold text-xs text-white">Browse the market</Text>
            </Pressable>
          </View>
        ) : null}
        <View className="gap-3">
          {orders.map((order, index) => (
            <Pressable
              key={order.id}
              onPress={() => router.push({ pathname: routes.customerOrderDetail, params: { orderId: order.id } })}
              className="flex-row items-center rounded-[20px] border border-line bg-surface p-4"
            >
              <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl bg-sage">
                <Package size={19} color="#426B53" />
              </View>
              <View className="flex-1">
                <Text className="font-inter-semibold text-[13px] text-ink">{order.orderNumber}</Text>
                <Text className="mt-1 text-[11px] text-muted">{new Date(order.createdAt).toLocaleDateString()}</Text>
                <View className="mt-2 self-start rounded-full bg-sage px-2.5 py-1">
                  <Text className="font-inter-semibold text-[9px] uppercase tracking-[0.5px] text-leaf">{order.status.replaceAll("_", " ")}</Text>
                </View>
              </View>
              <View className="items-end">
                <Text className="font-inter-bold text-[13px] text-ink">{money(order.totalPaise)}</Text>
                <ChevronRight className="mt-2" size={17} color="#6E7973" />
              </View>
            </Pressable>
          ))}
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
