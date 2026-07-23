import { ReactNode } from "react";
import { Platform, StyleSheet, View, useWindowDimensions } from "react-native";
import { GradientView } from "./GradientView";

const FRAME_WIDTH = 500;
const FRAME_MAX_HEIGHT = 1040;
const BREAKPOINT = 760;

/** On wide web viewports, renders children inside a floating phone-shaped
 * frame so the product reads as "the mobile app" even in a desktop browser.
 * On native and on narrow/mobile web viewports it's a no-op passthrough. */
export function AppFrame({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();

  if (Platform.OS !== "web" || width < BREAKPOINT) {
    return <View style={{ flex: 1, backgroundColor: "#08090E" }}>{children}</View>;
  }

  const frameHeight = Math.min(height - 32, FRAME_MAX_HEIGHT);

  return (
    <View style={styles.stage}>
      <Backdrop />
      <View
        style={[
          styles.frame,
          {
            width: FRAME_WIDTH,
            height: frameHeight,
          },
        ]}
      >
        <View style={{ flex: 1 }}>{children}</View>
        <View pointerEvents="none" style={styles.homeIndicator} />
      </View>
    </View>
  );
}

function Backdrop() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <View style={[styles.blob, { top: "6%", left: "6%", opacity: 0.16 }]}>
        <GradientView colors={["#5B6EF5", "#8B5CF6"]} radius={420} style={{ width: "100%", height: "100%" }} />
      </View>
      <View style={[styles.blob, { bottom: "4%", right: "8%", opacity: 0.12 }]}>
        <GradientView colors={["#22D3EE", "#5B6EF5"]} radius={360} style={{ width: "100%", height: "100%" }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#050609",
  },
  blob: {
    position: "absolute",
    width: 420,
    height: 420,
    borderRadius: 420,
  },
  frame: {
    borderRadius: 48,
    overflow: "hidden",
    borderWidth: 12,
    borderColor: "#15171F",
    backgroundColor: "#08090E",
    shadowColor: "#5B6EF5",
    shadowOpacity: 0.3,
    shadowRadius: 70,
    shadowOffset: { width: 0, height: 34 },
    elevation: 20,
  },
  homeIndicator: {
    position: "absolute",
    bottom: 8,
    alignSelf: "center",
    left: "50%",
    marginLeft: -75,
    width: 150,
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(244,246,251,0.35)",
  },
});
