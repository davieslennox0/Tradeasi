import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";
import Feather from "@expo/vector-icons/Feather";
import { Button, Card, Input, Label, Screen, SummaryRow, Title } from "@/components/ui";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";

type Dispute = {
  id: number;
  invoice_id: number;
  seller_evidence: string | null;
  buyer_evidence: string | null;
  ruling: string | null;
  winner: string | null;
  confidence: number | null;
  status: string;
};

export default function DisputeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { business } = useAuth();
  const [dispute, setDispute] = useState<Dispute | null>(null);
  const [party, setParty] = useState<"seller" | "buyer">("seller");
  const [evidence, setEvidence] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () =>
    api.get<Dispute>(`/disputes/${id}/ruling`).then(setDispute).catch(() => {});

  useEffect(() => {
    load();
  }, [id]);

  if (!business) return null;

  const submit = async () => {
    setSubmitting(true);
    try {
      await api.post(`/disputes/${id}/evidence`, { party, evidence });
      setEvidence("");
      await load();
    } catch (e) {
      Alert.alert("Submission failed", String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <Title>Dispute #{id}</Title>

      {dispute?.status === "resolved" ? (
        <Card>
          <View className="flex-row items-center mb-2">
            <Feather name="shield" size={16} color="#EAB308" style={{ marginRight: 8 }} />
            <Text className="text-ink font-display">Agent Ruling</Text>
          </View>
          <SummaryRow label="Winner" value={dispute.winner ?? "—"} accent />
          <SummaryRow label="Confidence" value={`${dispute.confidence ?? "—"}%`} />
          <Text className="text-ink text-sm mt-3 italic">“{dispute.ruling}”</Text>
        </Card>
      ) : (
        <View>
          <Text className="text-muted text-sm">
            Both parties submit evidence; the Tradeasi agent arbitrates fairly and
            decisively the moment both sides are in.
          </Text>

          <Label>You are the</Label>
          <View className="flex-row gap-3">
            {(["seller", "buyer"] as const).map((p) => (
              <View key={p} className="flex-1">
                <Button
                  label={p}
                  variant={party === p ? "primary" : "secondary"}
                  onPress={() => setParty(p)}
                />
              </View>
            ))}
          </View>

          <Label>Your evidence</Label>
          <Input
            value={evidence}
            onChangeText={setEvidence}
            placeholder="Delivery receipts, correspondence, tracking numbers…"
            multiline
            numberOfLines={4}
          />

          <Button
            variant="gradient"
            icon="check"
            label="Submit Evidence"
            onPress={submit}
            loading={submitting}
            disabled={!evidence.trim()}
          />
        </View>
      )}
    </Screen>
  );
}
