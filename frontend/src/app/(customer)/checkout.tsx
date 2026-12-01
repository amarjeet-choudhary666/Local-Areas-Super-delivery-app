import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { addressesApi, type Address } from "@/api/addresses.api";
import { ordersApi, type CheckoutPreview } from "@/api/orders.api";
import { routes } from "@/constants/routes";
import { useCartStore } from "@/store/cartStore";

const money = (paise: number) => `₹${(paise / 100).toFixed(2)}`;
const makeIdempotencyKey = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export default function CheckoutScreen() {
  const router = useRouter();
  const fetchCart = useCartStore((state) => state.fetchCart);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [preview, setPreview] = useState<CheckoutPreview | null>(null);
  const [deliveryInstructions, setDeliveryInstructions] = useState("");
  const [loadingAddresses, setLoadingAddresses] = useState(true);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idempotencyKey = useRef(makeIdempotencyKey());

  useEffect(() => {
    void addressesApi.list()
      .then(({ data }) => {
        const defaultAddressId = data.find((address) => address.isDefault)?.id ?? data[0]?.id ?? "";
        setAddresses(data);
        setSelectedAddressId(defaultAddressId);
        setLoadingPreview(Boolean(defaultAddressId));
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Unable to load delivery addresses"))
      .finally(() => setLoadingAddresses(false));
  }, []);

  useEffect(() => {
    if (!selectedAddressId) return;
    let active = true;
    void ordersApi.preview({ addressId: selectedAddressId, paymentMethod: "COD" })
      .then(({ data }) => { if (active) setPreview(data); })
      .catch((err: unknown) => {
        if (active) {
          setPreview(null);
          setError(err instanceof Error ? err.message : "Unable to validate this checkout");
        }
      })
      .finally(() => { if (active) setLoadingPreview(false); });
    return () => { active = false; };
  }, [selectedAddressId]);

  const placeOrder = async () => {
    if (!selectedAddressId || !preview || placingOrder) return;
    setPlacingOrder(true);
    setError(null);
    try {
      const { data } = await ordersApi.create({
        addressId: selectedAddressId,
        paymentMethod: "COD",
        ...(deliveryInstructions.trim() ? { deliveryInstructions: deliveryInstructions.trim() } : {}),
      }, idempotencyKey.current);
      await fetchCart();
      router.replace({ pathname: routes.customerOrderDetail, params: { orderId: data.id } });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to place this order");
    } finally {
      setPlacingOrder(false);
    }
  };

  const selectAddress = (addressId: string) => {
    if (addressId === selectedAddressId) return;
    setPreview(null);
    setError(null);
    setLoadingPreview(true);
    setSelectedAddressId(addressId);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36, paddingTop: 20 }}>
        <View className="mx-auto w-full max-w-3xl">
        <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-leaf">Almost there</Text>
        <Text className="font-inter-bold mb-6 mt-1 text-[27px] tracking-[-0.7px] text-ink">Checkout</Text>
        <View className="mb-5">
          <Text className="font-inter-semibold mb-3 text-[14px] text-ink">Where should we deliver?</Text>
          {loadingAddresses ? <ActivityIndicator color="#183B32" /> : addresses.length === 0 ? (
            <View className="rounded-[20px] border border-line bg-surface p-4">
              <Text className="text-sm text-muted">Add a delivery address to continue.</Text>
              <Pressable
                onPress={() => router.push({ pathname: routes.customerAddresses, params: { returnToCheckout: "true" } })}
                className="mt-4 self-start rounded-xl bg-forest px-4 py-3"
              >
                <Text className="font-inter-semibold text-xs text-white">Add an address</Text>
              </Pressable>
            </View>
          ) : (
            <View className="overflow-hidden rounded-[20px] border border-line bg-surface">
              {addresses.map((address, index) => (
                <Pressable
                  key={address.id}
                  onPress={() => selectAddress(address.id)}
                  className={`p-4 ${index !== addresses.length - 1 ? "border-b border-line" : ""}`}
                >
                  <View className="flex-row items-center">
                    <View className={`mr-3 h-5 w-5 items-center justify-center rounded-full border ${selectedAddressId === address.id ? "border-forest" : "border-[#A8AEA8]"}`}>
                      {selectedAddressId === address.id ? <View className="h-2.5 w-2.5 rounded-full bg-forest" /> : null}
                    </View>
                    <Text className="font-inter-semibold text-[13px] text-ink">{address.label}{address.isDefault ? " · Default" : ""}</Text>
                  </View>
                  <Text className="ml-8 mt-1 text-[11px] leading-5 text-muted">
                    {address.fullAddress}, {address.city}, {address.state} {address.postalCode}
                  </Text>
                </Pressable>
              ))}
              <Pressable
                onPress={() => router.push({ pathname: routes.customerAddresses, params: { returnToCheckout: "true" } })}
                className="border-t border-line p-4"
              >
                <Text className="font-inter-semibold text-xs text-leaf">Manage addresses</Text>
              </Pressable>
            </View>
          )}
        </View>

        <View className="mb-5">
          <Text className="font-inter-semibold mb-3 text-[14px] text-ink">Delivery instructions</Text>
          <TextInput
            value={deliveryInstructions}
            onChangeText={setDeliveryInstructions}
            placeholder="Optional notes for your delivery"
            placeholderTextColor="#6E7973"
            multiline
            maxLength={500}
            className="min-h-20 rounded-[18px] border border-line bg-surface px-4 py-3 text-[13px] text-ink"
          />
        </View>

        <View className="mb-5 flex-row items-center rounded-[20px] border border-line bg-surface p-4">
          <View className="mr-3 h-11 w-11 items-center justify-center rounded-2xl bg-sage">
            <Text className="font-inter-bold text-sm text-forest">₹</Text>
          </View>
          <View className="flex-1">
            <Text className="font-inter-semibold text-[13px] text-ink">Cash on delivery</Text>
            <Text className="mt-1 text-[11px] text-muted">Pay when your order arrives.</Text>
          </View>
          <View className="rounded-full bg-sage px-2.5 py-1">
            <Text className="font-inter-semibold text-[9px] uppercase tracking-[0.8px] text-leaf">Selected</Text>
          </View>
        </View>

        {loadingPreview ? <ActivityIndicator className="mb-4" color="#183B32" /> : null}
        {preview ? (
          <View className="mb-5 rounded-[20px] border border-line bg-surface p-5">
            <Text className="font-inter-semibold mb-4 text-[14px] text-ink">Order summary</Text>
            {preview.items.map((item) => (
              <View key={item.productId} className="mb-2.5 flex-row justify-between">
                <Text className="flex-1 pr-3 text-[12px] text-muted">{item.name} × {item.quantity}</Text>
                <Text className="text-[12px] text-ink">{money(item.totalPaise)}</Text>
              </View>
            ))}
            <View className="my-2 border-t border-line" />
            <View className="mb-2.5 flex-row justify-between">
              <Text className="text-[12px] text-muted">Subtotal</Text>
              <Text className="text-[12px] text-ink">{money(preview.pricing.subtotalPaise)}</Text>
            </View>
            <View className="mb-2.5 flex-row justify-between">
              <Text className="text-[12px] text-muted">Delivery</Text>
              <Text className="text-[12px] text-ink">{money(preview.pricing.deliveryFeePaise)}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="font-inter-bold text-[15px] text-ink">Total</Text>
              <Text className="font-inter-bold text-[15px] text-ink">{money(preview.pricing.totalPaise)}</Text>
            </View>
            <Text className="mt-3 text-[11px] text-muted">
              Estimated delivery: {preview.deliveryEstimate.minimumMinutes}-{preview.deliveryEstimate.maximumMinutes} minutes
            </Text>
          </View>
        ) : null}
        {error ? <Text accessibilityRole="alert" className="mb-4 text-xs leading-5 text-danger">{error}</Text> : null}
        <Pressable
          onPress={() => void placeOrder()}
          disabled={!preview || loadingPreview || placingOrder}
          className={`h-12 items-center justify-center rounded-xl ${preview && !loadingPreview && !placingOrder ? "bg-forest" : "bg-[#AAB6AD]"}`}
        >
          <Text className="font-inter-semibold text-[13px] text-white">
            {placingOrder ? "Placing order..." : "Place order"}
          </Text>
        </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
