import { router } from "expo-router";
import { useState } from "react";
import { Alert, Text, View } from "react-native";
import { Button, Card, Input, Label, Screen, SummaryRow } from "@/components/ui";
import { useAuth } from "@/store/auth";
import { usePay } from "@/store/pay";

const CYCLES = [
  { label: "Weekly", seconds: 7 * 86400 },
  { label: "Monthly", seconds: 30 * 86400 },
];

export default function ContractNew() {
  const { business } = useAuth();
  const { deployContract } = usePay();
  const [payee, setPayee] = useState("");
  const [price, setPrice] = useState("");
  const [maxUnits, setMaxUnits] = useState("");
  const [cycle, setCycle] = useState(CYCLES[1]);
  const [description, setDescription] = useState("");
  const [deploying, setDeploying] = useState(false);

  if (!business) return null;

  const exposure = (parseFloat(price) || 0) * (parseInt(maxUnits, 10) || 0);

  const submit = async () => {
    setDeploying(true);
    try {
      await deployContract({
        payer: business.address,
        payee: payee.trim(),
        price_per_unit: parseFloat(price),
        max_units_per_cycle: parseInt(maxUnits, 10),
        cycle_seconds: cycle.seconds,
        description,
      });
      router.back();
    } catch (e) {
      Alert.alert("Deploy failed", String(e));
    } finally {
      setDeploying(false);
    }
  };

  return (
    <Screen>
      <Label>Supplier (handle or address)</Label>
      <Input value={payee} onChangeText={setPayee} placeholder="@alhassan-textiles" autoCapitalize="none" />

      <Label>Price per unit (USDC)</Label>
      <Input value={price} onChangeText={setPrice} placeholder="20" keyboardType="decimal-pad" />

      <Label>Max units per cycle</Label>
      <Input value={maxUnits} onChangeText={setMaxUnits} placeholder="500" keyboardType="number-pad" />

      <Label>Cycle length</Label>
      <View className="flex-row gap-3">
        {CYCLES.map((c) => (
          <View key={c.label} className="flex-1">
            <Button
              label={c.label}
              variant={cycle.label === c.label ? "primary" : "secondary"}
              onPress={() => setCycle(c)}
            />
          </View>
        ))}
      </View>

      <Label>Description</Label>
      <Input
        value={description}
        onChangeText={setDescription}
        placeholder='e.g. "500 textile units/mo"'
      />

      {exposure > 0 && (
        <Card className="mt-5">
          <SummaryRow label="Max exposure per cycle" value={`$${exposure.toLocaleString()}`} />
          <SummaryRow label="Execution fee" value="0.3%" />
        </Card>
      )}

      <Button
        variant="gradient"
        icon="check"
        label="Deploy Contract"
        onPress={submit}
        loading={deploying}
        disabled={!payee.trim() || exposure <= 0}
      />
      <Text className="text-muted text-xs text-center mt-3">
        Once deployed, the agent pays your supplier automatically on confirmed
        delivery — no invoice, no approval, no delay.
      </Text>
    </Screen>
  );
}
