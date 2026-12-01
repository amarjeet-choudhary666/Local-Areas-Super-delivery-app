import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Search, ShoppingCart } from "lucide-react-native";

import { catalogApi, type Category, type Product } from "@/api/catalog.api";
import { routes } from "@/constants/routes";
import { ProductRow } from "@/features/customer/components/ProductRow";

export default function BrowseScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCategory, setSelectedCategory] = useState(params.category ?? "");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams({ page: String(page), limit: "20", sort: "popular" });
      if (search) query.set("search", search);
      if (selectedCategory) query.set("category", selectedCategory);
      const [categoryResponse, productResponse] = await Promise.all([
        catalogApi.categories(),
        catalogApi.products(query.toString()),
      ]);
      setCategories(categoryResponse.data);
      setProducts((current) => page === 1 ? productResponse.data : [...current, ...productResponse.data]);
      setTotalPages(productResponse.meta?.totalPages ?? 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load the catalog");
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedCategory]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);
  const selectCategory = (category: string) => {
    setPage(1);
    setSelectedCategory(category);
  };
  const submitSearch = () => {
    setPage(1);
    setSearch(searchInput.trim());
  };
  const refresh = () => {
    if (page === 1) void load();
    else setPage(1);
  };

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 104 }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        keyboardShouldPersistTaps="handled"
      >
        <View className="mx-auto w-full max-w-6xl flex-row items-center justify-between px-5 pb-5 pt-4 md:px-8">
          <View>
            <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.2px] text-leaf">Discover</Text>
            <Text className="font-inter-bold mt-1 text-[25px] tracking-[-0.7px] text-ink">Shop the market</Text>
          </View>
          <Pressable onPress={() => router.push(routes.customerCart)} className="h-11 w-11 items-center justify-center rounded-2xl border border-line bg-surface" accessibilityRole="button" accessibilityLabel="Open cart">
            <ShoppingCart size={19} color="#183B32" />
          </Pressable>
        </View>

        <View className="mx-auto h-12 w-full max-w-6xl flex-row items-center rounded-2xl border border-line bg-surface px-4 md:mx-auto md:w-[calc(100%-4rem)]">
          <Search size={17} color="#6E7973" />
          <TextInput
            value={searchInput}
            onChangeText={setSearchInput}
            onSubmitEditing={submitSearch}
            returnKeyType="search"
            placeholder="Search products, brands, or essentials"
            placeholderTextColor="#6E7973"
            accessibilityLabel="Search products"
            className="ml-2.5 flex-1 text-[13px] text-ink"
          />
          {search ? (
            <Pressable onPress={() => { setPage(1); setSearch(""); setSearchInput(""); }}>
              <Text className="font-inter-semibold text-xs text-leaf">Clear</Text>
            </Pressable>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 9, paddingHorizontal: 20, paddingTop: 18 }} className="mx-auto w-full max-w-6xl md:px-8">
          {[{ slug: "", name: "All" }, ...categories].map((category) => (
            <Pressable
              key={category.slug || "all"}
              onPress={() => selectCategory(category.slug)}
              className={`rounded-full border px-4 py-2 ${
                selectedCategory === category.slug ? "border-forest bg-forest" : "border-line bg-surface"
              }`}
            >
              <Text className={`font-inter-semibold text-xs ${selectedCategory === category.slug ? "text-white" : "text-muted"}`}>
                {category.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <View className="mx-auto mt-7 w-full max-w-6xl px-5 md:px-8">
          <Text className="font-inter-bold mb-4 text-[19px] tracking-[-0.4px] text-ink">
            {search ? `Results for "${search}"` : "Available products"}
          </Text>
          {loading && products.length === 0 ? <ActivityIndicator color="#183B32" /> : null}
          {error ? (
            <Pressable onPress={() => void load()} className="rounded-2xl border border-line bg-surface p-4">
              <Text accessibilityRole="alert" className="text-xs text-danger">{error}</Text>
              <Text className="font-inter-semibold mt-2 text-xs text-leaf">Retry</Text>
            </Pressable>
          ) : products.length === 0 && !loading ? (
            <View className="rounded-2xl border border-line bg-surface p-5">
              <Text className="text-sm text-muted">No products match this search.</Text>
            </View>
          ) : (
            <View className="gap-3">
              {products.map((product, index) => (
                <View key={product.id} className="overflow-hidden rounded-[20px] border border-line bg-surface">
                  <ProductRow product={product} />
                </View>
              ))}
            </View>
          )}
          {!error && page < totalPages ? (
            <Pressable onPress={() => setPage((current) => current + 1)} disabled={loading} className="mt-5 h-12 items-center justify-center rounded-2xl border border-line bg-surface">
              <Text className="font-inter-semibold text-xs text-leaf">{loading ? "Loading..." : "Load more products"}</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
