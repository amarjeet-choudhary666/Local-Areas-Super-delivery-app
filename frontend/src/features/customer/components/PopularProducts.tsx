import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";

import { catalogApi, type Product } from "../../../api/catalog.api";
import { routes } from "../../../constants/routes";
import { ProductRow } from "./ProductRow";

export function PopularProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await catalogApi.popular();
      setProducts(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load products");
    } finally {
      setLoading(false);
    }
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);

  return (
    <View className="mx-auto mt-9 w-full max-w-6xl px-5 md:px-8">
      <View className="mb-4 flex-row items-end justify-between">
        <View>
          <Text className="font-inter-bold text-[19px] tracking-[-0.4px] text-ink">
            A few good picks
          </Text>
          <Text className="mt-1 text-xs text-muted">
            Chosen from the current catalog
          </Text>
        </View>
        <Pressable onPress={() => router.push(routes.customerBrowse)}>
          <Text className="font-inter-semibold text-xs text-leaf">See all</Text>
        </Pressable>
      </View>

      {loading ? <ActivityIndicator color="#183B32" /> : error ? (
        <Pressable onPress={() => void load()} className="rounded-2xl border border-line bg-surface p-4">
          <Text className="text-xs text-danger">{error}</Text>
          <Text className="font-inter-semibold mt-2 text-xs text-leaf">Retry</Text>
        </Pressable>
      ) : products.length === 0 ? (
        <View className="rounded-2xl border border-line bg-surface p-5">
          <Text className="text-sm text-muted">No products available yet.</Text>
        </View>
      ) : <View className="gap-3">
        {products.map((product, index) => (
          <View key={product.id} className="overflow-hidden rounded-[20px] border border-line bg-surface">
            <ProductRow product={product} />
          </View>
        ))}
      </View>}
    </View>
  );
}
