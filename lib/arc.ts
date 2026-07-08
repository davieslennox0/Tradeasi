/** viem client for Arc — Circle's EVM L1 with USDC as native gas. */
import { createPublicClient, defineChain, http } from "viem";

export const arcTestnet = defineChain({
  id: 5042002,
  name: "Arc Testnet",
  nativeCurrency: { name: "USDC", symbol: "USDC", decimals: 18 },
  rpcUrls: { default: { http: ["https://rpc.testnet.arc.network"] } },
  blockExplorers: {
    default: { name: "Arcscan", url: "https://testnet.arcscan.app" },
  },
  testnet: true,
});

// USDC's optional ERC-20 interface over the native balance (6 decimals)
export const USDC_ADDRESS = "0x3600000000000000000000000000000000000000" as const;
export const USYC_TOKEN_ADDRESS = "0xe9185F0c5F296Ed1797AaE4238D26CCaBEadb86C" as const;
export const USYC_TELLER_ADDRESS = "0x9fdF14c5B14173D74C08Af27AebFf39240dC105A" as const;

export const publicClient = createPublicClient({
  chain: arcTestnet,
  transport: http(),
});

export const explorerTx = (hash: string) =>
  `https://testnet.arcscan.app/tx/${hash}`;
