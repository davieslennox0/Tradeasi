import { Tabs } from "expo-router";
import { Text } from "react-native";

function Icon({ glyph, focused }: { glyph: string; focused: boolean }) {
  return <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.45 }}>{glyph}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#08090E" },
        headerTintColor: "#F1F5F9",
        headerShadowVisible: false,
        tabBarStyle: { backgroundColor: "#111318", borderTopColor: "#1E2130" },
        tabBarActiveTintColor: "#3B6FE8",
        tabBarInactiveTintColor: "#64748B",
      }}
    >
      <Tabs.Screen
        name="account"
        options={{ title: "Account", tabBarIcon: (p) => <Icon glyph="🏦" {...p} /> }}
      />
      <Tabs.Screen
        name="finance"
        options={{ title: "Finance", tabBarIcon: (p) => <Icon glyph="📈" {...p} /> }}
      />
      <Tabs.Screen
        name="pay"
        options={{ title: "Pay", tabBarIcon: (p) => <Icon glyph="💸" {...p} /> }}
      />
      <Tabs.Screen
        name="agent"
        options={{ title: "Agent", tabBarIcon: (p) => <Icon glyph="🤖" {...p} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: "Settings", tabBarIcon: (p) => <Icon glyph="⚙️" {...p} /> }}
      />
    </Tabs>
  );
}
