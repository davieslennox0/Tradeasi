import { Text, View } from "react-native";
import type { Payment } from "@/store/account";
import { IconCircle } from "./ui";

export function TransactionRow({ payment, address }: { payment: Payment; address: string }) {
  const outgoing = payment.sender === address && payment.recipient !== address;
  const amount = payment.amount_usdc;
  const when = new Date(payment.created_at * 1000);
  const today = new Date().toDateString() === when.toDateString();
  const dateLabel = today
    ? "Today"
    : when.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <View className="flex-row items-center py-3 border-b border-border">
      <IconCircle name={outgoing ? "arrow-up-right" : "arrow-down-left"} tone={outgoing ? "muted" : "success"} size={32} />
      <View className="flex-1 ml-3">
        <Text className="text-ink text-sm font-medium" numberOfLines={1}>
          {payment.reference || (outgoing ? "Payment sent" : "Payment received")}
        </Text>
        <Text className="text-muted text-xs mt-0.5">
          {outgoing ? payment.recipient.slice(0, 12) : payment.sender.slice(0, 12)}… · {dateLabel}
        </Text>
      </View>
      <Text className={`font-monoMedium ${outgoing ? "text-ink" : "text-success"}`}>
        {outgoing ? "-" : "+"}${amount.toLocaleString()}
      </Text>
    </View>
  );
}
