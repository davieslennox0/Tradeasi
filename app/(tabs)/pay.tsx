import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { ContractCard } from "@/components/ContractCard";
import { TransactionRow } from "@/components/TransactionRow";
import { Button, Screen } from "@/components/ui";
import { useAuth } from "@/store/auth";
import { usePay } from "@/store/pay";

export default function PayTab() {
  const { business } = useAuth();
  const { contracts, payments, refresh } = usePay();

  useFocusEffect(
    useCallback(() => {
      if (business) refresh(business.address);
    }, [business]),
  );

  if (!business) return null;

  return (
    <Screen>
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Button label="Send Payment" onPress={() => router.push("/send")} />
        </View>
        <View className="flex-1">
          <Button label="New Contract" variant="secondary" onPress={() => router.push("/contract-new")} />
        </View>
      </View>

      <Text className="text-ink font-semibold mt-6 mb-3">Supplier Contracts</Text>
      {contracts.length === 0 && (
        <Text className="text-muted text-sm">
          No contracts yet. Deploy one to automate supplier payments — the agent pays on
          confirmed delivery, no invoices, no approvals.
        </Text>
      )}
      {contracts.map((c) => (
        <ContractCard
          key={c.id}
          contract={c}
          onPress={() => router.push({ pathname: "/contract-detail", params: { id: c.id } })}
        />
      ))}

      <Text className="text-ink font-semibold mt-6 mb-1">Recent Payments</Text>
      {payments.slice(0, 10).map((p) => (
        <TransactionRow key={p.id} payment={p} address={business.address} />
      ))}
    </Screen>
  );
}
