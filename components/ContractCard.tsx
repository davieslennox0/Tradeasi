import { Text, TouchableOpacity, View } from "react-native";
import type { SupplierContract } from "@/store/pay";

export function ContractCard({
  contract,
  onPress,
}: {
  contract: SupplierContract;
  onPress?: () => void;
}) {
  const statusColor =
    contract.status === "active"
      ? "text-success"
      : contract.status === "paused"
        ? "text-warning"
        : "text-muted";
  const usage = contract.max_units_per_cycle
    ? contract.units_this_cycle / contract.max_units_per_cycle
    : 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-surface border border-border rounded-xl p-4 mb-3"
    >
      <View className="flex-row justify-between">
        <Text className="text-ink font-semibold" numberOfLines={1}>
          {contract.description || `Contract #${contract.id}`}
        </Text>
        <Text className={`text-sm capitalize ${statusColor}`}>{contract.status}</Text>
      </View>
      <Text className="text-muted text-xs mt-1 font-mono">
        {contract.max_units_per_cycle} units/cycle @ ${contract.price_per_unit}
      </Text>
      <View className="h-1.5 bg-border rounded-full mt-3">
        <View
          className="h-1.5 bg-primary rounded-full"
          style={{ width: `${Math.min(100, usage * 100)}%` }}
        />
      </View>
      <Text className="text-muted text-xs mt-1 font-mono">
        This cycle: {contract.units_this_cycle}/{contract.max_units_per_cycle} units
      </Text>
    </TouchableOpacity>
  );
}
