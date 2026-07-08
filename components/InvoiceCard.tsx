import { Text, TouchableOpacity, View } from "react-native";
import type { Invoice } from "@/store/finance";

const STATUS_STYLE: Record<string, { label: string; color: string }> = {
  submitted: { label: "⏳ Assessing", color: "text-warning" },
  advanced: { label: "⏳ Advancing", color: "text-warning" },
  delivered: { label: "📦 Delivered", color: "text-primary" },
  settled: { label: "✅ Settled", color: "text-success" },
  disputed: { label: "⚠️ Disputed", color: "text-danger" },
  resolved: { label: "Resolved", color: "text-muted" },
  rejected: { label: "✗ Rejected", color: "text-danger" },
  defaulted: { label: "✗ Defaulted", color: "text-danger" },
};

export function InvoiceCard({ invoice, onPress }: { invoice: Invoice; onPress?: () => void }) {
  const status = STATUS_STYLE[invoice.status] ?? { label: invoice.status, color: "text-muted" };
  const due = new Date(invoice.deadline * 1000).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  return (
    <TouchableOpacity
      onPress={onPress}
      className="bg-surface border border-border rounded-xl p-4 mb-3"
    >
      <View className="flex-row justify-between items-center">
        <Text className="text-ink font-mono font-semibold">
          INV-{String(invoice.id).padStart(3, "0")}
        </Text>
        <Text className={`text-sm ${status.color}`}>{status.label}</Text>
      </View>
      <View className="flex-row justify-between items-end mt-2">
        <View>
          <Text className="text-muted text-xs">Buyer {invoice.buyer.slice(0, 10)}…</Text>
          <Text className="text-muted text-xs">Due {due}</Text>
        </View>
        <View className="items-end">
          <Text className="text-ink font-mono text-lg">${invoice.amount.toLocaleString()}</Text>
          {invoice.advance > 0 && (
            <Text className="text-success text-xs font-mono">
              ${invoice.advance.toLocaleString()} advanced
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}
