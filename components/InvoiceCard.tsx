import Feather from "@expo/vector-icons/Feather";
import { Text, TouchableOpacity, View } from "react-native";
import type { Invoice } from "@/store/finance";
import { Chip, IconCircle } from "./ui";

const STATUS_STYLE: Record<
  string,
  { label: string; tone: "primary" | "success" | "warning" | "danger" | "muted"; icon: keyof typeof Feather.glyphMap }
> = {
  submitted: { label: "Assessing", tone: "warning", icon: "clock" },
  advanced: { label: "Advancing", tone: "warning", icon: "clock" },
  delivered: { label: "Delivered", tone: "primary", icon: "package" },
  settled: { label: "Settled", tone: "success", icon: "check-circle" },
  disputed: { label: "Disputed", tone: "danger", icon: "alert-triangle" },
  resolved: { label: "Resolved", tone: "muted", icon: "check" },
  rejected: { label: "Rejected", tone: "danger", icon: "x-circle" },
  defaulted: { label: "Defaulted", tone: "danger", icon: "x-circle" },
};

export function InvoiceCard({ invoice, onPress }: { invoice: Invoice; onPress?: () => void }) {
  const status =
    STATUS_STYLE[invoice.status] ??
    ({ label: invoice.status, tone: "muted", icon: "file-text" } as const);
  const due = new Date(invoice.deadline * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      className="bg-surface border border-border rounded-2xl p-4 mb-3 flex-row items-center"
    >
      <IconCircle name={status.icon} tone={status.tone} />
      <View className="flex-1 ml-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-ink font-monoMedium" numberOfLines={1}>
            INV-{String(invoice.id).padStart(3, "0")}
          </Text>
          <Chip label={status.label} tone={status.tone} />
        </View>
        <View className="flex-row justify-between items-end mt-1.5">
          <View>
            <Text className="text-muted text-xs">Buyer {invoice.buyer.slice(0, 10)}…</Text>
            <Text className="text-muted text-xs">Due {due}</Text>
          </View>
          <View className="items-end">
            <Text className="text-ink font-monoMedium text-base">
              ${invoice.amount.toLocaleString()}
            </Text>
            {invoice.advance > 0 && (
              <Text className="text-success text-xs font-mono">
                ${invoice.advance.toLocaleString()} advanced
              </Text>
            )}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
