import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { CreditMeter } from "@/components/CreditMeter";
import { InvoiceCard } from "@/components/InvoiceCard";
import { Button, Card, SectionLabel, Screen } from "@/components/ui";
import { useAuth } from "@/store/auth";
import { useFinance } from "@/store/finance";

export default function FinanceTab() {
  const { business } = useAuth();
  const { invoices, credit, refresh } = useFinance();

  useFocusEffect(
    useCallback(() => {
      if (business) refresh(business.address);
    }, [business]),
  );

  if (!business) return null;

  const active = invoices.filter((i) => !["settled", "resolved", "rejected"].includes(i.status));
  const past = invoices.filter((i) => ["settled", "resolved", "rejected"].includes(i.status));

  return (
    <Screen>
      <TouchableOpacity onPress={() => router.push("/app/credit-passport")} activeOpacity={0.8}>
        <Card className="items-center py-6">
          <Text className="text-muted text-sm self-start mb-2">Credit Score</Text>
          <CreditMeter score={credit?.score ?? 500} />
          <Text className="text-primary text-sm font-medium mt-2">
            {credit?.advance_rate ?? 80}% advance rate unlocked
          </Text>
        </Card>
      </TouchableOpacity>

      <Button variant="gradient" icon="plus" label="New Invoice Advance" onPress={() => router.push("/app/invoice-new")} />

      <SectionLabel>Active Invoices</SectionLabel>
      {active.length === 0 && <Text className="text-muted text-sm">No active invoices.</Text>}
      {active.map((inv) => (
        <InvoiceCard
          key={inv.id}
          invoice={inv}
          onPress={() => router.push({ pathname: "/app/invoice-detail", params: { id: inv.id } })}
        />
      ))}

      {past.length > 0 && (
        <View>
          <SectionLabel>History</SectionLabel>
          {past.map((inv) => (
            <InvoiceCard
              key={inv.id}
              invoice={inv}
              onPress={() => router.push({ pathname: "/app/invoice-detail", params: { id: inv.id } })}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
