import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowUpRight, Leaf, ShoppingBasket, Sparkles } from "lucide-react-native";
import { routes } from "../../../constants/routes";

export function HomeBanner() {
  const router = useRouter();
  return (
    <Pressable
      onPress={() => router.push(routes.customerBrowse)}
      className="mx-auto mt-1 w-full max-w-6xl px-5 md:px-8"
      accessibilityRole="button"
      accessibilityLabel="Explore the catalog"
    >
      <View className="overflow-hidden rounded-[26px] bg-forest md:flex-row">
        <View className="min-h-[236px] flex-1 justify-center px-6 py-7 md:min-h-[280px] md:px-10">
          <View className="flex-row items-center self-start rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
            <Sparkles size={12} color="#D2A45F" />
            <Text className="font-inter-semibold ml-2 text-[10px] uppercase tracking-[1.2px] text-[#E9EEE6]">
              A little closer to home
            </Text>
          </View>
          <Text className="font-inter-bold mt-5 max-w-[420px] text-[29px] leading-[35px] tracking-[-0.8px] text-white md:text-[38px] md:leading-[44px]">
            Good things, delivered.
          </Text>
          <Text className="mt-2 max-w-[360px] text-[13px] leading-[20px] text-[#D3DED6]">
            Everyday essentials from your neighborhood, ready when you are.
          </Text>
          <View className="mt-5 flex-row items-center self-start rounded-xl bg-[#E4E8D6] px-4 py-3">
            <Text className="font-inter-semibold text-xs text-forest">
              Explore the market
            </Text>
            <ArrowUpRight size={15} color="#183B32" className="ml-2" />
          </View>
        </View>
        <View className="min-h-[160px] flex-1 items-center justify-center bg-[#E6E9D9] md:min-h-[280px]">
          <View className="relative h-[154px] w-[210px] items-center justify-center md:h-[210px] md:w-[270px]">
            <View className="absolute right-4 top-1 h-[130px] w-[130px] rounded-full bg-[#D2A45F] md:right-7 md:top-2 md:h-[178px] md:w-[178px]" />
            <View className="absolute bottom-1 left-4 h-[92px] w-[92px] rounded-[30px] bg-[#C5D3B7] md:bottom-4 md:left-7 md:h-[125px] md:w-[125px]" />
            <View className="absolute z-10 h-[108px] w-[108px] rotate-[-8deg] items-center justify-center rounded-[28px] border-[5px] border-white bg-[#F5F1E6] shadow-lg md:h-[146px] md:w-[146px]">
              <ShoppingBasket size={48} color="#426B53" strokeWidth={1.5} />
              <View className="absolute -right-2 -top-2 h-10 w-10 items-center justify-center rounded-2xl bg-forest">
                <Leaf size={19} color="#FFFFFF" />
              </View>
            </View>
            <View className="absolute bottom-0 right-1 rounded-full bg-white px-3 py-2 shadow-sm md:bottom-4 md:right-2">
              <Text className="font-inter-semibold text-[10px] text-ink">Picked nearby</Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
