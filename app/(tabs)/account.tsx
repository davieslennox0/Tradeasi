import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { BalanceCard } from "@/components/BalanceCard";
import { TransactionRow } from "@/components/TransactionRow";
import { Screen } from "@/components/ui";
import { YieldBadge } from "@/components/YieldBadge";
import { useAccount } from "@/store/account";
import { useAuth } from "@/store/auth";

export default function AccountTab() {
  const { business } = useAuth();
  const { account, refresh } = useAccount();

  useFocusEffect(
    useCallback(() => {
      if (business) refresh(business.address);
    }, [business]),
  );

  if (!business) return null;

  return (
    <Screen>
      <Text className="text-muted text-sm mb-3">{business.name}</Text>
      <BalanceCard
        total={account?.total ?? 0}
        available={account?.available ?? 0}
        escrow={account?.escrow ?? 0}
        earning={account?.earning ?? 0}
      />

      <View className="flex-row gap-3 mt-4">
        <Action label="↑ Send" onPress={() => router.push("/send")} />
        <Action label="↓ Receive" onPress={() => router.push("/receive")} />
        <Action label="⇄ FX" onPress={() => router.push("/fx-convert")} />
      </View>

      <Text className="text-ink font-semibold mt-6 mb-1">Recent Transactions</Text>
      {(account?.recent_transactions ?? []).length === 0 && (
        <Text className="text-muted text-sm mt-2">No transactions yet.</Text>
      )}
      {(account?.recent_transactions ?? []).map((p) => (
        <TransactionRow key={p.id} payment={p} address={business.address} />
      ))}

      <View className="mt-5">
        <YieldBadge earning={account?.earning ?? 0} apy={account?.apy ?? 3.5} />
      </View>
    </Screen>
  );
}

function Action({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-1 bg-surface border border-border rounded-xl py-3 items-center"
    >
      <Text className="text-ink font-semibold">{label}</Text>
    </TouchableOpacity>
  );
}
