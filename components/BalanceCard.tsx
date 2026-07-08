import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";

/** Account balance with count-up animation on load (spec: nothing bounces). */
export function BalanceCard({
  total,
  available,
  escrow,
  earning,
}: {
  total: number;
  available: number;
  escrow: number;
  earning: number;
}) {
  const [display, setDisplay] = useState(0);
  const target = useRef(total);

  useEffect(() => {
    target.current = total;
    const start = Date.now();
    const duration = 800;
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / duration);
      setDisplay(target.current * (1 - Math.pow(1 - t, 3)));
      if (t >= 1) clearInterval(id);
    }, 16);
    return () => clearInterval(id);
  }, [total]);

  const fmt = (n: number) =>
    n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <View className="bg-surface border border-border rounded-2xl p-5">
      <Text className="text-muted text-sm mb-1">Total Balance</Text>
      <Text className="text-ink text-4xl font-mono font-semibold">
        ${fmt(display)} <Text className="text-muted text-lg">USDC</Text>
      </Text>
      <View className="flex-row mt-4 gap-6">
        <Stat label="Available" value={fmt(available)} />
        <Stat label="Escrow" value={fmt(escrow)} />
        <Stat label="Earning" value={fmt(earning)} accent />
      </View>
    </View>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View>
      <Text className="text-muted text-xs">{label}</Text>
      <Text className={`font-mono text-base ${accent ? "text-success" : "text-ink"}`}>
        ${value}
      </Text>
    </View>
  );
}
