import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAuthStore } from "@/store/authStore";
import { routes } from "@/constants/routes";

export default function RiderLayout() {
  const router = useRouter();
  const { user, isReady } = useAuthStore();
  useEffect(() => {
    if (!isReady) return;
    if (!user) router.replace(routes.welcome);
    else if (user.role !== "RIDER") router.replace(
      user.role === "CUSTOMER" ? routes.customerHome : routes.adminDashboard,
    );
  }, [isReady, router, user]);
  if (!isReady || !user || user.role !== "RIDER") {
    return <View className="flex-1 items-center justify-center bg-canvas"><ActivityIndicator color="#183B32" /></View>;
  }
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#F5F6F2" },
      }}
    />
  );
}
