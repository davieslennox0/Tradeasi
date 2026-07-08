import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Text, View } from "react-native";
import { AgentLogItem } from "@/components/AgentLogItem";
import { Button, Screen } from "@/components/ui";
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
      <View className="flex-row items-center mb-4">
        <View className="w-2 h-2 rounded-full bg-success mr-2" />
        <Text className="text-ink font-semibold">Tradeasi Agent</Text>
        <Text className="text-muted text-sm ml-2">· Active</Text>
      </View>

      {logs.length === 0 && (
        <Text className="text-muted text-sm mb-4">
          No agent activity yet. Submit an invoice or deploy a contract and the agent
          takes it from there.
        </Text>
      )}
      {logs.map((log) => (
        <AgentLogItem key={log.id} log={log} />
      ))}

      {insights && (
        <View className="mt-2">
          <Text className="text-ink font-semibold mb-3">Insights</Text>
          {[...insights.recommendations, ...insights.risks, insights.yield_suggestion]
            .filter(Boolean)
            .map((text, i) => (
              <View key={i} className="bg-surface border border-border rounded-xl p-3.5 mb-2">
                <Text className="text-ink text-sm italic">“{text}”</Text>
              </View>
            ))}
        </View>
      )}

      <Button
        label="Trigger Manual Scan"
        variant="secondary"
        loading={scanning}
        onPress={() => scan(business.address)}
      />
    </Screen>
  );
}
