import { Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";

/** Signature element: a precise arc gauge from 300 to 850.
 * The arc itself is the Tradeasi logo shape. */
export function CreditMeter({
  score,
  size = 140,
  mini = false,
}: {
  score: number;
  size?: number;
  mini?: boolean;
}) {
  const clamped = Math.max(300, Math.min(850, score));
  const fraction = (clamped - 300) / 550;

  // 240° arc, opening at the bottom
  const startAngle = 150;
  const sweep = 240;
  const r = size / 2 - 8;
  const cx = size / 2;
  const cy = size / 2;

  const polar = (angleDeg: number) => {
    const a = ((angleDeg - 90) * Math.PI) / 180;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) };
  };

  const arcPath = (from: number, to: number) => {
    const s = polar(from);
    const e = polar(to);
    const large = to - from > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  };

  const color = clamped >= 700 ? "#16A34A" : clamped >= 500 ? "#3B6FE8" : "#CA8A04";

  return (
    <View style={{ width: size, height: size }} className="items-center justify-center">
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Path d={arcPath(startAngle, startAngle + sweep)} stroke="#1E2130" strokeWidth={mini ? 4 : 8} fill="none" strokeLinecap="round" />
        {fraction > 0 && (
          <Path d={arcPath(startAngle, startAngle + sweep * fraction)} stroke={color} strokeWidth={mini ? 4 : 8} fill="none" strokeLinecap="round" />
        )}
      </Svg>
      <Text className={`text-ink font-mono font-semibold ${mini ? "text-sm" : "text-3xl"}`}>
        {clamped}
      </Text>
      {!mini && <Text className="text-muted text-xs">/850</Text>}
    </View>
  );
}
