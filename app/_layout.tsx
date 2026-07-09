import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "../global.css";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#08090E" },
          headerTintColor: "#F4F6FB",
          headerShadowVisible: false,
          contentStyle: { backgroundColor: "#08090E" },
        }}
      >
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="send" options={{ title: "Send Payment" }} />
        <Stack.Screen name="receive" options={{ title: "Receive" }} />
        <Stack.Screen name="invoice-new" options={{ title: "New Invoice Advance" }} />
        <Stack.Screen name="invoice-detail" options={{ title: "Invoice" }} />
        <Stack.Screen name="contract-new" options={{ title: "New Supplier Contract" }} />
        <Stack.Screen name="contract-detail" options={{ title: "Contract" }} />
        <Stack.Screen name="dispute" options={{ title: "Dispute" }} />
        <Stack.Screen name="fx-convert" options={{ title: "Convert Currency" }} />
        <Stack.Screen name="credit-passport" options={{ title: "Credit Passport" }} />
      </Stack>
    </>
  );
}
