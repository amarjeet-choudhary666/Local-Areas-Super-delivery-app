import { useCallback, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ChevronDown, Leaf, MapPin, Search, ShoppingCart } from "lucide-react-native";

import { useCartStore } from "../../../store/cartStore";
import { addressesApi, type Address } from "../../../api/addresses.api";
import { routes } from "../../../constants/routes";

export function HomeHeader() {
  const router = useRouter();
  const itemCount = useCartStore((state) => state.cart?.itemCount ?? 0);
  const [address, setAddress] = useState<Address | null>(null);
  const [addressError, setAddressError] = useState<string | null>(null);
  const loadAddress = useCallback(async () => {
    setAddressError(null);
    try {
      const response = await addressesApi.list();
      setAddress(response.data.find((item) => item.isDefault) || response.data[0] || null);
    } catch (error) {
      setAddressError(error instanceof Error ? error.message : "Unable to load your delivery address");
    }
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void loadAddress(); }, [loadAddress]);

  return (
    <View className="mx-auto w-full max-w-6xl px-5 pb-5 pt-4 md:px-8">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <View className="mr-3 h-10 w-10 items-center justify-center rounded-2xl bg-forest">
            <Leaf size={19} color="#FFFFFF" strokeWidth={2.2} />
          </View>
          <View>
            <Text className="font-inter-bold text-sm tracking-[-0.3px] text-ink">
              Super Delivery
            </Text>
            <Text className="mt-0.5 text-[10px] uppercase tracking-[1.4px] text-muted">
              Your neighborhood market
            </Text>
          </View>
        </View>
        <Pressable
          onPress={() => router.push(routes.customerCart)}
          className="h-11 w-11 items-center justify-center rounded-2xl border border-line bg-surface"
          accessibilityRole="button"
          accessibilityLabel="Open cart"
        >
          <ShoppingCart size={19} color="#183B32" strokeWidth={2} />
          {itemCount > 0 && (
            <View className="absolute -right-1 -top-1 h-5 min-w-5 items-center justify-center rounded-full bg-sand px-1">
              <Text className="font-inter-bold text-[10px] text-white">
                {itemCount}
              </Text>
            </View>
          )}
        </Pressable>
      </View>

      <Pressable
        onPress={() => addressError ? void loadAddress() : router.push(routes.customerAddresses)}
        className="mt-5 flex-row items-center"
        accessibilityRole="button"
        accessibilityLabel={addressError ? "Retry loading delivery address" : "Choose delivery address"}
      >
        <View className="mr-3 h-9 w-9 items-center justify-center rounded-xl bg-sage">
          <MapPin size={17} color="#183B32" />
        </View>
        <View className="flex-1">
          <Text className="font-inter-semibold text-[10px] uppercase tracking-[1px] text-muted">
            {addressError ? "Address unavailable" : "Delivering to"}
          </Text>
          <View className="mt-0.5 flex-row items-center">
            <Text className="font-inter-semibold text-[13px] text-ink" numberOfLines={1}>
              {addressError ? "Tap to retry" : address?.fullAddress || "Add a delivery address"}
            </Text>
            <ChevronDown size={14} color="#6E7973" />
          </View>
        </View>
      </Pressable>
      {addressError ? (
        <Text className="ml-12 mt-1 text-[11px] text-danger">{addressError}</Text>
      ) : null}

      <Pressable
        onPress={() => router.push(routes.customerBrowse)}
        className="mt-5 h-12 flex-row items-center rounded-2xl border border-line bg-surface px-4"
        accessibilityRole="search"
      >
        <Search size={17} color="#6E7973" />
        <Text className="ml-2.5 text-[13px] text-muted">
          Search the market
        </Text>
        <View className="ml-auto rounded-lg bg-canvas px-2.5 py-1.5">
          <Text className="text-[10px] text-muted">Explore</Text>
        </View>
      </Pressable>
    </View>
  );
}
