import { Text, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { Screen } from "@/components/ui";
import { useAuth } from "@/store/auth";

export default function Receive() {
  const { business } = useAuth();
  if (!business) return null;

  return (
    <Screen scroll={false}>
      <View className="flex-1 items-center justify-center">
        <View
          className="bg-white p-5 rounded-3xl"
          style={{ shadowColor: "#5B6EF5", shadowOpacity: 0.3, shadowRadius: 24, shadowOffset: { width: 0, height: 12 }, elevation: 6 }}
        >
          <QRCode value={business.address} size={220} />
        </View>
        <Text className="text-ink text-lg font-displayBold mt-6">@{business.handle}</Text>
        <Text className="text-muted font-mono text-xs mt-2">{business.address}</Text>
        <Text className="text-muted text-sm text-center mt-6 px-8">
          Share your handle or scan this QR to receive USDC on Arc — settled instantly,
          no SWIFT, no correspondent bank.
        </Text>
      </View>
    </Screen>
  );
}
