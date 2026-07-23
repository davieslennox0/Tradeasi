import { router } from "expo-router";
import { useState } from "react";
import { Alert, Text, View } from "react-native";
import { Button, Card, Input, Label, Screen, SummaryRow } from "@/components/ui";
import { useAuth } from "@/store/auth";
import { useFinance } from "@/store/finance";

export default function InvoiceNew() {
  const { business } = useAuth();
  const { credit, submitInvoice } = useFinance();
  const [buyer, setBuyer] = useState("");
  const [amount, setAmount] = useState("");
  const [collateral, setCollateral] = useState("");
  const [days, setDays] = useState("30");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!business) return null;

  const rate = credit?.advance_rate ?? 80;
  const value = parseFloat(amount) || 0;
  const fee = value * 0.02;
  const advance = value * (rate / 100) - fee;
  const holdback = value - advance - fee;

  const submit = async () => {
    setSubmitting(true);
    try {
      const id = await submitInvoice({
        seller: business.address,
        buyer: buyer.trim(),
        amount: value,
        collateral: parseFloat(collateral) || 0,
        deadline: Date.now() / 1000 + (parseInt(days, 10) || 30) * 86400,
        description,
      });
      router.replace({ pathname: "/app/invoice-detail", params: { id } });
    } catch (e) {
      Alert.alert("Submission failed", String(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen>
      <Label>Buyer (handle or address)</Label>
      <Input value={buyer} onChangeText={setBuyer} placeholder="@hassan-import" autoCapitalize="none" />

      <Label>Invoice Amount (USD)</Label>
      <Input value={amount} onChangeText={setAmount} placeholder="10000" keyboardType="decimal-pad" />

      <Label>Your Collateral (USDC) — locked until settlement</Label>
      <Input value={collateral} onChangeText={setCollateral} placeholder="1000" keyboardType="decimal-pad" />

      <Label>Delivery deadline (days from now)</Label>
      <Input value={days} onChangeText={setDays} placeholder="30" keyboardType="number-pad" />

      <Label>Invoice Description</Label>
      <Input
        value={description}
        onChangeText={setDescription}
        placeholder="500 textile units to Hassan Import Co"
      />

      {value > 0 && (
        <Card className="mt-5">
          <SummaryRow label="Your advance rate" value={`${rate}%`} />
          <SummaryRow label="You receive now" value={`$${advance.toLocaleString()}`} accent />
          <SummaryRow label="Held in escrow" value={`$${holdback.toLocaleString()}`} />
          <SummaryRow label="Tradeasi fee (2%)" value={`$${fee.toLocaleString()}`} />
        </Card>
      )}

      <Button
        variant="gradient"
        icon="check"
        label="Submit for Assessment"
        onPress={submit}
        loading={submitting}
        disabled={!buyer.trim() || value <= 0}
      />
      <Text className="text-muted text-xs text-center mt-3">
        The Tradeasi agent assesses your invoice in seconds and releases the advance
        immediately on approval.
      </Text>
    </Screen>
  );
}
