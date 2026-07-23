import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";
import { Button, Card, Screen, SectionLabel, SummaryRow, Title } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";
import type { SupplierContract } from "@/store/pay";

export default function ContractDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { business } = useAuth();
  const [contract, setContract] = useState<SupplierContract | null>(null);
  const [units, setUnits] = useState(0);

  const load = async () => {
    if (!business) return;
    const all = await api.get<SupplierContract[]>(`/contracts/${business.address}`);
    setContract(all.find((c) => c.id === Number(id)) ?? null);
  };

  useEffect(() => {
    load();
  }, [id, business]);

  if (!business || !contract) return <Screen scroll={false}><View /></Screen>;

  const simulateDelivery = async () => {
    // Demo helper: report 10% of the cycle cap as delivered units
    const deliver = Math.max(1, Math.floor(contract.max_units_per_cycle / 10));
    try {
      await api.post(`/contracts/${contract.id}/execute`, { units: deliver });
      setUnits(deliver);
      load();
    } catch (e) {
      Alert.alert("Execution failed", String(e));
    }
  };

  const toggle = async () => {
    await api.put(`/contracts/${contract.id}/pause`);
    load();
  };

  const terminate = async () => {
    await api.delete(`/contracts/${contract.id}`);
    load();
  };

  return (
    <Screen>
      <Title>{contract.description || `Contract #${contract.id}`}</Title>

      <Card>
        <SummaryRow label="Supplier" value={`${contract.payee.slice(0, 12)}…`} />
        <SummaryRow label="Price per unit" value={`$${contract.price_per_unit}`} />
        <SummaryRow label="Max units/cycle" value={String(contract.max_units_per_cycle)} />
        <SummaryRow
          label="This cycle"
          value={`${contract.units_this_cycle}/${contract.max_units_per_cycle} units`}
        />
        <SummaryRow label="Status" value={contract.status} />
      </Card>

      <SectionLabel>Execution History</SectionLabel>
      {contract.executions.length === 0 && (
        <Text className="text-muted text-sm">No executions yet this cycle.</Text>
      )}
      {contract.executions.map((e) => (
        <View key={e.id} className="flex-row justify-between py-2 border-b border-border">
          <Text className="text-muted text-sm">
            {new Date(e.executed_at * 1000).toLocaleString()}
          </Text>
          <Text className="text-ink font-mono text-sm">
            {e.units} units → ${e.net.toLocaleString()}
          </Text>
        </View>
      ))}

      {contract.status !== "terminated" && (
        <View>
          <Button icon="package" label="Simulate Delivery Confirmation (demo)" onPress={simulateDelivery} />
          <Button
            icon={contract.status === "active" ? "pause" : "play"}
            label={contract.status === "active" ? "Pause Contract" : "Resume Contract"}
            variant="secondary"
            onPress={toggle}
          />
          <Button icon="trash-2" label="Terminate" variant="danger" onPress={terminate} />
        </View>
      )}
    </Screen>
  );
}
