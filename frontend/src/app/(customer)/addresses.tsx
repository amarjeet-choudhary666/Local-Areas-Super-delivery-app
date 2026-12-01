import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { MapPin, Trash2 } from "lucide-react-native";

import { addressesApi, type Address } from "@/api/addresses.api";
import { routes } from "@/constants/routes";

type AddressForm = {
  label: string;
  fullAddress: string;
  landmark: string;
  city: string;
  state: string;
  postalCode: string;
};

const emptyForm: AddressForm = { label: "", fullAddress: "", landmark: "", city: "", state: "", postalCode: "" };

export default function AddressesScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ returnToCheckout?: string }>();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [form, setForm] = useState<AddressForm>(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await addressesApi.list();
      setAddresses(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load saved addresses");
    } finally {
      setLoading(false);
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [load]);
  const updateForm = (key: keyof AddressForm, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const save = async () => {
    if (saving) return;
    setSaving(true);
    setError(null);
    try {
      await addressesApi.create({
        label: form.label.trim(),
        fullAddress: form.fullAddress.trim(),
        ...(form.landmark.trim() ? { landmark: form.landmark.trim() } : {}),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
        isDefault: addresses.length === 0,
      });
      if (params.returnToCheckout === "true") {
        router.replace(routes.customerCheckout);
      } else {
        setForm(emptyForm);
        await load();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save this address");
    } finally {
      setSaving(false);
    }
  };

  const setDefault = async (id: string) => {
    try {
      await addressesApi.setDefault(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update the default address");
    }
  };

  const remove = async (id: string) => {
    try {
      await addressesApi.remove(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to remove this address");
    }
  };

  const formIsValid = form.label.trim().length > 0 && form.fullAddress.trim().length >= 5 &&
    form.city.trim().length >= 2 && form.state.trim().length >= 2 && /^\d{6}$/.test(form.postalCode.trim());

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top"]}>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, paddingTop: 16 }} keyboardShouldPersistTaps="handled">
        <View className="mx-auto w-full max-w-3xl">
        <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-leaf">Your places</Text>
        <Text className="font-inter-bold mb-5 mt-1 text-[27px] tracking-[-0.7px] text-ink">Delivery addresses</Text>
        {loading ? <ActivityIndicator color="#183B32" /> : null}
        {addresses.map((address) => (
          <View key={address.id} className="mb-3 rounded-[20px] border border-line bg-surface p-4">
            <View className="flex-row items-start">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-sage">
                <MapPin size={17} color="#183B32" />
              </View>
              <View className="ml-3 flex-1">
                <Text className="font-inter-semibold text-[13px] text-ink">
                  {address.label}
                </Text>
                {address.isDefault ? <Text className="font-inter-semibold mt-1 self-start text-[9px] uppercase tracking-[0.8px] text-leaf">Default address</Text> : null}
                <Text className="mt-1 text-[11px] leading-5 text-muted">
                  {address.fullAddress}{address.landmark ? `, ${address.landmark}` : ""}, {address.city}, {address.state} {address.postalCode}
                </Text>
              </View>
              <Pressable onPress={() => void remove(address.id)} accessibilityRole="button" accessibilityLabel={`Delete ${address.label}`}>
                <Trash2 size={16} color="#A33A32" />
              </Pressable>
            </View>
            {!address.isDefault ? (
              <Pressable onPress={() => void setDefault(address.id)} className="mt-3 self-start">
                <Text className="font-inter-semibold text-xs text-leaf">Set as default</Text>
              </Pressable>
            ) : null}
          </View>
        ))}
        <View className="mt-3 rounded-[20px] border border-line bg-surface p-5">
          <Text className="font-inter-semibold mb-4 text-[14px] text-ink">Add an address</Text>
          {([
            ["label", "Label (Home, Work)"],
            ["fullAddress", "Street address"],
            ["landmark", "Landmark (optional)"],
            ["city", "City"],
            ["state", "State"],
            ["postalCode", "6-digit postal code"],
          ] as const).map(([key, placeholder]) => (
            <TextInput
              key={key}
              value={form[key]}
              onChangeText={(value) => updateForm(key, value)}
              placeholder={placeholder}
              placeholderTextColor="#6E7973"
              keyboardType={key === "postalCode" ? "number-pad" : "default"}
              maxLength={key === "postalCode" ? 6 : key === "label" ? 40 : 500}
              className="mb-3 h-11 rounded-xl border border-line bg-canvas px-3 text-[13px] text-ink"
            />
          ))}
          {error ? (
            <Pressable onPress={() => void load()} className="mb-3">
              <Text accessibilityRole="alert" className="text-xs leading-5 text-danger">{error}</Text>
              <Text className="font-inter-semibold mt-1 text-xs text-leaf">Retry loading addresses</Text>
            </Pressable>
          ) : null}
          <Pressable
            onPress={() => void save()}
            disabled={!formIsValid || saving}
            className={`h-11 items-center justify-center rounded-xl ${formIsValid && !saving ? "bg-forest" : "bg-[#AAB6AD]"}`}
          >
            <Text className="font-inter-semibold text-sm text-white">{saving ? "Saving..." : "Save address"}</Text>
          </Pressable>
        </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
