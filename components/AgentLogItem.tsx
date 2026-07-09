import Feather from "@expo/vector-icons/Feather";
import { Text, View } from "react-native";
import type { AgentLog } from "@/lib/agent";
import { IconCircle } from "./ui";

const ACTION_STYLE: Record<string, { icon: keyof typeof Feather.glyphMap; tone: "primary" | "success" | "warning" | "danger" | "muted" }> = {
  advance_released: { icon: "arrow-up-right", tone: "primary" },
  invoice_settled: { icon: "check-circle", tone: "success" },
  invoice_rejected: { icon: "x-circle", tone: "danger" },
  invoice_defaulted: { icon: "alert-triangle", tone: "danger" },
  contract_executed: { icon: "repeat", tone: "primary" },
  dispute_resolved: { icon: "shield", tone: "warning" },
  yield_sweep: { icon: "trending-up", tone: "success" },
  fx_converted: { icon: "refresh-cw", tone: "primary" },
  business_registered: { icon: "briefcase", tone: "muted" },
  invoice_submitted: { icon: "file-text", tone: "muted" },
  delivery_confirmed: { icon: "package", tone: "primary" },
  dispute_raised: { icon: "alert-triangle", tone: "warning" },
  scan_cycle: { icon: "activity", tone: "muted" },
};

export function AgentLogItem({ log }: { log: AgentLog }) {
  const time = new Date(log.created_at * 1000).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  const style = ACTION_STYLE[log.action] ?? { icon: "circle" as const, tone: "muted" as const };
  return (
    <View className="flex-row items-start mb-3">
      <IconCircle name={style.icon} tone={style.tone} size={30} />
      <View className="flex-1 ml-3 pt-0.5">
        <Text className="text-ink text-sm leading-5">{log.detail}</Text>
        <Text className="text-faint font-mono text-xs mt-0.5">{time}</Text>
      </View>
    </View>
  );
}
