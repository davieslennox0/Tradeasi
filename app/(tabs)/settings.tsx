import { router } from "expo-router";
import { useState } from "react";
import { Linking, Switch, Text, View } from "react-native";
import { api } from "@/lib/api";
import { BRIDGE_URL } from "@/lib/cctp";
import { setAutoSweep } from "@/lib/usyc";
import { Button, Divider, Screen, SummaryRow } from "@/components/ui";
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
      <Text className="text-ink font-semibold mb-2">Business</Text>
      <SummaryRow label="Handle" value={`@${business.handle}`} />
      <SummaryRow label="Wallet" value={`${business.address.slice(0, 6)}…${business.address.slice(-4)}`} />
      <SummaryRow label="Country" value={business.country} />
      <SummaryRow label="Currency" value={business.home_currency} />
      <Divider />

      <Text className="text-ink font-semibold mb-2">Account Tier</Text>
      <SummaryRow label="Current plan" value={tier[0].toUpperCase() + tier.slice(1)} />
      {tier !== "enterprise" && (
        <Button
          label={tier === "starter" ? "Upgrade to Growth $49/mo" : "Upgrade to Enterprise $199/mo"}
          variant="secondary"
          onPress={upgrade}
        />
      )}
      <Divider />

      <Text className="text-ink font-semibold mb-2">Yield</Text>
      <View className="flex-row justify-between items-center py-1">
        <Text className="text-muted text-sm">Auto-sweep to USYC</Text>
        <Switch value={autoSweep} onValueChange={toggleSweep} trackColor={{ true: "#3B6FE8" }} />
      </View>
      <Text className="text-success text-sm font-mono">Earning 3.5% APY</Text>
      <Divider />

      <Text className="text-ink font-semibold mb-2">Bridge</Text>
      <Button
        label="Bring USDC from other chain (CCTP)"
        variant="secondary"
        onPress={() => Linking.openURL(BRIDGE_URL)}
      />
      <Divider />

      <Button
        label="Sign Out"
        variant="danger"
        onPress={() => {
          signOut();
          router.replace("/(auth)");
        }}
      />
    </Screen>
  );
}
