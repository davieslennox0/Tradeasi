/** Circle Gateway — treasury routing + supplier payouts.
 * Gateway contracts on Arc testnet (docs.arc.io contract addresses). */
export const GATEWAY_WALLET = "0x0077777d7EBA4688BDeF3E311b846F25870A19B9" as const;
export const GATEWAY_MINTER = "0x0022222ABE238Cc2C7Bb1f21003F0a260052475B" as const;

import { api } from "./api";

/** Supplier payouts route through the backend, which uses Gateway when the
 * recipient holds balances on another Gateway-supported chain. */
export async function sendPayment(input: {
  sender: string;
  recipient: string;
  amount_usdc: number;
  recipient_currency: string;
  reference: string;
}) {
  return api.post("/payments/send", input);
}
