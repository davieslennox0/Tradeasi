import Feather from "@expo/vector-icons/Feather";
import { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { GradientView } from "./GradientView";

/** Account balance rendered as a literal card visual — the app's signature
 * element. Count-up animation on load (spec: nothing bounces, so ease-out only). */
export function BalanceCard({
  total,
  available,
  escrow,
  earning,
  address,
}: {
  total: number;
  available: number;
  escrow: number;
  earning: number;
  address?: string;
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

  const last4 = address ? address.slice(-4).toUpperCase() : "····";

  return (
    <View
      style={{
        shadowColor: "#5B6EF5",
        shadowOpacity: 0.35,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 10 },
        elevation: 8,
      }}
    >
      <GradientView radius={28} style={{ padding: 22 }}>
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center">
            <View className="w-7 h-5 rounded-[4px] bg-white/25 mr-2 items-center justify-center">
              <Feather name="cpu" size={12} color="#fff" />
            </View>
            <Text className="text-white font-displayBold text-sm tracking-widest">TRADEASI</Text>
          </View>
          <Text className="text-white/70 font-mono text-xs tracking-widest">•••• {last4}</Text>
        </View>

        <Text className="text-white/70 text-sm mt-6 mb-1">Total Balance</Text>
        <Text className="text-white text-[38px] font-displayBold" style={{ letterSpacing: -0.5 }}>
          ${fmt(display)} <Text className="text-white/60 text-lg font-display">USDC</Text>
        </Text>

        <View className="flex-row mt-6 pt-4" style={{ borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.18)" }}>
          <Stat label="Available" value={fmt(available)} />
          <Stat label="Escrow" value={fmt(escrow)} />
          <Stat label="Earning" value={fmt(earning)} highlight />
        </View>
      </GradientView>
    </View>
  );
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View className="flex-1">
      <Text className="text-white/60 text-xs">{label}</Text>
      <Text className={`font-mono text-[15px] mt-0.5 ${highlight ? "text-white" : "text-white/90"}`}>
        ${value}
      </Text>
    </View>
  );
}
