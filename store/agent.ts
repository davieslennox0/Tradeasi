/** Agent logs + insights + manual trigger. */
import { create } from "zustand";
import { getInsights, getLogs, triggerScan } from "@/lib/agent";
import type { AgentInsights, AgentLog } from "@/lib/agent";

type AgentState = {
  logs: AgentLog[];
  insights: AgentInsights | null;
  scanning: boolean;
  refresh: (address: string) => Promise<void>;
  scan: (address: string) => Promise<void>;
};

export const useAgent = create<AgentState>((set, get) => ({
  logs: [],
  insights: null,
  scanning: false,

  refresh: async (address) => {
    try {
      const [logs, insights] = await Promise.all([
        getLogs(address),
        getInsights(address).catch(() => null),
      ]);
      set({ logs, insights });
    } catch {
      /* keep last state */
    }
  },

  scan: async (address) => {
    set({ scanning: true });
    try {
      await triggerScan();
      await get().refresh(address);
    } finally {
      set({ scanning: false });
    }
  },
}));
