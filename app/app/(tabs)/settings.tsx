import { router } from "expo-router";
import { useState } from "react";
import { Linking, Switch, Text, View } from "react-native";
import { api } from "@/lib/api";
import { BRIDGE_URL } from "@/lib/cctp";
import { setAutoSweep } from "@/lib/usyc";
import { Button, Card, SectionLabel, Screen, SummaryRow } from "@/components/ui";
import { useAuth } from "@/store/auth";

export default function SettingsTab() {
  const { business, signOut } = useAuth();
  const [autoSweep, setSweep] = useState(Boolean(business?.auto_sweep));
  const [tier, setTier] = useState(business?.tier ?? "starter");

  if (!business) return null;

  const toggleSweep = async (value: boolean) => {
    setSweep(value);
    await setAutoSweep(business.address, value).catch(() => setSweep(!value));
  };

  const upgrade = async () => {
    const next = tier === "starter" ? "growth" : "enterprise";
    await api.put(`/settings/${business.address}/tier`, { tier: next });
    setTier(next);
  };

  return (
    <Screen>
      <SectionLabel>Business</SectionLabel>
      <Card>
        <SummaryRow label="Handle" value={`@${business.handle}`} />
        <SummaryRow label="Wallet" value={`${business.address.slice(0, 6)}…${business.address.slice(-4)}`} />
        <SummaryRow label="Country" value={business.country} />
        <SummaryRow label="Currency" value={business.home_currency} />
      </Card>

      <SectionLabel>Account Tier</SectionLabel>
      <Card>
        <SummaryRow label="Current plan" value={tier[0].toUpperCase() + tier.slice(1)} />
        {tier !== "enterprise" && (
          <Button
            icon="arrow-up-circle"
            label={tier === "starter" ? "Upgrade to Growth $49/mo" : "Upgrade to Enterprise $199/mo"}
            variant="secondary"
            onPress={upgrade}
          />
        )}
      </Card>

      <SectionLabel>Yield</SectionLabel>
      <Card>
        <View className="flex-row justify-between items-center">
          <Text className="text-muted text-sm">Auto-sweep to USYC</Text>
          <Switch value={autoSweep} onValueChange={toggleSweep} trackColor={{ true: "#5B6EF5", false: "#20232F" }} />
        </View>
        <Text className="text-success text-sm font-monoMedium mt-2">Earning 3.5% APY</Text>
      </Card>

      <SectionLabel>Bridge</SectionLabel>
      <Card>
        <Button
          icon="link"
          label="Bring USDC from other chain (CCTP)"
          variant="secondary"
          onPress={() => Linking.openURL(BRIDGE_URL)}
        />
      </Card>

      <Button
        icon="log-out"
        label="Sign Out"
        variant="danger"
        onPress={() => {
          signOut();
          router.replace("/app/(auth)");
        }}
      />
    </Screen>
  );
}
