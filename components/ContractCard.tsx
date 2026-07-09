import { Text, TouchableOpacity, View } from "react-native";
import type { SupplierContract } from "@/store/pay";
import { Chip } from "./ui";

export function ContractCard({
  contract,
  onPress,
}: {
  contract: SupplierContract;
  onPress?: () => void;
}) {
  const tone = contract.status === "active" ? "success" : contract.status === "paused" ? "warning" : "muted";
  const usage = contract.max_units_per_cycle
    ? contract.units_this_cycle / contract.max_units_per_cycle
    : 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      className="bg-surface border border-border rounded-2xl p-4 mb-3"
    >
      <View className="flex-row justify-between items-center">
        <Text className="text-ink font-display flex-1 mr-2" numberOfLines={1}>
          {contract.description || `Contract #${contract.id}`}
        </Text>
        <Chip label={contract.status} tone={tone} />
      </View>
      <Text className="text-muted text-xs mt-1.5 font-mono">
        {contract.max_units_per_cycle} units/cycle @ ${contract.price_per_unit}
      </Text>
      <View className="h-1.5 bg-border rounded-full mt-3 overflow-hidden">
        <View
          className="h-1.5 bg-primary rounded-full"
          style={{ width: `${Math.min(100, usage * 100)}%` }}
        />
      </View>
      <Text className="text-muted text-xs mt-1.5 font-mono">
        This cycle: {contract.units_this_cycle}/{contract.max_units_per_cycle} units
      </Text>
    </TouchableOpacity>
  );
}
