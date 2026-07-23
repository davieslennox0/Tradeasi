import { router } from "expo-router";
import { useState } from "react";
import { Alert, Text } from "react-native";
import { Button, Input, Label, Screen, Title } from "@/components/ui";
import { useAuth } from "@/store/auth";

export default function Login() {
  const { signIn, loading } = useAuth();
  const [handle, setHandle] = useState("");
  const [code, setCode] = useState("");

  const submit = async () => {
    try {
      await signIn(handle.trim().toLowerCase().replace(/^@/, ""), code.trim());
      router.replace("/app/(tabs)/account");
    } catch (e) {
      Alert.alert("Sign-in failed", String(e));
    }
  };

  return (
    <Screen>
      <Title>Sign in</Title>
      <Text className="text-muted text-sm">
        Sign in with your username and the 6-digit security code you created when
        you registered.
      </Text>
      <Label>Username</Label>
      <Input
        value={handle}
        onChangeText={setHandle}
        placeholder="@alrashid-trading"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <Label>Security code</Label>
      <Input
        value={code}
        onChangeText={(v) => setCode(v.replace(/\D/g, "").slice(0, 6))}
        placeholder="••••••"
        keyboardType="number-pad"
        secureTextEntry
        maxLength={6}
      />
      <Button
        variant="gradient"
        label="Sign In"
        onPress={submit}
        loading={loading}
        disabled={!handle.trim() || code.trim().length !== 6}
      />
    </Screen>
  );
}
