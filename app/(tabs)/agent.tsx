import Feather from "@expo/vector-icons/Feather";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { AgentLogItem } from "@/components/AgentLogItem";
import { GradientView } from "@/components/GradientView";
import { Button, Card, SectionLabel, Screen } from "@/components/ui";
import { useAgent } from "@/store/agent";
import { useAuth } from "@/store/auth";

export default function AgentTab() {
  const { business } = useAuth();
  const { logs, insights, scanning, refresh, scan } = useAgent();

  useFocusEffect(
    useCallback(() => {
      if (business) refresh(business.address);
    }, [business]),
  );

  if (!business) return null;

  return (
    <Screen>
      <View className="flex-row items-center mb-6">
        <GradientView radius={12} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
          <Feather name="cpu" size={20} color="#fff" />
        </GradientView>
        <View className="ml-3">
          <Text className="text-ink font-displayBold text-base">Tradeasi Agent</Text>
          <View className="flex-row items-center mt-0.5">
            <View className="w-1.5 h-1.5 rounded-full bg-success mr-1.5" />
            <Text className="text-muted text-xs">Autonomous back-office · Active</Text>
          </View>
        </View>
      </View>

      {insights && (
        <View className="mb-2">
          <SectionLabel>Insights</SectionLabel>
          {[...insights.recommendations, ...insights.risks, insights.yield_suggestion]
            .filter(Boolean)
            .map((text, i) => (
              <Card key={i} className="mb-2.5 flex-row">
                <Feather name="zap" size={14} color="#8B5CF6" style={{ marginTop: 2, marginRight: 10 }} />
                <Text className="text-ink text-sm flex-1 leading-5">{text}</Text>
              </Card>
            ))}
        </View>
      )}

      <SectionLabel>Activity</SectionLabel>
      {logs.length === 0 && (
        <Text className="text-muted text-sm mb-4">
          No agent activity yet. Submit an invoice or deploy a contract and the agent
          takes it from there.
        </Text>
      )}
      {logs.map((log) => (
        <AgentLogItem key={log.id} log={log} />
      ))}

      <Button
        icon="refresh-cw"
        label="Trigger Manual Scan"
        variant="secondary"
        loading={scanning}
        onPress={() => scan(business.address)}
      />
    </Screen>
  );
}
