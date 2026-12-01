import { Pressable, Text, View } from "react-native";
import { useRouter, useSegments } from "expo-router";
import { Grid2X2, Home, Package, ShoppingCart, User } from "lucide-react-native";

import { routes } from "../../../constants/routes";
import { useCartStore } from "../../../store/cartStore";

const tabs = [
  { label: "Home", segment: "home", route: routes.customerHome, icon: Home },
  { label: "Browse", segment: "browse", route: routes.customerBrowse, icon: Grid2X2 },
  { label: "Cart", segment: "cart", route: routes.customerCart, icon: ShoppingCart },
  { label: "Orders", segment: "orders", route: routes.customerOrders, icon: Package },
  { label: "Account", segment: "account", route: routes.customerAccount, icon: User },
] as const;

export function CustomerBottomNav() {
  const router = useRouter();
  const segments = useSegments();
  const activeSegment = segments[segments.length - 1];
  const itemCount = useCartStore((state) => state.cart?.itemCount ?? 0);

  return (
    <View className="absolute bottom-0 left-0 right-0 border-t border-line bg-surface px-2 pb-2 pt-2">
      <View className="mx-auto w-full max-w-3xl flex-row items-center justify-around">
        {tabs.map(({ label, segment, route, icon: Icon }) => {
          const selected = activeSegment === segment;
          return (
            <Pressable
              key={label}
              onPress={() => router.push(route)}
              className={`h-14 min-w-[58px] items-center justify-center rounded-2xl px-2 ${selected ? "bg-sage" : ""}`}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              accessibilityLabel={label}
            >
              <View>
                <Icon size={19} color={selected ? "#183B32" : "#6E7973"} strokeWidth={selected ? 2.2 : 1.8} />
                {label === "Cart" && itemCount > 0 ? (
                  <View className="absolute -right-2 -top-2 min-h-4 min-w-4 items-center justify-center rounded-full bg-sand px-1">
                    <Text className="font-inter-bold text-[9px] text-white">{itemCount}</Text>
                  </View>
                ) : null}
              </View>
              <Text className={`font-inter-semibold mt-1 text-[9px] ${selected ? "text-forest" : "text-muted"}`}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
