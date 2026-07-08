/** StableFX — FX-aware multi-currency settlement (testnet access requested
 * from Circle; backend falls back to yfinance rates until granted). */
import { api } from "./api";

export type FxRates = { base: string; rates: Record<string, number>; spread_bps: number };
export type FxQuote = {
  amount_usdc: number;
  to_currency: string;
  rate: number;
  fee_usdc: number;
  recipient_amount: number;
};

export const CURRENCIES = ["USDC", "AED", "GBP", "EUR", "NGN", "INR", "PHP", "EGP"];

export const getRates = () => api.get<FxRates>("/fx/rates");

export const getQuote = (amount_usdc: number, to_currency: string) =>
  api.post<FxQuote>("/fx/quote", { amount_usdc, to_currency });

export const convert = (address: string, amount_usdc: number, to_currency: string) =>
  api.post<FxQuote>("/fx/convert", { address, amount_usdc, to_currency });
