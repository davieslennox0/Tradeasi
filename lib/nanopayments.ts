/** Nanopayments — per-query FX oracle data feeds.
 * Each rate lookup is metered as a nanopayment against the platform wallet;
 * on testnet the backend proxies the oracle and absorbs the per-query cost. */
import { api } from "./api";

let queryCount = 0;

export async function queryFxOracle(currency: string): Promise<number> {
  queryCount += 1;
  const { rates } = await api.get<{ rates: Record<string, number> }>("/fx/rates");
  return rates[currency] ?? 1;
}

export const getOracleQueryCount = () => queryCount;
