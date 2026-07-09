/** Shared primitives — midnight gradient neobank system. Calm, precise, nothing bounces. */
import Feather from "@expo/vector-icons/Feather";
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
import { GradientView } from "./GradientView";

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const inner = <View className="flex-1 px-5 pt-2 pb-10">{children}</View>;
  return (
    <SafeAreaView className="flex-1 bg-bg">
      {scroll ? (
        <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
          {inner}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

export function Title({ children }: { children: ReactNode }) {
  return <Text className="text-ink text-2xl font-displayBold mb-4 tracking-tight">{children}</Text>;
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <Text className="text-faint text-xs font-medium uppercase tracking-widest mt-6 mb-2">
      {children}
    </Text>
  );
}

export function Label({ children }: { children: ReactNode }) {
  return <Text className="text-muted text-sm mb-1.5 mt-4">{children}</Text>;
}

export function Input(props: React.ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor="#4B5065"
      {...props}
      className="bg-surface border border-border rounded-2xl px-4 py-3.5 text-ink font-mono"
    />
  );
}

/** Generic glass card surface — the base for every non-hero card in the app. */
export function Card({
  children,
  style,
  className = "",
}: {
  children: ReactNode;
  style?: object;
  className?: string;
}) {
  return (
    <View
      className={`bg-surface border border-border rounded-2xl p-4 ${className}`}
      style={[{ shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 3 }, style]}
    >
      {children}
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = "primary",
  icon,
  loading,
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "gradient";
  icon?: keyof typeof Feather.glyphMap;
  loading?: boolean;
  disabled?: boolean;
}) {
  const content = (
    <View className="flex-row items-center justify-center">
      {icon && !loading && (
        <Feather
          name={icon}
          size={16}
          color={variant === "secondary" ? "#F4F6FB" : "#FFFFFF"}
          style={{ marginRight: 8 }}
        />
      )}
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text
          className={`font-display text-[15px] ${
            variant === "secondary" ? "text-ink" : "text-white"
          }`}
        >
          {label}
        </Text>
      )}
    </View>
  );

  if (variant === "gradient") {
    return (
      <TouchableOpacity onPress={onPress} disabled={disabled || loading} activeOpacity={0.85} className={`mt-5 ${disabled ? "opacity-50" : ""}`}>
        <GradientView radius={16} style={{ paddingVertical: 15, alignItems: "center" }}>
          {content}
        </GradientView>
      </TouchableOpacity>
    );
  }

  const bg =
    variant === "primary"
      ? "bg-primary"
      : variant === "danger"
        ? "bg-danger"
        : "bg-surface border border-borderLight";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      className={`${bg} rounded-2xl py-3.5 items-center mt-5 ${disabled ? "opacity-50" : ""}`}
    >
      {content}
    </TouchableOpacity>
  );
}

/** Small colored icon chip — used for transaction directions, agent log actions,
 * and anywhere a status needs a friendlier glyph than raw emoji. */
export function IconCircle({
  name,
  tone = "muted",
  size = 36,
}: {
  name: keyof typeof Feather.glyphMap;
  tone?: "primary" | "success" | "warning" | "danger" | "muted";
  size?: number;
}) {
  const bg = {
    primary: "bg-primary/15",
    success: "bg-success/15",
    warning: "bg-warning/15",
    danger: "bg-danger/15",
    muted: "bg-borderLight/40",
  }[tone];
  const color = {
    primary: "#5B6EF5",
    success: "#22C55E",
    warning: "#EAB308",
    danger: "#F0555E",
    muted: "#7C8299",
  }[tone];
  return (
    <View className={`${bg} rounded-full items-center justify-center`} style={{ width: size, height: size }}>
      <Feather name={name} size={size * 0.48} color={color} />
    </View>
  );
}

/** Status pill — small rounded label with tinted background. */
export function Chip({
  label,
  tone = "muted",
}: {
  label: string;
  tone?: "primary" | "success" | "warning" | "danger" | "muted";
}) {
  const style = {
    primary: "bg-primary/15 text-primary",
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    danger: "bg-danger/15 text-danger",
    muted: "bg-borderLight/40 text-muted",
  }[tone];
  const [bg, text] = style.split(" ");
  return (
    <View className={`${bg} rounded-full px-2.5 py-1 self-start`}>
      <Text className={`${text} text-xs font-medium`}>{label}</Text>
    </View>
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
