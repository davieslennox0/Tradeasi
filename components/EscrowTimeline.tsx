import { Text, View } from "react-native";

const STAGES = ["Submitted", "Advanced", "Delivered", "Settled"] as const;
const STATUS_INDEX: Record<string, number> = {
  submitted: 0,
  advanced: 1,
  delivered: 2,
  settled: 3,
  disputed: 2,
  resolved: 3,
};

/** Visual escrow progress for an invoice. */
export function EscrowTimeline({ status }: { status: string }) {
  const current = STATUS_INDEX[status] ?? 0;
  const disputed = status === "disputed";

  return (
    <View className="flex-row items-center my-4">
      {STAGES.map((stage, i) => (
        <View key={stage} className="flex-1 items-center">
          <View className="flex-row items-center w-full">
            <View className={`flex-1 h-0.5 ${i === 0 ? "bg-transparent" : i <= current ? (disputed ? "bg-danger" : "bg-primary") : "bg-border"}`} />
            <View
              className={`w-[18px] h-[18px] rounded-full border-2 ${
                i <= current
                  ? disputed
                    ? "bg-danger border-danger"
                    : "bg-primary border-primary"
                  : "bg-surface border-border"
              }`}
            />
            <View className={`flex-1 h-0.5 ${i === STAGES.length - 1 ? "bg-transparent" : i < current ? (disputed ? "bg-danger" : "bg-primary") : "bg-border"}`} />
          </View>
          <Text className={`text-xs mt-1.5 font-medium ${i <= current ? "text-ink" : "text-muted"}`}>
            {disputed && i === 2 ? "Disputed" : stage}
          </Text>
        </View>
      ))}
    </View>
  );
}
