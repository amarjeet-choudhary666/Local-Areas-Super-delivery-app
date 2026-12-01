import { Stack, useRouter, useSegments } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAuthStore } from "@/store/authStore";
import { routes } from "@/constants/routes";
import { CustomerBottomNav } from "@/features/customer/components/CustomerBottomNav";

export default function CustomerLayout() {
  const router = useRouter();
  const segments = useSegments();
  const { user, isReady } = useAuthStore();
  useEffect(() => {
    if (!isReady) return;
    if (!user) router.replace(routes.welcome);
    else if (user.role !== "CUSTOMER") router.replace(
      user.role === "RIDER" ? routes.riderDashboard : routes.adminDashboard,
    );
  }, [isReady, router, user]);
  if (!isReady || !user || user.role !== "CUSTOMER") {
    return <View className="flex-1 items-center justify-center bg-canvas"><ActivityIndicator color="#183B32" /></View>;
  }
  const currentScreen = segments[segments.length - 1];
  const showNavigation = ["home", "browse", "cart", "orders", "account"].includes(currentScreen);
  return (
    <View className="flex-1">
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "#F5F6F2" },
        }}
      />
      {showNavigation ? <CustomerBottomNav /> : null}
    </View>
  );
}
