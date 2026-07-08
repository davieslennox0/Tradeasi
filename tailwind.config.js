/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        bg: "#08090E",
        surface: "#111318",
        border: "#1E2130",
        primary: "#3B6FE8",
        success: "#16A34A",
        warning: "#CA8A04",
        danger: "#DC2626",
        ink: "#F1F5F9",
        muted: "#64748B",
      },
      fontFamily: {
        display: ["Inter_600SemiBold"],
        body: ["Inter_400Regular"],
        mono: ["JetBrainsMono_400Regular"],
      },
    },
  },
  plugins: [],
};
