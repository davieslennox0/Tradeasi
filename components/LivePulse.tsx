import { useEffect, useRef } from "react";
import { Animated, Text, View } from "react-native";

/** Small pulsing dot signaling the screen is polling live data, not static. */
export function LivePulse({ label = "Live", color = "#22C55E" }: { label?: string; color?: string }) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(0.9)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(scale, { toValue: 2.2, duration: 1100, useNativeDriver: false }),
          Animated.timing(opacity, { toValue: 0, duration: 1100, useNativeDriver: false }),
        ]),
        Animated.timing(scale, { toValue: 1, duration: 0, useNativeDriver: false }),
        Animated.timing(opacity, { toValue: 0.9, duration: 0, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [scale, opacity]);

  return (
    <View className="flex-row items-center">
      <View style={{ width: 7, height: 7, marginRight: label ? 6 : 0 }}>
        <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} />
        <Animated.View
          style={{
            position: "absolute",
            width: 7,
            height: 7,
            borderRadius: 4,
            backgroundColor: color,
            opacity,
            transform: [{ scale }],
          }}
        />
      </View>
      {label ? <Text className="text-faint text-xs font-medium uppercase tracking-wide">{label}</Text> : null}
    </View>
  );
}
