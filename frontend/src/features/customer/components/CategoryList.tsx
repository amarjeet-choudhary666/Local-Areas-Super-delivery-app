import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Pressable, ScrollView, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Leaf } from "lucide-react-native";
import { catalogApi, type Category } from "../../../api/catalog.api";
import { routes } from "../../../constants/routes";

export function CategoryList() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await catalogApi.categories();
      setCategories(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load categories");
    } finally {
      setLoading(false);
    }
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);
  return (
    <View className="mx-auto mt-8 w-full max-w-6xl">
      <View className="mb-4 flex-row items-end justify-between px-5 md:px-8">
        <View>
          <Text className="font-inter-bold text-[19px] tracking-[-0.4px] text-ink">
            Find your favorites
          </Text>
          <Text className="mt-1 text-xs text-muted">
            Browse the market by category
          </Text>
        </View>
        <Pressable onPress={() => router.push(routes.customerBrowse)}>
          <Text className="font-inter-semibold text-xs text-leaf">View all</Text>
        </Pressable>
      </View>

      {loading ? <ActivityIndicator className="ml-5" color="#183B32" /> : error ? (
        <Pressable onPress={() => void load()} className="mx-5 rounded-2xl border border-line bg-surface p-4 md:mx-8">
          <Text className="text-xs text-danger">{error}</Text>
          <Text className="font-inter-semibold mt-1 text-xs text-leaf">Retry</Text>
        </Pressable>
      ) : categories.length === 0 ? (
        <Text className="px-5 text-xs text-muted md:px-8">No categories available.</Text>
      ) : <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
        className="md:px-8"
      >
        {categories.map((category) => (
          <Pressable
            key={category.name}
            className="w-[132px] md:w-[148px]"
            accessibilityRole="button"
            onPress={() => router.push({ pathname: routes.customerBrowse, params: { category: category.slug } })}
          >
            <View className="h-[112px] items-center justify-center overflow-hidden rounded-[20px] bg-sage md:h-[124px]">
              {category.imageUrl ? (
                <Image source={{ uri: category.imageUrl }} className="h-full w-full" resizeMode="cover" />
              ) : (
                <View className="h-14 w-14 items-center justify-center rounded-[20px] bg-white/80">
                  <Leaf size={25} color="#426B53" strokeWidth={1.7} />
                </View>
              )}
            </View>
            <Text className="font-inter-semibold mt-2.5 text-[13px] text-ink">
              {category.name}
            </Text>
            <Text className="mt-1 text-[11px] text-muted">
              {category.itemCount} products
            </Text>
          </Pressable>
        ))}
      </ScrollView>}
    </View>
  );
}
