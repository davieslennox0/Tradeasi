import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { Text, View } from "react-native";
import { GradientView } from "@/components/GradientView";
import { Button, Screen } from "@/components/ui";

export default function Splash() {
  return (
    <Screen scroll={false}>
      <View className="flex-1 justify-center items-center">
        <GradientView
          radius={22}
          style={{ width: 64, height: 64, alignItems: "center", justifyContent: "center", marginBottom: 20 }}
        >
          <Feather name="cpu" size={28} color="#fff" />
        </GradientView>
        <Text className="text-ink text-5xl font-displayBold mb-3 tracking-tight">Tradeasi</Text>
        <Text className="text-ink text-lg font-medium mb-1">Your business bank, rebuilt.</Text>
        <Text className="text-muted text-sm text-center px-8 mt-2 leading-5">
          Invoice advances, supplier payments, FX and yield — one account on Arc,
          run by an autonomous AI back-office.
        </Text>
        <View className="w-full mt-10">
          <Button variant="gradient" label="Get Started" onPress={() => router.push("/app/(auth)/onboard")} />
          <Button
            label="I already have an account"
            variant="secondary"
            onPress={() => router.push("/app/(auth)/login")}
          />
        </View>
      </View>
    </Screen>
  );
}
