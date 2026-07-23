import Feather from "@expo/vector-icons/Feather";
import { router } from "expo-router";
import { useEffect } from "react";
import { Platform, ScrollView, Text, TouchableOpacity, View, useWindowDimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BalanceCard } from "@/components/BalanceCard";
import { CurrencyFlag } from "@/components/CurrencyFlag";
import { GradientView } from "@/components/GradientView";
import { Button, Card, IconCircle } from "@/components/ui";
import { YieldBadge } from "@/components/YieldBadge";

const FX_CURRENCIES = ["AED", "GBP", "EUR", "INR", "NGN"];

const FEATURES: {
  icon: keyof typeof Feather.glyphMap;
  tone: "primary" | "success" | "warning";
  title: string;
  body: string;
}[] = [
  {
    icon: "file-text",
    tone: "primary",
    title: "Invoice advances",
    body: "Get paid the moment you invoice. 80–90% advanced instantly, the rest released on confirmed delivery.",
  },
  {
    icon: "repeat",
    tone: "success",
    title: "Supplier streams",
    body: "Programmable recurring payments that execute themselves the moment delivery is confirmed — no approvals, no delay.",
  },
  {
    icon: "refresh-cw",
    tone: "primary",
    title: "Multi-currency FX",
    body: "Hold USDC, pay and get paid in AED, GBP, EUR, INR and more — converted instantly via StableFX, no correspondent banking.",
  },
  {
    icon: "trending-up",
    tone: "success",
    title: "Idle balance yield",
    body: "Cash waiting to be deployed earns automatically — swept into USYC and passed back to you as yield.",
  },
  {
    icon: "shield",
    tone: "warning",
    title: "On-chain credit passport",
    body: "A portable score that builds with every settlement and unlocks better advance rates over time — no paperwork.",
  },
  {
    icon: "cpu",
    tone: "primary",
    title: "Autonomous back-office",
    body: "An AI agent assesses, executes, arbitrates and optimizes around the clock — the bank runs itself.",
  },
];

const STATS = [
  { value: "80–90%", label: "Advance rate" },
  { value: "2%", label: "Advance fee" },
  { value: "~3.5%", label: "APY on idle cash" },
  { value: "300–850", label: "Credit score range" },
];

export default function Landing() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  // Marketing page is web-only; native builds go straight into the product.
  useEffect(() => {
    if (Platform.OS !== "web") router.replace("/app");
  }, []);
  if (Platform.OS !== "web") return null;

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={["top"]}>
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <Nav />
        <View className="px-6 md:px-10" style={{ maxWidth: 1160, width: "100%", alignSelf: "center" }}>
          <Hero isWide={isWide} />
          <StatsBar />
          <FeatureGrid isWide={isWide} />
          <StableFXSection isWide={isWide} />
          <YieldSection isWide={isWide} />
          <AgentSection />
          <FinalCTA />
          <Footer />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Nav() {
  return (
    <View
      className="flex-row items-center justify-between px-6 md:px-10 py-4 border-b border-border"
      style={{ maxWidth: 1160, width: "100%", alignSelf: "center" }}
    >
      <View className="flex-row items-center">
        <GradientView
          radius={10}
          style={{ width: 30, height: 30, alignItems: "center", justifyContent: "center", marginRight: 10 }}
        >
          <Feather name="cpu" size={15} color="#fff" />
        </GradientView>
        <Text className="text-ink font-displayBold text-lg tracking-tight">Tradeasi</Text>
      </View>
      <View className="flex-row items-center">
        <TouchableOpacity onPress={() => router.push("/app/(auth)/login")} activeOpacity={0.7} className="mr-4 px-2 py-2">
          <Text className="text-muted text-sm font-medium">Sign in</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => router.push("/app")}
          activeOpacity={0.85}
        >
          <GradientView radius={12} style={{ paddingHorizontal: 16, paddingVertical: 9 }}>
            <Text className="text-white text-sm font-display">Open App</Text>
          </GradientView>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function Hero({ isWide }: { isWide: boolean }) {
  return (
    <View
      className="items-center py-10 md:py-16"
      style={{ flexDirection: isWide ? "row" : "column", alignItems: isWide ? "center" : "stretch" }}
    >
      <View style={{ flex: isWide ? 1 : undefined, paddingRight: isWide ? 40 : 0 }}>
        <View className="flex-row items-center self-start bg-surface border border-border rounded-full px-3 py-1.5 mb-5">
          <View className="w-1.5 h-1.5 rounded-full bg-success mr-2" />
          <Text className="text-muted text-xs font-medium tracking-wide">
            B2B TRADE FINANCE · LIVE ON ARC
          </Text>
        </View>
        <Text
          className="text-ink font-displayBold tracking-tight"
          style={{ fontSize: isWide ? 52 : 36, lineHeight: isWide ? 58 : 42 }}
        >
          Your business bank,{"\n"}rebuilt for cross-border trade.
        </Text>
        <Text className="text-muted text-base leading-6 mt-5" style={{ maxWidth: 480 }}>
          Tradeasi is the operating account for SMEs trading across borders — invoice
          advances, programmable supplier payments, multi-currency settlement via
          StableFX, and automatic USYC yield on idle balances. Run by an autonomous
          AI back-office, on Arc.
        </Text>
        <View className="flex-row flex-wrap items-center mt-8">
          <View style={{ minWidth: 200 }}>
            <Button variant="gradient" icon="arrow-right" label="Get Started" onPress={() => router.push("/app/(auth)/onboard")} />
          </View>
          <TouchableOpacity
            onPress={() => router.push("/app/(auth)/login")}
            activeOpacity={0.75}
            className="ml-4 mt-5 px-1 py-3.5"
          >
            <Text className="text-ink text-[15px] font-medium">I already have an account →</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View className="items-center mt-12" style={{ flex: isWide ? 1 : undefined, marginTop: isWide ? 0 : 48 }}>
        <HeroDevice />
      </View>
    </View>
  );
}

function HeroDevice() {
  return (
    <View
      style={{
        width: 330,
        borderRadius: 36,
        borderWidth: 8,
        borderColor: "#15171F",
        backgroundColor: "#0C0E15",
        padding: 16,
        shadowColor: "#5B6EF5",
        shadowOpacity: 0.3,
        shadowRadius: 50,
        shadowOffset: { width: 0, height: 24 },
        elevation: 12,
      }}
    >
      <Text className="text-muted text-xs mb-3">Al-Rashid General Trading</Text>
      <BalanceCard
        total={48250}
        available={31200}
        escrow={12800}
        earning={4250}
        address="0x71C7656EC7ab88b098defB751B7401B5f6d8976"
      />
      <View className="mt-4">
        <YieldBadge earning={4250} apy={3.5} />
      </View>
    </View>
  );
}

function StatsBar() {
  return (
    <View className="flex-row flex-wrap justify-between border-t border-b border-border py-8 my-6">
      {STATS.map((s) => (
        <View key={s.label} style={{ minWidth: 140 }} className="mb-4">
          <Text className="text-ink font-displayBold text-2xl">{s.value}</Text>
          <Text className="text-faint text-xs mt-1 uppercase tracking-wide">{s.label}</Text>
        </View>
      ))}
    </View>
  );
}

function FeatureGrid({ isWide }: { isWide: boolean }) {
  return (
    <View className="py-10">
      <SectionHeading eyebrow="Everything in one account" title="Built for how trade actually works" />
      <View className="flex-row flex-wrap mt-8" style={{ marginHorizontal: -8 }}>
        {FEATURES.map((f) => (
          <View key={f.title} style={{ width: isWide ? "33.33%" : "100%", padding: 8 }}>
            <Card style={{ flex: 1 }}>
              <IconCircle name={f.icon} tone={f.tone} size={40} />
              <Text className="text-ink font-display text-[15px] mt-3">{f.title}</Text>
              <Text className="text-muted text-[13px] leading-5 mt-1.5">{f.body}</Text>
            </Card>
          </View>
        ))}
      </View>
    </View>
  );
}

function StableFXSection({ isWide }: { isWide: boolean }) {
  return (
    <View
      className="py-12"
      style={{ flexDirection: isWide ? "row" : "column", alignItems: "center" }}
    >
      <View style={{ flex: isWide ? 1 : undefined, paddingRight: isWide ? 48 : 0 }}>
        <SectionHeading eyebrow="Powered by StableFX" title="One account, every currency" align="left" />
        <Text className="text-muted text-[15px] leading-6 mt-4" style={{ maxWidth: 460 }}>
          Your balance lives in USDC, but your suppliers and customers don't. StableFX
          converts on settlement — instantly, at live rates, with no correspondent
          banking chain and no 3-day SWIFT wait. Send a payment in AED, get paid in
          GBP, hold it all in one account.
        </Text>
      </View>
      <View className="mt-8" style={{ flex: isWide ? 1 : undefined, marginTop: isWide ? 0 : 32, width: "100%" }}>
        <Card>
          <Text className="text-faint text-xs uppercase tracking-widest mb-4">Live conversion</Text>
          <View className="flex-row items-center justify-between">
            <CurrencyFlag currency="USDC" selected />
            <Feather name="arrow-right" size={16} color="#4B5065" />
            <View className="flex-row flex-wrap flex-1 justify-end">
              {FX_CURRENCIES.map((c) => (
                <CurrencyFlag key={c} currency={c} />
              ))}
            </View>
          </View>
          <View className="h-px bg-border my-4" />
          <View className="flex-row justify-between">
            <Text className="text-muted text-sm">Settlement time</Text>
            <Text className="text-success font-mono text-sm">&lt; 1 second</Text>
          </View>
          <View className="flex-row justify-between mt-2">
            <Text className="text-muted text-sm">Correspondent banks</Text>
            <Text className="text-ink font-mono text-sm">0</Text>
          </View>
        </Card>
      </View>
    </View>
  );
}

function YieldSection({ isWide }: { isWide: boolean }) {
  return (
    <View
      className="py-12"
      style={{ flexDirection: isWide ? "row-reverse" : "column", alignItems: "center" }}
    >
      <View style={{ flex: isWide ? 1 : undefined, paddingLeft: isWide ? 48 : 0 }}>
        <SectionHeading eyebrow="Powered by USYC" title="Idle cash shouldn't sit idle" align="left" />
        <Text className="text-muted text-[15px] leading-6 mt-4" style={{ maxWidth: 460 }}>
          Balances waiting to pay a supplier or clear an invoice are automatically
          swept into USYC — Hashnote's tokenized short-term Treasury product — and
          swept back out the moment you need them. No lock-up, no minimum, no
          action required. Cash that used to earn nothing now earns while it waits.
        </Text>
      </View>
      <View className="mt-8" style={{ flex: isWide ? 1 : undefined, marginTop: isWide ? 0 : 32, width: "100%" }}>
        <GradientView radius={24} colors={["#0F7B4E", "#22C55E", "#22D3EE"]} style={{ padding: 24 }}>
          <Text className="text-white/75 text-xs uppercase tracking-widest">Passthrough APY</Text>
          <Text className="text-white font-displayBold" style={{ fontSize: 44, marginTop: 6 }}>
            3.5%
          </Text>
          <Text className="text-white/80 text-sm mt-2">on any balance swept to USYC</Text>
          <View className="flex-row mt-6 pt-4" style={{ borderTopWidth: 1, borderTopColor: "rgba(255,255,255,0.25)" }}>
            <View className="flex-1">
              <Text className="text-white/70 text-xs">Sweep trigger</Text>
              <Text className="text-white font-mono text-sm mt-0.5">&gt; $500 idle</Text>
            </View>
            <View className="flex-1">
              <Text className="text-white/70 text-xs">Redeemable</Text>
              <Text className="text-white font-mono text-sm mt-0.5">Anytime</Text>
            </View>
          </View>
        </GradientView>
      </View>
    </View>
  );
}

function AgentSection() {
  const steps: { icon: keyof typeof Feather.glyphMap; title: string; body: string }[] = [
    { icon: "search", title: "Assess", body: "Evaluates every invoice and contract against your credit passport in real time." },
    { icon: "zap", title: "Execute", body: "Releases advances, settles deliveries and runs supplier payments the moment conditions are met." },
    { icon: "flag", title: "Arbitrate", body: "Weighs evidence from both sides and rules on disputes — fast, and without a bank's queue." },
  ];
  return (
    <View className="py-12 border-t border-border">
      <SectionHeading eyebrow="An AI-run back-office" title="Your bank never sleeps" />
      <View className="flex-row flex-wrap mt-8" style={{ marginHorizontal: -8 }}>
        {steps.map((s, i) => (
          <View key={s.title} style={{ width: "100%", maxWidth: 360, padding: 8 }}>
            <View className="flex-row items-start">
              <IconCircle name={s.icon} tone="primary" size={40} />
              <View className="flex-1 ml-3">
                <Text className="text-ink font-display text-[15px]">
                  {i + 1}. {s.title}
                </Text>
                <Text className="text-muted text-[13px] leading-5 mt-1">{s.body}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function FinalCTA() {
  return (
    <View className="my-12">
      <GradientView radius={28} style={{ padding: 36, alignItems: "center" }}>
        <Text className="text-white font-displayBold text-2xl text-center" style={{ maxWidth: 420 }}>
          Ready to run your business on-chain?
        </Text>
        <Text className="text-white/75 text-sm text-center mt-2" style={{ maxWidth: 380 }}>
          Open a Circle Programmable Wallet in seconds — no seed phrase, no crypto experience needed.
        </Text>
        <TouchableOpacity onPress={() => router.push("/app/(auth)/onboard")} activeOpacity={0.85} className="mt-6 bg-white rounded-2xl px-6 py-3.5">
          <Text className="text-bg font-display text-[15px]">Open the app</Text>
        </TouchableOpacity>
      </GradientView>
    </View>
  );
}

function Footer() {
  return (
    <View className="border-t border-border py-8 mb-6">
      <View className="flex-row items-center justify-between flex-wrap">
        <Text className="text-faint text-xs">
          © {new Date().getFullYear()} Tradeasi · Built for the Ignyte × Arc Hackathon
        </Text>
        <View className="flex-row">
          <TouchableOpacity onPress={() => router.push("/app/(auth)/login")} className="ml-4">
            <Text className="text-faint text-xs">Sign in</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push("/app")} className="ml-4">
            <Text className="text-faint text-xs">Open app</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

function SectionHeading({
  eyebrow,
  title,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  align?: "left" | "center";
}) {
  return (
    <View style={{ alignItems: align === "center" ? "center" : "flex-start" }}>
      <Text className="text-primary text-xs font-medium uppercase tracking-widest">{eyebrow}</Text>
      <Text
        className="text-ink font-displayBold text-[28px] mt-2"
        style={{ textAlign: align, maxWidth: 480 }}
      >
        {title}
      </Text>
    </View>
  );
}
