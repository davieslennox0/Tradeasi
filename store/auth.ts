/** Business profile + wallet session. */
import { create } from "zustand";
import type { Business } from "@/lib/circle";
import { login, registerBusiness } from "@/lib/circle";

type AuthState = {
  business: Business | null;
  loading: boolean;
  error: string | null;
  register: (input: {
    handle: string;
    name: string;
    business_type: string;
    country: string;
    home_currency: string;
  }) => Promise<void>;
  signIn: (address: string) => Promise<void>;
  signOut: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  business: null,
  loading: false,
  error: null,

  register: async (input) => {
    set({ loading: true, error: null });
    try {
      const { address } = await registerBusiness(input);
      const business = await login(address);
      set({ business, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
      throw e;
    }
  },

  signIn: async (address) => {
    set({ loading: true, error: null });
    try {
      const business = await login(address);
      set({ business, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
      throw e;
    }
  },

  signOut: () => set({ business: null }),
}));
