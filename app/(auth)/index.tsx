import { router } from "expo-router";
import { Text, View } from "react-native";
import { Button, Screen } from "@/components/ui";

export default function Splash() {
  return (
    <Screen scroll={false}>
      <View className="flex-1 justify-center items-center">
        <Text className="text-primary text-5xl font-bold mb-3">Tradeasi</Text>
        <Text className="text-ink text-xl mb-1">Your business bank, rebuilt.</Text>
        <Text className="text-muted text-sm text-center px-8 mt-2">
          Invoice advances, supplier payments, FX and yield — one account on Arc,
          powered by Circle and a Claude back-office.
        </Text>
        <View className="w-full mt-10">
          <Button label="Get Started" onPress={() => router.push("/(auth)/onboard")} />
          <Button
            label="I already have an account"
            variant="secondary"
            onPress={() => router.push("/(auth)/login")}
          />
        </View>
      </View>
    </Screen>
  );
}
