import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { CreditMeter } from "@/components/CreditMeter";
import { Divider, Screen, SummaryRow } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";
import type { CreditProfile } from "@/store/finance";

type Passport = CreditProfile & {
  history: { id: number; event: string; score_after: number; volume: number; created_at: number }[];
};

export default function CreditPassport() {
  const { business } = useAuth();
  const [passport, setPassport] = useState<Passport | null>(null);

  useEffect(() => {
    if (business) {
      api.get<Passport>(`/credit/${business.address}/passport`).then(setPassport).catch(() => {});
    }
  }, [business]);

  if (!business || !passport) return <Screen scroll={false}><View /></Screen>;

  return (
    <Screen>
      <View className="items-center mb-4">
        <CreditMeter score={passport.score} size={180} />
        <Text className="text-muted text-sm mt-2">
          On-chain credit passport · builds with every settlement
        </Text>
      </View>

      <View className="bg-surface border border-border rounded-xl p-4">
        <SummaryRow label="Advance rate unlocked" value={`${passport.advance_rate}%`} accent />
        <SummaryRow label="Invoices settled" value={String(passport.settled)} />
        <SummaryRow label="Defaults" value={String(passport.defaulted)} />
        <SummaryRow label="Total volume" value={`$${passport.total_volume.toLocaleString()}`} />
        <SummaryRow label="Standing" value={passport.blacklisted ? "Blacklisted" : "Good"} />
      </View>

      <Divider />
      <Text className="text-ink font-semibold mb-3">History</Text>
      {passport.history.length === 0 && (
        <Text className="text-muted text-sm">
          No credit events yet — settle your first invoice to start building.
        </Text>
      )}
      {passport.history.map((e) => (
        <View key={e.id} className="flex-row justify-between py-2 border-b border-border">
          <Text className="text-muted text-sm capitalize">{e.event}</Text>
          <Text className={`font-mono text-sm ${e.event === "settlement" ? "text-success" : "text-danger"}`}>
            {e.event === "settlement" ? "+10" : "−50"} → {e.score_after}
          </Text>
        </View>
      ))}
    </Screen>
  );
}
