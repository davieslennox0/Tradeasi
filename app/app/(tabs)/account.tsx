import Feather from "@expo/vector-icons/Feather";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { BalanceCard } from "@/components/BalanceCard";
import { LivePulse } from "@/components/LivePulse";
import { TransactionRow } from "@/components/TransactionRow";
import { SectionLabel, Screen } from "@/components/ui";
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

  useEffect(() => {
    if (!business) return;
    const id = setInterval(() => refresh(business.address), 8000);
    return () => clearInterval(id);
  }, [business]);

  if (!business) return null;

  return (
    <Screen>
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-muted text-sm">{business.name}</Text>
        <LivePulse />
      </View>
      <BalanceCard
        total={account?.total ?? 0}
        available={account?.available ?? 0}
        escrow={account?.escrow ?? 0}
        earning={account?.earning ?? 0}
        address={business.address}
      />

      <View className="flex-row gap-3 mt-5">
        <Action icon="arrow-up-right" label="Send" onPress={() => router.push("/app/send")} />
        <Action icon="arrow-down-left" label="Receive" onPress={() => router.push("/app/receive")} />
        <Action icon="refresh-cw" label="FX" onPress={() => router.push("/app/fx-convert")} />
      </View>

      <SectionLabel>Recent Transactions</SectionLabel>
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

function Action({
  icon,
  label,
  onPress,
}: {
  icon: keyof typeof Feather.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      className="flex-1 bg-surface border border-border rounded-2xl py-3.5 items-center"
    >
      <Feather name={icon} size={18} color="#F4F6FB" />
      <Text className="text-ink text-xs font-medium mt-1.5">{label}</Text>
    </TouchableOpacity>
  );
}
