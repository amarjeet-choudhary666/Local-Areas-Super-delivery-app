import { useCallback, useEffect } from "react";
import { ActivityIndicator, Image, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Leaf, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react-native";

import { routes } from "@/constants/routes";
import { useCartStore } from "@/store/cartStore";

const money = (paise: number) => `₹${(paise / 100).toFixed(2)}`;

export default function CartScreen() {
  const router = useRouter();
  const cart = useCartStore((state) => state.cart);
  const loading = useCartStore((state) => state.isLoading);
  const error = useCartStore((state) => state.error);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const updateItem = useCartStore((state) => state.updateItem);
  const removeItem = useCartStore((state) => state.removeItem);

  useEffect(() => { void fetchCart(); }, [fetchCart]);
  const updateQuantity = useCallback(async (itemId: string, quantity: number) => {
    try {
      if (quantity < 1) await removeItem(itemId);
      else await updateItem(itemId, quantity);
    } catch {
      await fetchCart();
    }
  }, [fetchCart, removeItem, updateItem]);

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120, paddingTop: 20 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={() => void fetchCart()} />}
      >
        <View className="mx-auto w-full max-w-3xl">
        <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-leaf">Your basket</Text>
        <Text className="font-inter-bold mb-5 mt-1 text-[27px] tracking-[-0.7px] text-ink">Ready when you are.</Text>
        {loading && !cart ? <ActivityIndicator color="#183B32" /> : null}
        {error ? (
          <Pressable onPress={() => void fetchCart()} className="mb-4 rounded-2xl border border-line bg-surface p-4">
            <Text accessibilityRole="alert" className="text-xs text-danger">{error}</Text>
            <Text className="font-inter-semibold mt-2 text-xs text-leaf">Retry</Text>
          </Pressable>
        ) : null}
        {!loading && cart?.items.length === 0 ? (
          <View className="items-center rounded-[24px] border border-line bg-surface px-6 py-10">
            <View className="h-14 w-14 items-center justify-center rounded-[20px] bg-sage">
              <ShoppingBag size={24} color="#183B32" />
            </View>
            <Text className="font-inter-bold mt-4 text-[16px] text-ink">Your basket is taking a breather</Text>
            <Text className="mt-2 max-w-[260px] text-center text-[12px] leading-5 text-muted">Explore the catalog and add a few everyday favorites.</Text>
            <Pressable onPress={() => router.push(routes.customerBrowse)} className="mt-5 rounded-xl bg-forest px-5 py-3">
              <Text className="font-inter-semibold text-xs text-white">Explore products</Text>
            </Pressable>
          </View>
        ) : null}
        {cart?.items.map((item) => (
          <View key={item.id} className="mb-3 flex-row items-center rounded-[20px] border border-line bg-surface p-3">
            <View className="mr-3 h-[72px] w-[72px] items-center justify-center overflow-hidden rounded-2xl bg-sage">
              {item.product.imageUrl ? (
                <Image source={{ uri: item.product.imageUrl }} className="h-full w-full" resizeMode="cover" accessibilityLabel={item.product.name} />
              ) : <Leaf size={24} color="#426B53" />}
            </View>
            <View className="flex-1 pr-2">
              <Text className="font-inter-semibold text-[13px] text-ink" numberOfLines={2}>{item.product.name}</Text>
              <Text className="mt-1 text-[11px] text-muted">{money(item.product.pricePaise)} · {item.product.unit}</Text>
              {!item.product.isAvailable || item.product.availableStock < item.quantity ? (
                <Text className="mt-1 text-[10px] text-danger">Stock changed; update or remove this item.</Text>
              ) : null}
              <Text className="font-inter-bold mt-2 text-sm text-ink">{money(item.lineTotalPaise)}</Text>
            </View>
            <View className="items-center">
              <View className="flex-row items-center">
              <Pressable
                onPress={() => void updateQuantity(item.id, item.quantity - 1)}
                disabled={loading}
                className="h-8 w-8 items-center justify-center rounded-xl border border-line bg-canvas"
                accessibilityRole="button"
                accessibilityLabel={`Decrease ${item.product.name} quantity`}
              ><Minus size={14} color="#183B32" /></Pressable>
              <Text className="mx-2.5 min-w-4 text-center text-[13px] text-ink">{item.quantity}</Text>
              <Pressable
                onPress={() => void updateQuantity(item.id, item.quantity + 1)}
                disabled={loading || item.quantity >= Math.min(item.product.availableStock, 100)}
                className="h-8 w-8 items-center justify-center rounded-xl border border-line bg-canvas"
                accessibilityRole="button"
                accessibilityLabel={`Increase ${item.product.name} quantity`}
              ><Plus size={14} color="#183B32" /></Pressable>
              </View>
              <Pressable onPress={() => void updateQuantity(item.id, 0)} disabled={loading} className="mt-2 p-1.5" accessibilityRole="button" accessibilityLabel={`Remove ${item.product.name}`}>
                <Trash2 size={15} color="#B55249" />
              </Pressable>
            </View>
          </View>
        ))}

        {cart && cart.items.length > 0 ? (
          <View className="mt-4 rounded-[24px] bg-forest p-5">
            <Text className="font-inter-semibold mb-4 text-[15px] text-white">Order summary</Text>
            <View className="flex-row justify-between">
              <Text className="text-[13px] text-[#D3DED6]">Subtotal</Text>
              <Text className="font-inter-semibold text-[13px] text-white">{money(cart.subtotalPaise)}</Text>
            </View>
            <Text className="mt-2 text-[11px] leading-5 text-[#C7D5C9]">
              Delivery fee and any applicable tax are calculated at checkout.
            </Text>
            <Pressable
              onPress={() => router.push(routes.customerCheckout)}
              className="mt-5 h-12 items-center justify-center rounded-xl bg-[#E4E8D6]"
            >
              <Text className="font-inter-semibold text-[13px] text-forest">Continue to checkout</Text>
            </Pressable>
          </View>
        ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
