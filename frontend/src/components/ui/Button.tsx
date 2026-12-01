import { ActivityIndicator, Pressable, Text } from "react-native";

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
}: ButtonProps) {
  const primary = variant === "primary";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      className={`h-12 flex-row items-center justify-center rounded-lg px-4 ${
        primary ? "bg-[#173F35]" : "border border-[#DDE1DC] bg-white"
      } ${disabled || loading ? "opacity-50" : "opacity-100"}`}
    >
      {loading ? (
        <ActivityIndicator size="small" color={primary ? "#FFFFFF" : "#173F35"} />
      ) : (
        <Text
          className={`font-inter-semibold text-[14px] ${
            primary ? "text-white" : "text-[#202421]"
          }`}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}
