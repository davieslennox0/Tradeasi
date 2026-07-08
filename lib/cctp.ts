/** CCTP v2 — cross-chain USDC movement into/out of Arc (domain 26). */
export const CCTP_TOKEN_MESSENGER = "0x8FE6B999Dc680CcFDD5Bf7EB0974218be2542DAA" as const;
export const CCTP_MESSAGE_TRANSMITTER = "0xE737e5cEBEEBa77EFE34D4aa090756590b1CE275" as const;
export const ARC_DOMAIN = 26;

export const SUPPORTED_SOURCE_CHAINS = [
  { name: "Ethereum Sepolia", domain: 0 },
  { name: "Avalanche Fuji", domain: 1 },
  { name: "Base Sepolia", domain: 6 },
  { name: "Arbitrum Sepolia", domain: 3 },
] as const;

/** Bridge flow (Settings tab → "Bring USDC from other chain"):
 * 1. depositForBurn on the source chain's TokenMessengerV2
 * 2. Fetch attestation from Circle Iris API
 * 3. receiveMessage on Arc's MessageTransmitterV2
 * The UI deep-links users to Circle's hosted bridge for the demo. */
export const BRIDGE_URL = "https://faucet.circle.com"; // testnet USDC entry point
