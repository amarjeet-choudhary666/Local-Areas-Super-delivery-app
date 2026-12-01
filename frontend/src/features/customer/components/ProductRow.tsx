import { useState } from "react";
import { ActivityIndicator, Image, Pressable, Text, View } from "react-native";
import { Leaf, Plus } from "lucide-react-native";

import type { Product } from "../../../api/catalog.api";
import { useCartStore } from "../../../store/cartStore";

export function ProductRow({ product }: { product: Product }) {
  const addItem = useCartStore((state) => state.addItem);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const add = async () => {
    setAdding(true);
    setError(null);
    try {
      await addItem(product.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to add this product");
    } finally {
      setAdding(false);
    }
  };

  return (
    <View className="flex-row items-center p-3 md:p-4">
      <View className="h-[82px] w-[82px] items-center justify-center overflow-hidden rounded-2xl bg-sage md:h-[96px] md:w-[96px]">
        {product.imageUrl ? (
          <Image
            source={{ uri: product.imageUrl }}
            className="h-full w-full"
            resizeMode="cover"
            accessibilityLabel={product.name}
          />
        ) : (
          <Leaf size={27} color="#426B53" strokeWidth={1.7} />
        )}
      </View>
      <View className="ml-3 flex-1 pr-2">
        <Text className="font-inter-semibold text-[14px] text-ink" numberOfLines={2}>{product.name}</Text>
        <Text className="mt-1 text-[11px] text-muted">{product.unit}</Text>
        <View className="mt-2 flex-row items-center">
          <Text className="font-inter-bold text-[15px] text-ink">
            ₹{(product.pricePaise / 100).toFixed(2)}
          </Text>
          {product.originalPricePaise ? (
            <Text className="ml-2 text-[11px] text-muted line-through">
              ₹{(product.originalPricePaise / 100).toFixed(2)}
            </Text>
          ) : null}
        </View>
        {error ? <Text className="mt-1 text-[10px] text-danger">{error}</Text> : null}
      </View>
      <Pressable
        onPress={() => void add()}
        disabled={!product.inStock || adding}
        className={`h-10 w-10 items-center justify-center rounded-2xl ${
          product.inStock ? "bg-forest" : "border border-line bg-canvas"
        }`}
        accessibilityRole="button"
        accessibilityLabel={product.inStock ? `Add ${product.name} to cart` : `${product.name} is out of stock`}
      >
        {adding ? <ActivityIndicator size="small" color="#FFFFFF" /> : product.inStock ? (
          <Plus size={17} color="#FFFFFF" />
        ) : (
          <Text className="font-inter-semibold text-[9px] text-muted">OUT</Text>
        )}
      </Pressable>
    </View>
  );
}
