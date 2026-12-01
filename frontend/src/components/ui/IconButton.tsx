import { Pressable } from "react-native";

interface IconButtonProps {
  onPress: () => void;
  label: string;
  children: React.ReactNode;
}

export function IconButton({ onPress, label, children }: IconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      className="h-10 w-10 items-center justify-center rounded-lg border border-[#DDE1DC] bg-white"
    >
      {children}
    </Pressable>
  );
}
