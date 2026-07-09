import { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

/** Cross-platform gradient background (react-native-svg, no expo-linear-gradient
 * dependency needed) with children rendered on top. Used for the signature
 * "card" surfaces — the account balance card, hero banners, active-tab pill. */
export function GradientView({
  colors = ["#5B6EF5", "#8B5CF6", "#22D3EE"],
  angle = 135,
  radius = 24,
  style,
  children,
}: {
  colors?: string[];
  angle?: number;
  radius?: number;
  style?: ViewStyle;
  children?: ReactNode;
}) {
  const rad = (angle * Math.PI) / 180;
  const x2 = 50 + 50 * Math.cos(rad);
  const y2 = 50 + 50 * Math.sin(rad);
  const x1 = 50 - 50 * Math.cos(rad);
  const y1 = 50 - 50 * Math.sin(rad);

  return (
    <View style={[{ borderRadius: radius, overflow: "hidden" }, style]}>
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
        <Defs>
          <LinearGradient
            id="g"
            x1={`${x1}%`}
            y1={`${y1}%`}
            x2={`${x2}%`}
            y2={`${y2}%`}
          >
            {colors.map((c, i) => (
              <Stop key={c + i} offset={i / (colors.length - 1)} stopColor={c} />
            ))}
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill="url(#g)" />
      </Svg>
      {children}
    </View>
  );
}
