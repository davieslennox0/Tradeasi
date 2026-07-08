/** Invoices + credit score. */
import { create } from "zustand";
import { api } from "@/lib/api";

export type Invoice = {
  id: number;
  seller: string;
  buyer: string;
  amount: number;
  collateral: number;
  advance: number;
  holdback: number;
  fee: number;
  advance_rate: number;
  deadline: number;
  description: string;
  status: string;
  created_at: number;
};

export type CreditProfile = {
  address: string;
  score: number;
  settled: number;
  defaulted: number;
  total_volume: number;
  blacklisted: boolean;
  advance_rate: number;
};

type FinanceState = {
  invoices: Invoice[];
  credit: CreditProfile | null;
  loading: boolean;
  refresh: (address: string) => Promise<void>;
  submitInvoice: (input: {
    seller: string;
    buyer: string;
    amount: number;
    collateral: number;
    deadline: number;
    description: string;
  }) => Promise<number>;
};

export const useFinance = create<FinanceState>((set) => ({
  invoices: [],
  credit: null,
  loading: false,

  refresh: async (address) => {
    set({ loading: true });
    try {
      const [invoices, credit] = await Promise.all([
        api.get<Invoice[]>(`/invoices/${address}`),
        api.get<CreditProfile>(`/credit/${address}`),
      ]);
      set({ invoices, credit, loading: false });
    } catch {
      set({ loading: false });
    }
  },

  submitInvoice: async (input) => {
    const res = await api.post<{ invoice_id: number }>("/invoices/create", input);
    // Kick the agent so the demo assessment happens immediately
    await api.post(`/invoices/${res.invoice_id}/assess`).catch(() => {});
    return res.invoice_id;
  },
}));
