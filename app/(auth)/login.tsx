import { router } from "expo-router";
import { useState } from "react";
import { Alert, Text } from "react-native";
import { Button, Input, Label, Screen, Title } from "@/components/ui";
import { useAuth } from "@/store/auth";

export default function Login() {
  const { signIn, loading } = useAuth();
  const [address, setAddress] = useState("");

  const submit = async () => {
    try {
      await signIn(address.trim());
      router.replace("/(tabs)/account");
    } catch (e) {
      Alert.alert("Sign-in failed", String(e));
    }
  };

  return (
    <Screen>
      <Title>Sign in</Title>
      <Text className="text-muted text-sm">
        Sign in with the wallet created for your business via Circle Programmable
        Wallets — no seed phrase needed.
      </Text>
      <Label>Wallet address</Label>
      <Input
        value={address}
        onChangeText={setAddress}
        placeholder="0x…"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Button variant="gradient" label="Sign In" onPress={submit} loading={loading} disabled={!address.trim()} />
    </Screen>
  );
}
