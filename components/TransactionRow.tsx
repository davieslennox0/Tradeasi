import { Text, View } from "react-native";
import type { Payment } from "@/store/account";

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
      <Text className="text-lg mr-3">{outgoing ? "↑" : "↓"}</Text>
      <View className="flex-1">
        <Text className="text-ink text-sm" numberOfLines={1}>
          {payment.reference || (outgoing ? "Payment sent" : "Payment received")}
        </Text>
        <Text className="text-muted text-xs">
          {outgoing ? payment.recipient.slice(0, 12) : payment.sender.slice(0, 12)}… · {dateLabel}
        </Text>
      </View>
      <Text className={`font-mono ${outgoing ? "text-ink" : "text-success"}`}>
        {outgoing ? "-" : "+"}${amount.toLocaleString()}
      </Text>
    </View>
  );
}
