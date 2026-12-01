import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { Activity, Banknote, LogOut, Search, ShoppingBag, SlidersHorizontal } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { adminApi, type AvailableRider } from "../../../api/orders.api";
import { useAuthStore } from "../../../store/authStore";

type Dashboard = {
  totalOrders?: number;
  activeOrders?: number;
  totalRevenuePaise?: number;
  recentOrders?: { id: string; orderNumber: string; totalPaise: number; status: string; customer?: { name: string }; createdAt: string }[];
};

export function AdminDashboardScreen() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [orders, setOrders] = useState<Dashboard["recentOrders"]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [assignmentOrderId, setAssignmentOrderId] = useState<string | null>(null);
  const [availableRiders, setAvailableRiders] = useState<AvailableRider[]>([]);
  const [loadingRiders, setLoadingRiders] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const logout = useAuthStore((state) => state.logout);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashboardResponse, ordersResponse] = await Promise.all([
        adminApi.dashboard(),
        adminApi.orders("page=1&limit=20"),
      ]);
      const data = dashboardResponse.data as Dashboard;
      setDashboard(data);
      setOrders((ordersResponse.data as Dashboard["recentOrders"]) || data.recentOrders || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load admin dashboard");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);

  const filteredOrders = (orders || []).filter((order) => {
    const matchesSearch = `${order.orderNumber} ${order.customer?.name || ""}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesSearch && (filter === "All" || order.status === filter);
  });

  const nextStatus: Record<string, "CONFIRMED" | "PREPARING" | "READY_FOR_PICKUP"> = {
    PENDING: "CONFIRMED",
    CONFIRMED: "PREPARING",
    PREPARING: "READY_FOR_PICKUP",
  };

  const advanceOrder = async (orderId: string, status: "CONFIRMED" | "PREPARING" | "READY_FOR_PICKUP") => {
    setUpdatingOrderId(orderId);
    setError(null);
    try {
      await adminApi.updateOrderStatus(orderId, status);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const loadRiders = async (orderId: string) => {
    setLoadingRiders(true);
    setError(null);
    setAssignmentOrderId(orderId);
    try {
      const response = await adminApi.availableRiders();
      setAvailableRiders(response.data);
    } catch (err) {
      setAssignmentOrderId(null);
      setError(err instanceof Error ? err.message : "Unable to load available riders");
    } finally {
      setLoadingRiders(false);
    }
  };

  const assignRider = async (orderId: string, riderProfileId: string) => {
    setAssigning(true);
    setError(null);
    try {
      await adminApi.assignRider(orderId, riderProfileId);
      setAssignmentOrderId(null);
      setAvailableRiders([]);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to assign this rider");
    } finally {
      setAssigning(false);
    }
  };

  if (loading && !dashboard) {
    return <SafeAreaView className="flex-1 items-center justify-center bg-canvas"><ActivityIndicator color="#183B32" /></SafeAreaView>;
  }

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36, paddingTop: 16 }}>
        <View className="mx-auto w-full max-w-6xl">
        <View className="mb-6 flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl bg-forest">
              <ShoppingBag size={20} color="#FFFFFF" />
            </View>
            <View>
              <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-leaf">Super Delivery · Operations</Text>
              <Text className="font-inter-bold mt-1 text-[24px] tracking-[-0.7px] text-ink">Today&apos;s overview</Text>
            </View>
          </View>
          <Pressable onPress={() => void logout()} className="h-10 flex-row items-center justify-center rounded-xl border border-line bg-surface px-3">
            <LogOut size={15} color="#6E7973" />
            <Text className="font-inter-semibold ml-2 text-[11px] text-muted">Sign out</Text>
          </Pressable>
        </View>
        {error ? (
          <Pressable onPress={() => void load()} className="mb-4 rounded-2xl border border-line bg-surface p-4">
            <Text className="text-xs text-danger">{error}</Text>
            <Text className="font-inter-semibold mt-1 text-xs text-leaf">Retry</Text>
          </Pressable>
        ) : null}
        <View className="gap-3 md:flex-row">
          {[
            [String(dashboard?.totalOrders ?? 0), "Orders today", ShoppingBag],
            [`₹${((dashboard?.totalRevenuePaise ?? 0) / 100).toFixed(2)}`, "Gross revenue", Banknote],
            [String(dashboard?.activeOrders ?? 0), "In progress", Activity],
          ].map(([value, label, Icon]) => {
            const StatIcon = Icon;
            return (
            <View key={String(label)} className="flex-1 rounded-[20px] border border-line bg-surface p-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-[11px] text-muted">{String(label)}</Text>
                <View className="h-8 w-8 items-center justify-center rounded-xl bg-sage">
                  <StatIcon size={16} color="#426B53" />
                </View>
              </View>
              <Text className="font-inter-bold mt-2 text-[23px] tracking-[-0.6px] text-ink">{String(value)}</Text>
            </View>
            );
          })}
        </View>
        <View className="mt-8">
          <View className="flex-row items-end justify-between">
            <View>
              <Text className="font-inter-bold text-[19px] tracking-[-0.4px] text-ink">Order management</Text>
              <Text className="mt-1 text-[11px] text-muted">Review, progress, and assign deliveries.</Text>
            </View>
            <Text className="font-inter-semibold text-[11px] text-muted">{filteredOrders.length} shown</Text>
          </View>
          <View className="mt-4 h-12 flex-row items-center rounded-2xl border border-line bg-surface px-4">
            <Search size={16} color="#6E7973" />
            <TextInput value={search} onChangeText={setSearch} placeholder="Search order number or customer" placeholderTextColor="#6E7973" className="ml-2.5 flex-1 text-[13px] text-ink" />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3" contentContainerStyle={{ gap: 8 }}>
            {["All", "PENDING", "CONFIRMED", "PREPARING", "READY_FOR_PICKUP", "ASSIGNED", "DELIVERED", "CANCELLED"].map((status) => (
              <Pressable key={status} onPress={() => setFilter(status)} className={`h-9 items-center justify-center rounded-full border px-3.5 ${filter === status ? "border-forest bg-forest" : "border-line bg-surface"}`}>
                <Text className={`font-inter-semibold text-[11px] ${filter === status ? "text-white" : "text-muted"}`}>{status === "All" ? "All" : status.replaceAll("_", " ").toLowerCase()}</Text>
              </Pressable>
            ))}
          </ScrollView>
          <View className="mt-4 gap-3">
            {filteredOrders.length === 0 ? (
              <View className="items-center rounded-[20px] border border-line bg-surface px-5 py-8">
                <SlidersHorizontal size={20} color="#6E7973" />
                <Text className="font-inter-semibold mt-3 text-sm text-ink">No matching orders</Text>
              </View>
            ) : filteredOrders.map((order) => (
              <View key={order.id} className="rounded-[20px] border border-line bg-surface p-4">
                <View className="flex-row items-center">
                <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-sage">
                  <ShoppingBag size={17} color="#426B53" />
                </View>
                <View className="flex-1">
                  <Text className="font-inter-semibold text-[13px] text-ink">{order.customer?.name || "Customer"}</Text>
                  <Text className="mt-1 text-[10px] text-muted">{order.orderNumber} · {new Date(order.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</Text>
                </View>
                <View className="items-end">
                  <Text className="font-inter-bold text-[13px] text-ink">₹{((order.totalPaise || 0) / 100).toFixed(2)}</Text>
                  <View className="mt-1 rounded-full bg-sage px-2.5 py-1">
                    <Text className="font-inter-semibold text-[9px] uppercase tracking-[0.4px] text-leaf">{order.status.replaceAll("_", " ")}</Text>
                  </View>
                </View>
                </View>
                <View className="mt-3 flex-row flex-wrap gap-3">
                  {nextStatus[order.status] ? (
                    <Pressable
                      onPress={() => void advanceOrder(order.id, nextStatus[order.status])}
                      disabled={updatingOrderId === order.id}
                      className="rounded-xl bg-forest px-3.5 py-2.5"
                    >
                      <Text className="font-inter-semibold text-[10px] text-white">
                        {updatingOrderId === order.id ? "Updating..." : `Mark ${nextStatus[order.status].replaceAll("_", " ").toLowerCase()}`}
                      </Text>
                    </Pressable>
                  ) : null}
                  {order.status === "READY_FOR_PICKUP" ? (
                    <Pressable
                      onPress={() => assignmentOrderId === order.id
                        ? setAssignmentOrderId(null)
                        : void loadRiders(order.id)}
                      disabled={loadingRiders || assigning}
                      className="rounded-xl border border-line bg-canvas px-3.5 py-2.5"
                    >
                      <Text className="font-inter-semibold text-[10px] text-leaf">
                        {loadingRiders && assignmentOrderId === order.id ? "Loading riders..." : "Assign rider"}
                      </Text>
                    </Pressable>
                  ) : null}
                  {assignmentOrderId === order.id ? (
                    <View className="mt-1 w-full rounded-2xl bg-canvas p-3">
                      {availableRiders.length === 0 ? (
                        <Text className="text-[11px] leading-5 text-muted">No approved riders are currently online and available.</Text>
                      ) : availableRiders.map((rider) => (
                        <Pressable
                          key={rider.id}
                          onPress={() => void assignRider(order.id, rider.id)}
                          disabled={assigning}
                          className="border-b border-line py-3 last:border-b-0"
                        >
                          <Text className="font-inter-semibold text-[12px] text-ink">
                            {assigning ? "Assigning..." : rider.user.name}
                          </Text>
                          <Text className="mt-1 text-[10px] text-muted">
                            {rider.vehicleType || "Vehicle not set"} - {rider.rating.toFixed(1)} rating
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
