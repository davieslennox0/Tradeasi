/** USYC — yield on idle account balances (Hashnote USYC via Circle teller).
 * Auto-sweep runs server-side; this module reads positions for the UI. */
import { api } from "./api";

export type YieldPosition = {
  address: string;
  principal: number;
  accrued: number;
  apy: number;
};

export const getYield = (address: string) =>
  api.get<YieldPosition>(`/account/${address}/yield`);

export const setAutoSweep = (address: string, enabled: boolean) =>
  api.put(`/settings/${address}`, { auto_sweep: enabled });
