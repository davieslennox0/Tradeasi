import { router } from "expo-router";
import { useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { CurrencyFlag } from "@/components/CurrencyFlag";
import { Button, Input, Label, Screen, Title } from "@/components/ui";
import { useAuth } from "@/store/auth";

const TYPES = ["trading", "logistics", "manufacturing", "services"];
const CURRENCIES = ["AED", "USD", "GBP", "EUR", "INR"];

export default function Onboard() {
  const { register, loading } = useAuth();
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [businessType, setBusinessType] = useState("trading");
  const [currency, setCurrency] = useState("AED");

  const submit = async () => {
    try {
      await register({
        handle: handle.toLowerCase().replace(/^@/, ""),
        name,
        business_type: businessType,
        country: "UAE",
        home_currency: currency,
      });
      router.replace("/(tabs)/account");
    } catch (e) {
      Alert.alert("Registration failed", String(e));
    }
  };

  return (
    <Screen>
      <Title>Open your business account</Title>
      <Text className="text-muted text-sm">
        A Circle Programmable Wallet is created for you — no seed phrase, no crypto
        knowledge needed.
      </Text>

      <Label>Business name</Label>
      <Input value={name} onChangeText={setName} placeholder="Al-Rashid General Trading" />

      <Label>Handle</Label>
      <Input
        value={handle}
        onChangeText={setHandle}
        placeholder="@alrashid-trading"
        autoCapitalize="none"
      />

      <Label>Business type</Label>
      <View className="flex-row flex-wrap gap-2">
        {TYPES.map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setBusinessType(t)}
            activeOpacity={0.8}
            className={`px-4 py-2 rounded-full border capitalize ${
              businessType === t ? "bg-primary border-primary" : "bg-surface border-border"
            }`}
          >
            <Text className={`text-sm font-medium ${businessType === t ? "text-white" : "text-ink"}`}>
              {t}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <Label>Home currency</Label>
      <View className="flex-row flex-wrap">
        {CURRENCIES.map((c) => (
          <CurrencyFlag key={c} currency={c} selected={currency === c} onPress={() => setCurrency(c)} />
        ))}
      </View>

      <Button
        variant="gradient"
        label="Create Account"
        onPress={submit}
        loading={loading}
        disabled={!name.trim() || handle.trim().length < 3}
      />
    </Screen>
  );
}
