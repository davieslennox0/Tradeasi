/** Supplier contracts + payment history. */
import { create } from "zustand";
import { api } from "@/lib/api";
import type { Payment } from "./account";

export type SupplierContract = {
  id: number;
  payer: string;
  payee: string;
  price_per_unit: number;
  max_units_per_cycle: number;
  cycle_seconds: number;
  units_this_cycle: number;
  description: string;
  status: string;
  executions: {
    id: number;
    units: number;
    net: number;
    executed_at: number;
  }[];
};

type PayState = {
  contracts: SupplierContract[];
  payments: Payment[];
  loading: boolean;
  refresh: (address: string) => Promise<void>;
  deployContract: (input: {
    payer: string;
    payee: string;
    price_per_unit: number;
    max_units_per_cycle: number;
    cycle_seconds: number;
    description: string;
  }) => Promise<number>;
};

export const usePay = create<PayState>((set) => ({
  contracts: [],
  payments: [],
  loading: false,

  refresh: async (address) => {
    set({ loading: true });
    try {
      const [contracts, payments] = await Promise.all([
        api.get<SupplierContract[]>(`/contracts/${address}`),
        api.get<Payment[]>(`/payments/${address}`),
      ]);
      set({ contracts, payments, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  deployContract: async (input) => {
    const res = await api.post<{ contract_id: number }>("/contracts/deploy", input);
    return res.contract_id;
  },
}));
