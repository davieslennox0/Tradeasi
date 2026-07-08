import { Text, View } from "react-native";
import type { AgentLog } from "@/lib/agent";

const ACTION_ICON: Record<string, string> = {
  advance_released: "💸",
  invoice_settled: "✅",
  invoice_rejected: "✗",
  invoice_defaulted: "⚠️",
  contract_executed: "⚙️",
  dispute_resolved: "⚖️",
  yield_sweep: "✦",
  fx_converted: "⇄",
  business_registered: "🏢",
  invoice_submitted: "📄",
  delivery_confirmed: "📦",
  dispute_raised: "⚠️",
  scan_cycle: "🔁",
};

export function AgentLogItem({ log }: { log: AgentLog }) {
  const time = new Date(log.created_at * 1000).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return (
    <View className="flex-row mb-4">
      <Text className="text-muted font-mono text-xs w-12 pt-0.5">{time}</Text>
      <Text className="mr-2">{ACTION_ICON[log.action] ?? "•"}</Text>
      <View className="flex-1">
        <Text className="text-ink text-sm">{log.detail}</Text>
      </View>
    </View>
  );
}
