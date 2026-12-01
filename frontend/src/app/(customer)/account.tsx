import { Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Bell, ChevronRight, LogOut, MapPin } from "lucide-react-native";

import { routes } from "@/constants/routes";
import { useAuthStore } from "@/store/authStore";

const links = [
  { title: "Delivery addresses", description: "Manage saved locations", route: routes.customerAddresses, icon: MapPin },
  { title: "Notifications", description: "Order and delivery updates", route: "/(customer)/notifications", icon: Bell },
] as const;

export default function AccountScreen() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const signOut = async () => {
    await logout();
    router.replace(routes.welcome);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 104, paddingTop: 16 }}>
        <View className="mx-auto w-full max-w-3xl">
        <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-leaf">Profile</Text>
        <Text className="font-inter-bold mb-5 mt-1 text-[27px] tracking-[-0.7px] text-ink">Account</Text>
        <View className="mb-5 overflow-hidden rounded-[24px] bg-forest p-5">
          <View className="h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <Text className="font-inter-bold text-lg text-white">{user?.name?.slice(0, 1).toUpperCase() || "S"}</Text>
          </View>
          <Text className="font-inter-bold mt-4 text-[18px] text-white">{user?.name}</Text>
          <Text className="mt-1 text-[12px] text-[#D3DED6]">{user?.email}</Text>
          {user?.phone ? <Text className="mt-1 text-[12px] text-[#D3DED6]">{user.phone}</Text> : null}
          <Text className="font-inter-semibold mt-4 self-start rounded-full bg-white/15 px-3 py-1.5 text-[9px] uppercase tracking-[1px] text-white">
            {user?.role?.toLowerCase()}
          </Text>
        </View>
        <View className="overflow-hidden rounded-[20px] border border-line bg-surface">
          {links.map(({ title, description, route, icon: Icon }, index) => (
            <Pressable
              key={title}
              onPress={() => router.push(route)}
              className={`flex-row items-center p-4 ${index !== links.length - 1 ? "border-b border-line" : ""}`}
            >
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-sage">
              <Icon size={18} color="#183B32" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="font-inter-semibold text-[13px] text-ink">{title}</Text>
                <Text className="mt-1 text-[11px] text-muted">{description}</Text>
              </View>
              <ChevronRight size={17} color="#6E7973" />
            </Pressable>
          ))}
        </View>
        <Pressable onPress={() => void signOut()} className="mt-5 h-12 flex-row items-center justify-center rounded-xl border border-line bg-surface">
          <LogOut size={16} color="#B55249" />
          <Text className="font-inter-semibold ml-2 text-[13px] text-danger">Sign out</Text>
        </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
