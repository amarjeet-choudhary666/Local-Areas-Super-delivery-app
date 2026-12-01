import { useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  type ScrollViewInstance,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ArrowRight, Leaf, MapPin, ShoppingBasket } from "lucide-react-native";

import { useAuthStore } from "../../../store/authStore";
import { routes } from "../../../constants/routes";
import { isValidRegistrationName, isValidRegistrationPassword } from "../registrationValidation";

type AuthMode = "login" | "register";

export function WelcomeScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const scrollViewRef = useRef<ScrollViewInstance>(null);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.isLoading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  useEffect(() => {
    if (Platform.OS === "web") return;
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => setKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => setKeyboardVisible(false));
    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (!keyboardVisible || Platform.OS === "web") return;
    requestAnimationFrame(() => scrollViewRef.current?.scrollToEnd({ animated: true }));
  }, [keyboardVisible]);

  const revealFormForKeyboard = () => {
    if (Platform.OS !== "web") setKeyboardVisible(true);
  };

  const submit = async () => {
    try {
      const user = mode === "login"
        ? await login(email.trim(), password)
        : await register({
            name: name.trim(),
            email: email.trim(),
            password,
            ...(phone.trim() ? { phone: phone.trim() } : {}),
          });
      if (user.role === "CUSTOMER") router.replace(routes.customerHome);
      else if (user.role === "RIDER") router.replace(routes.riderDashboard);
      else router.replace(routes.adminDashboard);
    } catch {
      // The store exposes the API error in the form.
    }
  };

  const isRegistrationValid = mode !== "register" ||
    (isValidRegistrationName(name) && isValidRegistrationPassword(password));

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 12 : 0}
      >
      <ScrollView
        ref={scrollViewRef}
        className="flex-1"
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 20,
          paddingTop: keyboardVisible ? 12 : 20,
          paddingBottom: keyboardVisible ? 12 : 20,
        }}
        keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={Platform.OS === "ios"}
      >
        <View className="mx-auto w-full max-w-6xl flex-1 md:flex-row md:items-center md:px-8">
          <View className={`justify-center md:flex-1 md:pr-16 ${keyboardVisible ? "" : "flex-1"}`}>
            <View className="flex-row items-center">
              <View className="h-10 w-10 items-center justify-center rounded-2xl bg-forest">
                <Leaf size={21} color="#FFFFFF" strokeWidth={2} />
              </View>
              <View className="ml-3">
                <Text className="font-inter-bold text-[15px] tracking-[-0.3px] text-ink">
                  Super Delivery
                </Text>
                <Text className="mt-0.5 text-[10px] uppercase tracking-[1.4px] text-muted">
                  Your neighborhood market
                </Text>
              </View>
            </View>

            {!keyboardVisible ? (
              <View className="mb-8 mt-10 md:mb-0 md:mt-14">
                <View className="self-start rounded-full border border-line bg-surface px-3 py-1.5">
                  <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.2px] text-leaf">
                    {mode === "login" ? "Good to have you back" : "Join your local market"}
                  </Text>
                </View>
                <Text className="font-inter-bold mt-5 max-w-[440px] text-[34px] leading-[40px] tracking-[-1px] text-ink md:text-[48px] md:leading-[54px]">
                  {mode === "login" ? "A better way to shop close to home." : "Make the everyday a little easier."}
                </Text>
                <Text className="mt-3 max-w-[420px] text-[14px] leading-[22px] text-muted">
                  {mode === "login"
                    ? "Sign in to browse the market, manage your basket, and keep an eye on every delivery."
                    : "Create an account to find everyday essentials from your neighborhood."}
                </Text>
              </View>
            ) : null}

            <View className="hidden overflow-hidden rounded-[26px] bg-forest p-6 md:mt-12 md:flex">
              <View className="flex-row items-start justify-between">
                <View className="max-w-[260px]">
                  <Text className="font-inter-semibold text-[10px] uppercase tracking-[1.3px] text-[#C7D5C9]">
                    The local way
                  </Text>
                  <Text className="font-inter-bold mt-3 text-[23px] leading-[29px] tracking-[-0.5px] text-white">
                    Your essentials, all in one place.
                  </Text>
                  <Text className="mt-2 text-[12px] leading-[19px] text-[#D3DED6]">
                    A clear catalog, a simple checkout, and order updates you can count on.
                  </Text>
                </View>
                <View className="ml-4 h-[106px] w-[106px] items-center justify-center rounded-[28px] bg-[#E4E8D6]">
                  <ShoppingBasket size={43} color="#183B32" strokeWidth={1.6} />
                  <View className="absolute -bottom-2 -right-2 h-10 w-10 items-center justify-center rounded-2xl bg-sand">
                    <MapPin size={18} color="#183B32" />
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View className={`md:w-[420px] md:rounded-[26px] md:border md:border-line md:bg-surface md:p-8 md:shadow-sm ${keyboardVisible ? "mt-0" : ""}`}>
            <View className={`mb-6 ${keyboardVisible ? "mb-3" : ""}`}>
              <Text className="font-inter-bold text-[23px] tracking-[-0.5px] text-ink">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </Text>
              <Text className="mt-1.5 text-[13px] leading-5 text-muted">
                {mode === "login" ? "Enter your details to continue." : "A few details and you're ready to shop."}
              </Text>
            </View>
          {mode === "register" ? (
            <>
              <TextInput
                value={name}
                onChangeText={setName}
                autoComplete="name"
                placeholder="Full name"
                accessibilityLabel="Full name"
                onFocus={revealFormForKeyboard}
                className="mb-3 h-12 rounded-xl border border-line bg-canvas px-4 text-[13px] text-ink"
              />
              <TextInput
                value={phone}
                onChangeText={setPhone}
                autoComplete="tel"
                keyboardType="phone-pad"
                placeholder="Phone number (optional)"
                accessibilityLabel="Phone number, optional"
                onFocus={revealFormForKeyboard}
                className="mb-3 h-12 rounded-xl border border-line bg-canvas px-4 text-[13px] text-ink"
              />
            </>
          ) : null}
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            placeholder="Email"
            accessibilityLabel="Email"
            onFocus={revealFormForKeyboard}
            className="mb-3 h-12 rounded-xl border border-line bg-canvas px-4 text-[13px] text-ink"
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            textContentType={mode === "login" ? "password" : "newPassword"}
            secureTextEntry
            placeholder="Password"
            accessibilityLabel="Password"
            onFocus={revealFormForKeyboard}
            className="mb-3 h-12 rounded-xl border border-line bg-canvas px-4 text-[13px] text-ink"
          />
          {mode === "register" ? (
            <Text className="mb-3 text-[11px] leading-5 text-muted">
              Use at least 10 characters with an uppercase letter, a lowercase letter, and a number.
            </Text>
          ) : null}
          {error ? <Text accessibilityRole="alert" className="mb-3 text-xs text-danger">{error}</Text> : null}
          <Pressable
            onPress={() => void submit()}
            disabled={isLoading || !email.trim() || !password || !isRegistrationValid}
            className={`h-12 items-center justify-center rounded-lg ${
              isLoading || !email.trim() || !password || !isRegistrationValid
                ? "bg-[#AAB6AD]"
                : "bg-forest"
            }`}
          >
            <Text className="font-inter-semibold text-[13px] text-white">
              {isLoading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
            </Text>
            {!isLoading ? <ArrowRight size={16} color="#FFFFFF" className="ml-2" /> : null}
          </Pressable>
          <View className="mt-5 flex-row justify-center">
            <Text className="text-[12px] text-muted">
              {mode === "login" ? "New here? " : "Already have an account? "}
            </Text>
            <Pressable
              onPress={() => {
                clearError();
                setMode(mode === "login" ? "register" : "login");
              }}
              accessibilityRole="button"
            >
              <Text className="font-inter-semibold text-[12px] text-forest">
                {mode === "login" ? "Create an account" : "Sign in"}
              </Text>
            </Pressable>
          </View>
          </View>
        </View>
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
