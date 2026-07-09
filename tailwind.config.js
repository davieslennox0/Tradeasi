/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#08090E",
        surface: "#12141C",
        surface2: "#171A24",
        border: "#20232F",
        borderLight: "#2A2E3D",
        primary: "#5B6EF5",
        accentViolet: "#8B5CF6",
        accentCyan: "#22D3EE",
        success: "#22C55E",
        warning: "#EAB308",
        danger: "#F0555E",
        ink: "#F4F6FB",
        muted: "#7C8299",
        faint: "#4B5065",
      },
      fontFamily: {
        display: ["Inter_600SemiBold"],
        displayBold: ["Inter_700Bold"],
        body: ["Inter_400Regular"],
        medium: ["Inter_500Medium"],
        mono: ["JetBrainsMono_400Regular"],
        monoMedium: ["JetBrainsMono_500Medium"],
      },
    },
  },
  plugins: [],
};
