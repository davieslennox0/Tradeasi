import { Text, View } from "react-native";

/** APY display badge. */
export function YieldBadge({ earning, apy }: { earning: number; apy: number }) {
  if (earning <= 0) return null;
  return (
    <View className="flex-row items-center bg-surface border border-border rounded-xl px-4 py-3">
      <Text className="text-success mr-2">✦</Text>
      <Text className="text-ink text-sm">
        Yield: <Text className="font-mono">${earning.toLocaleString("en-US", { maximumFractionDigits: 2 })}</Text>
        {" "}@ <Text className="font-mono text-success">{apy}% APY</Text>
      </Text>
    </View>
  );
}
