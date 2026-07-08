import { Text, TouchableOpacity } from "react-native";

const FLAGS: Record<string, string> = {
  USDC: "💵",
  USD: "🇺🇸",
  AED: "🇦🇪",
  GBP: "🇬🇧",
  EUR: "🇪🇺",
  NGN: "🇳🇬",
  INR: "🇮🇳",
  PHP: "🇵🇭",
  EGP: "🇪🇬",
};

/** Currency + flag pill. */
export function CurrencyFlag({
  currency,
  selected,
  onPress,
}: {
  currency: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`flex-row items-center px-3 py-1.5 rounded-full border mr-2 ${
        selected ? "bg-primary border-primary" : "bg-surface border-border"
      }`}
    >
      <Text className="mr-1">{FLAGS[currency] ?? "🌐"}</Text>
      <Text className={`text-sm font-mono ${selected ? "text-white" : "text-ink"}`}>
        {currency}
      </Text>
    </TouchableOpacity>
  );
}
