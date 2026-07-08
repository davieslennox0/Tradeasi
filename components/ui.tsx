/** Shared primitives — institutional, minimal, nothing bounces. */
import { ReactNode } from "react";
import {
  ActivityIndicator,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const inner = <View className="flex-1 px-5 pt-2 pb-8">{children}</View>;
  return (
    <SafeAreaView className="flex-1 bg-bg">
      {scroll ? <ScrollView className="flex-1">{inner}</ScrollView> : inner}
    </SafeAreaView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text className="text-ink text-2xl font-semibold mb-4">{children}</Text>;
}

export function Label({ children }: { children: ReactNode }) {
  return <Text className="text-muted text-sm mb-1.5 mt-4">{children}</Text>;
}

export function Input(props: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor="#64748B"
      {...props}
      className="bg-surface border border-border rounded-xl px-4 py-3 text-ink font-mono"
    />
  );
}

export function Button({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
  disabled?: boolean;
}) {
  const bg =
    variant === "primary"
      ? "bg-primary"
      : variant === "danger"
        ? "bg-danger"
        : "bg-surface border border-border";
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      className={`${bg} rounded-xl py-3.5 items-center mt-5 ${disabled ? "opacity-50" : ""}`}
    >
      {loading ? (
        <ActivityIndicator color="#F1F5F9" />
      ) : (
        <Text className={`font-semibold ${variant === "secondary" ? "text-ink" : "text-white"}`}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export function Divider() {
  return <View className="h-px bg-border my-4" />;
}

export function SummaryRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View className="flex-row justify-between py-1.5">
      <Text className="text-muted text-sm">{label}</Text>
      <Text className={`font-mono text-sm ${accent ? "text-success" : "text-ink"}`}>{value}</Text>
    </View>
  );
}
