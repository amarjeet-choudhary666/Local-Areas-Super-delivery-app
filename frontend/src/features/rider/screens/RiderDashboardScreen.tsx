import { useCallback, useEffect, useState } from "react";
import * as Location from "expo-location";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { ChevronRight, LogOut, MapPin, Navigation, PackageCheck, Truck } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { riderApi } from "../../../api/orders.api";
import { useAuthStore } from "../../../store/authStore";

type Dashboard = {
  todayEarningsPaise?: number;
  deliveriesCompletedToday?: number;
  pendingAssignments?: number;
  activeDelivery?: {
    id: string;
    status: string;
    order?: { orderNumber: string; totalPaise: number; address?: { fullAddress: string } };
  } | null;
  isOnline?: boolean;
};

export function RiderDashboardScreen() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const logout = useAuthStore((state) => state.logout);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await riderApi.dashboard();
      setDashboard(response.data as Dashboard);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load rider dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);

  useEffect(() => {
    if (!dashboard?.isOnline || !dashboard.activeDelivery) return;
    let subscription: Location.LocationSubscription | null = null;
    void (async () => {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setError("Location permission is required while tracking an active delivery.");
        return;
      }
      subscription = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 25, timeInterval: 10_000 },
        (location) => {
          void riderApi.location(location.coords.latitude, location.coords.longitude).catch((err: unknown) => {
            setError(err instanceof Error ? err.message : "Unable to update your location");
          });
        },
      );
    })();
    return () => subscription?.remove();
  }, [dashboard?.activeDelivery, dashboard?.activeDelivery?.id, dashboard?.isOnline]);

  const toggleOnline = async () => {
    if (!dashboard) return;
    try {
      await riderApi.availability(!dashboard.isOnline);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update availability");
    }
  };

  const action = async (name: "accept" | "arrived-pickup" | "pickup" | "start" | "arrived-dropoff" | "complete") => {
    if (!dashboard?.activeDelivery) return;
    try {
      await riderApi.deliveryAction(dashboard.activeDelivery.id, name);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update delivery");
    }
  };

  if (loading && !dashboard) {
    return <SafeAreaView className="flex-1 items-center justify-center bg-canvas"><ActivityIndicator color="#183B32" /></SafeAreaView>;
  }

  const active = dashboard?.activeDelivery;
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void load()} />}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36, paddingTop: 16 }}
      >
        <View className="mx-auto w-full max-w-4xl">
        <View className="mb-6 flex-row items-center justify-between">
          <View>
            <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-leaf">Rider workspace</Text>
            <Text className="font-inter-bold mt-1 text-[24px] tracking-[-0.7px] text-ink">Your day, at a glance</Text>
          </View>
          <View className="flex-row items-center">
            <Pressable onPress={() => void toggleOnline()} className={`mr-2 h-10 flex-row items-center rounded-xl px-3 ${dashboard?.isOnline ? "bg-forest" : "border border-line bg-surface"}`}>
              <View className={`mr-2 h-2 w-2 rounded-full ${dashboard?.isOnline ? "bg-[#A8D19A]" : "bg-[#98A29B]"}`} />
              <Text className={`font-inter-semibold text-[11px] ${dashboard?.isOnline ? "text-white" : "text-ink"}`}>{dashboard?.isOnline ? "Online" : "Go online"}</Text>
            </Pressable>
            <Pressable onPress={() => void logout()} className="h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface" accessibilityRole="button" accessibilityLabel="Sign out">
              <LogOut size={15} color="#6E7973" />
            </Pressable>
          </View>
        </View>

        {error ? (
          <Pressable onPress={() => void load()} className="mb-4 rounded-2xl border border-line bg-surface p-4">
            <Text className="text-xs text-danger">{error}</Text>
            <Text className="font-inter-semibold mt-1 text-xs text-leaf">Retry</Text>
          </Pressable>
        ) : null}

        <View className="gap-3 md:flex-row">
          <View className="flex-1 rounded-[20px] border border-line bg-surface p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-[11px] text-muted">Completed today</Text>
              <View className="h-8 w-8 items-center justify-center rounded-xl bg-sage"><PackageCheck size={16} color="#426B53" /></View>
            </View>
            <Text className="font-inter-bold mt-2 text-[23px] tracking-[-0.6px] text-ink">{dashboard?.deliveriesCompletedToday ?? 0}</Text>
          </View>
          <View className="flex-1 rounded-[20px] border border-line bg-surface p-4">
            <View className="flex-row items-center justify-between">
              <Text className="text-[11px] text-muted">Today&apos;s earnings</Text>
              <View className="h-8 w-8 items-center justify-center rounded-xl bg-[#F5EFDF]"><Text className="font-inter-bold text-xs text-[#8D682E]">₹</Text></View>
            </View>
            <Text className="font-inter-bold mt-2 text-[23px] tracking-[-0.6px] text-ink">₹{((dashboard?.todayEarningsPaise ?? 0) / 100).toFixed(2)}</Text>
          </View>
        </View>

        <View className="mt-8">
          <View className="mb-4">
            <Text className="font-inter-bold text-[19px] tracking-[-0.4px] text-ink">Current delivery</Text>
            <Text className="mt-1 text-[11px] text-muted">Your next step and customer destination.</Text>
          </View>
          {active ? (
            <View className="rounded-[24px] border border-line bg-surface p-5">
              <View className="mb-4 flex-row items-center justify-between border-b border-line pb-4">
                <View className="flex-row items-center">
                  <View className="mr-3 h-10 w-10 items-center justify-center rounded-xl bg-sage"><Truck size={18} color="#426B53" /></View>
                  <View>
                    <Text className="font-inter-semibold text-[12px] text-ink">Order {active.order?.orderNumber}</Text>
                    <Text className="mt-1 text-[10px] uppercase tracking-[0.8px] text-leaf">{active.status.replaceAll("_", " ")}</Text>
                  </View>
                </View>
                <ChevronRight size={17} color="#6E7973" />
              </View>
              <View className="flex-row items-start">
                <View className="mt-0.5 h-9 w-9 items-center justify-center rounded-xl bg-sage">
                  <MapPin size={16} color="#183B32" />
                </View>
                <View className="ml-3 flex-1">
                  <Text className="font-inter-semibold text-[10px] uppercase tracking-[0.8px] text-muted">Drop-off address</Text>
                  <Text className="font-inter-semibold mt-1 text-[13px] leading-5 text-ink">{active.order?.address?.fullAddress || "Address unavailable"}</Text>
                </View>
              </View>
              <Pressable onPress={() => void action(active.status === "ASSIGNED" ? "accept" : active.status === "ACCEPTED" ? "arrived-pickup" : active.status === "ARRIVED_PICKUP" ? "pickup" : active.status === "PICKED_UP" ? "start" : active.status === "IN_TRANSIT" ? "arrived-dropoff" : "complete")} className="mt-5 h-12 flex-row items-center justify-center rounded-xl bg-forest">
                {active.status === "DELIVERED" ? <PackageCheck size={18} color="#FFFFFF" /> : <Navigation size={18} color="#FFFFFF" />}
                <Text className="font-inter-semibold ml-2 text-[12px] text-white">Update delivery · {active.status.replaceAll("_", " ").toLowerCase()}</Text>
              </Pressable>
            </View>
          ) : (
            <View className="items-center rounded-[24px] border border-line bg-surface px-5 py-9">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-sage"><Truck size={21} color="#426B53" /></View>
              <Text className="font-inter-semibold mt-3 text-[13px] text-ink">No active delivery</Text>
              <Text className="mt-1 text-center text-[11px] leading-5 text-muted">Stay online to receive your next assignment.</Text>
            </View>
          )}
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
