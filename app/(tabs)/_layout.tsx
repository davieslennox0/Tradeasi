import Feather from "@expo/vector-icons/Feather";
import { Tabs } from "expo-router";
import { View } from "react-native";
import { GradientView } from "@/components/GradientView";

function TabIcon({ name, focused }: { name: keyof typeof Feather.glyphMap; focused: boolean }) {
  if (focused) {
    return (
      <GradientView radius={14} style={{ width: 40, height: 30, alignItems: "center", justifyContent: "center" }}>
        <Feather name={name} size={17} color="#fff" />
      </GradientView>
    );
  }
  return (
    <View style={{ width: 40, height: 30, alignItems: "center", justifyContent: "center" }}>
      <Feather name={name} size={17} color="#7C8299" />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#08090E" },
        headerTintColor: "#F4F6FB",
        headerShadowVisible: false,
        tabBarShowLabel: true,
        tabBarStyle: {
          backgroundColor: "#0C0E15",
          borderTopColor: "#20232F",
          borderTopWidth: 1,
          height: 84,
          paddingTop: 10,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600", marginTop: 2 },
        tabBarActiveTintColor: "#5B6EF5",
        tabBarInactiveTintColor: "#7C8299",
      }}
    >
      <Tabs.Screen
        name="account"
        options={{ title: "Account", tabBarIcon: (p) => <TabIcon name="home" {...p} /> }}
      />
      <Tabs.Screen
        name="finance"
        options={{ title: "Finance", tabBarIcon: (p) => <TabIcon name="file-text" {...p} /> }}
      />
      <Tabs.Screen
        name="pay"
        options={{ title: "Pay", tabBarIcon: (p) => <TabIcon name="send" {...p} /> }}
      />
      <Tabs.Screen
        name="agent"
        options={{ title: "Agent", tabBarIcon: (p) => <TabIcon name="cpu" {...p} /> }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: "Settings", tabBarIcon: (p) => <TabIcon name="settings" {...p} /> }}
      />
    </Tabs>
  );
}
