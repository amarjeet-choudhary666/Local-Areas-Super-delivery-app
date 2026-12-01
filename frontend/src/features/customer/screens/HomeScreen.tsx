import { useCallback, useEffect } from "react";
import { Pressable, RefreshControl, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CategoryList } from "../components/CategoryList";
import { HomeBanner } from "../components/HomeBanner";
import { HomeHeader } from "../components/HomeHeader";
import { PopularProducts } from "../components/PopularProducts";
import { useCartStore } from "../../../store/cartStore";

export function HomeScreen() {
  const fetchCart = useCartStore((state) => state.fetchCart);
  const cartLoading = useCartStore((state) => state.isLoading);
  const cartError = useCartStore((state) => state.error);
  const refresh = useCallback(() => { void fetchCart(); }, [fetchCart]);
  useEffect(() => { void fetchCart(); }, [fetchCart]);
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 116 }}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={cartLoading} onRefresh={refresh} />}
      >
        <HomeHeader />
        {cartError ? (
          <Pressable onPress={() => void fetchCart()} className="mx-auto mt-3 w-full max-w-6xl rounded-2xl border border-line bg-surface p-4 md:px-8">
            <Text className="text-xs text-danger">{cartError}</Text>
            <Text className="font-inter-semibold mt-1 text-xs text-leaf">Retry cart sync</Text>
          </Pressable>
        ) : null}
        <HomeBanner />
        <CategoryList />
        <PopularProducts />
      </ScrollView>
    </SafeAreaView>
  );
}
