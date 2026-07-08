/** Balance, transactions, yield. */
import { create } from "zustand";
import { api } from "@/lib/api";

export type Payment = {
  id: number;
  sender: string;
  recipient: string;
  amount_usdc: number;
  recipient_currency: string;
  recipient_amount: number | null;
  reference: string;
  created_at: number;
};

export type AccountData = {
  handle: string;
  name: string;
  available: number;
  escrow: number;
  earning: number;
  apy: number;
  total: number;
  recent_transactions: Payment[];
};

type AccountState = {
  account: AccountData | null;
  loading: boolean;
  refresh: (address: string) => Promise<void>;
};

export const useAccount = create<AccountState>((set) => ({
  account: null,
  loading: false,
  refresh: async (address) => {
    set({ loading: true });
    try {
      const account = await api.get<AccountData>(`/account/${address}`);
      set({ account, loading: false });
    } catch {
      set({ loading: false });
    }
  },
}));
