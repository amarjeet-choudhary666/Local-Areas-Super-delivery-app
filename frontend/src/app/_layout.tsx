import { Stack } from "expo-router";
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  useFonts,
} from "@expo-google-fonts/inter";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { useAuthStore } from "../store/authStore";
import {
  StyleProp,
  Text,
  TextInput,
  TextStyle,
} from "react-native";
import "../../global.css";

SplashScreen.preventAutoHideAsync();

const textComponent = Text as typeof Text & {
  defaultProps?: { style?: StyleProp<TextStyle> };
};
const textInputComponent = TextInput as typeof TextInput & {
  defaultProps?: { style?: StyleProp<TextStyle> };
};

textComponent.defaultProps = textComponent.defaultProps || {};
textComponent.defaultProps.style = [
  textComponent.defaultProps.style,
  { fontFamily: "Inter_400Regular" },
];

textInputComponent.defaultProps = textInputComponent.defaultProps || {};
textInputComponent.defaultProps.style = [
  textInputComponent.defaultProps.style,
  { fontFamily: "Inter_400Regular" },
];

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: "#F7F6F2" },
      }}
    />
  );
}
