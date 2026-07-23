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
    access_code: string;
  }) => Promise<void>;
  signIn: (handle: string, access_code: string) => Promise<void>;
  signOut: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  business: null,
  loading: false,
  error: null,

  register: async (input) => {
    set({ loading: true, error: null });
    try {
      await registerBusiness(input);
      const business = await login(input.handle, input.access_code);
      set({ business, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
      throw e;
    }
  },

  signIn: async (handle, access_code) => {
    set({ loading: true, error: null });
    try {
      const business = await login(handle, access_code);
      set({ business, loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
      throw e;
    }
  },

  signOut: () => set({ business: null }),
}));
