import { Text, View } from "react-native";
import { LivePulse } from "./LivePulse";
import { IconCircle } from "./ui";

/** APY display badge. */
export function YieldBadge({ earning, apy }: { earning: number; apy: number }) {
  if (earning <= 0) return null;
  return (
    <View className="flex-row items-center bg-surface border border-border rounded-2xl px-4 py-3.5">
      <IconCircle name="trending-up" tone="success" size={32} />
      <Text className="text-ink text-sm ml-3 flex-1">
        Yield: <Text className="font-monoMedium">${earning.toLocaleString("en-US", { maximumFractionDigits: 2 })}</Text>
        {"  "}@ <Text className="font-monoMedium text-success">{apy}% APY</Text>
      </Text>
      <LivePulse label="" />
    </View>
  );
}
