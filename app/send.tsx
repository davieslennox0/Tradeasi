import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";
import { CurrencyFlag } from "@/components/CurrencyFlag";
import { Button, Divider, Input, Label, Screen, SummaryRow } from "@/components/ui";
import { sendPayment } from "@/lib/gateway";
import { CURRENCIES, getQuote } from "@/lib/stablefx";
import type { FxQuote } from "@/lib/stablefx";
import { useAuth } from "@/store/auth";

export default function Send() {
  const { business } = useAuth();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("USDC");
  const [reference, setReference] = useState("");
  const [quote, setQuote] = useState<FxQuote | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const value = parseFloat(amount);
    if (!value || currency === "USDC") {
      setQuote(null);
      return;
    }
    const t = setTimeout(() => {
      getQuote(value, currency).then(setQuote).catch(() => setQuote(null));
    }, 350);
    return () => clearTimeout(t);
  }, [amount, currency]);

  if (!business) return null;

  const submit = async () => {
    setSending(true);
    try {
      await sendPayment({
        sender: business.address,
        recipient: to.trim(),
        amount_usdc: parseFloat(amount),
        recipient_currency: currency,
        reference,
      });
      router.back();
    } catch (e) {
      Alert.alert("Payment failed", String(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <Screen>
      <Label>To (handle or address)</Label>
      <Input value={to} onChangeText={setTo} placeholder="@rahman-corp" autoCapitalize="none" />

      <Label>Amount (USDC)</Label>
      <Input value={amount} onChangeText={setAmount} placeholder="500" keyboardType="decimal-pad" />

      <Label>They receive in</Label>
      <View className="flex-row flex-wrap gap-y-2">
        {CURRENCIES.map((c) => (
          <CurrencyFlag key={c} currency={c} selected={currency === c} onPress={() => setCurrency(c)} />
        ))}
      </View>

      {quote && (
        <View className="bg-surface border border-border rounded-xl p-4 mt-4">
          <Text className="text-muted text-xs mb-2">FX Rate (live)</Text>
          <SummaryRow label={`1 USDC =`} value={`${quote.rate.toFixed(4)} ${quote.to_currency}`} />
          <SummaryRow label="You pay" value={`$${quote.amount_usdc.toLocaleString()} USDC`} />
          <SummaryRow
            label="They get"
            value={`${quote.recipient_amount.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${quote.to_currency}`}
            accent
          />
          <SummaryRow label="FX fee" value="0.6%" />
        </View>
      )}

      <Label>Reference</Label>
      <Input value={reference} onChangeText={setReference} placeholder="Invoice #, PO, note…" />

      <Button
        label="Send Now"
        onPress={submit}
        loading={sending}
        disabled={!to.trim() || !parseFloat(amount)}
      />
    </Screen>
  );
}
