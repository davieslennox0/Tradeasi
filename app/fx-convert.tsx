import { useEffect, useState } from "react";
import { Alert, Text, View } from "react-native";
import { CurrencyFlag } from "@/components/CurrencyFlag";
import { Button, Input, Label, Screen, SummaryRow } from "@/components/ui";
import { convert, CURRENCIES, getQuote, getRates } from "@/lib/stablefx";
import type { FxQuote, FxRates } from "@/lib/stablefx";
import { useAuth } from "@/store/auth";

export default function FxConvert() {
  const { business } = useAuth();
  const [rates, setRates] = useState<FxRates | null>(null);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("AED");
  const [quote, setQuote] = useState<FxQuote | null>(null);
  const [converting, setConverting] = useState(false);

  useEffect(() => {
    getRates().then(setRates).catch(() => {});
  }, []);

  useEffect(() => {
    const value = parseFloat(amount);
    if (!value) return setQuote(null);
    const t = setTimeout(() => {
      getQuote(value, currency).then(setQuote).catch(() => setQuote(null));
    }, 350);
    return () => clearTimeout(t);
  }, [amount, currency]);

  if (!business) return null;

  const submit = async () => {
    if (!quote) return;
    setConverting(true);
    try {
      await convert(business.address, quote.amount_usdc, currency);
      Alert.alert(
        "Converted",
        `$${quote.amount_usdc} USDC → ${quote.recipient_amount.toFixed(2)} ${currency}`,
      );
    } catch (e) {
      Alert.alert("Conversion failed", String(e));
    } finally {
      setConverting(false);
    }
  };

  return (
    <Screen>
      <Label>Amount (USDC)</Label>
      <Input value={amount} onChangeText={setAmount} placeholder="500" keyboardType="decimal-pad" />

      <Label>Convert to</Label>
      <View className="flex-row flex-wrap gap-y-2">
        {CURRENCIES.filter((c) => c !== "USDC").map((c) => (
          <CurrencyFlag key={c} currency={c} selected={currency === c} onPress={() => setCurrency(c)} />
        ))}
      </View>

      {quote && (
        <View className="bg-surface border border-border rounded-xl p-4 mt-5">
          <SummaryRow label="Rate" value={`1 USDC = ${quote.rate.toFixed(4)} ${currency}`} />
          <SummaryRow label="Fee (0.6%)" value={`$${quote.fee_usdc.toFixed(2)}`} />
          <SummaryRow
            label="You receive"
            value={`${quote.recipient_amount.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${currency}`}
            accent
          />
        </View>
      )}

      <Button label="Convert via StableFX" onPress={submit} loading={converting} disabled={!quote} />

      {rates && (
        <View className="mt-8">
          <Text className="text-ink font-semibold mb-2">Live Rates</Text>
          {Object.entries(rates.rates).map(([cur, rate]) => (
            <SummaryRow key={cur} label={`USD → ${cur}`} value={rate.toFixed(4)} />
          ))}
        </View>
      )}
    </Screen>
  );
}
