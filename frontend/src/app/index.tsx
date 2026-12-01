import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useRouter } from "expo-router";
import { WelcomeScreen } from "@/features/auth";
import { useAuthStore } from "@/store/authStore";
import { routes } from "@/constants/routes";

export default function Index() {
  const router = useRouter();
  const { user, isReady } = useAuthStore();

  useEffect(() => {
    if (!isReady) return;
    if (user?.role === "CUSTOMER") router.replace(routes.customerHome);
    if (user?.role === "RIDER") router.replace(routes.riderDashboard);
    if (user?.role === "ADMIN") router.replace(routes.adminDashboard);
  }, [isReady, router, user]);

  if (!isReady || user) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas">
        <ActivityIndicator color="#183B32" />
      </View>
    );
  }
  return <WelcomeScreen />;
}
