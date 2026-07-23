/** Circle Programmable Wallets — business account onboarding.
 *
 * On web the W3S SDK handles the PIN/social-login ceremony; wallet creation
 * itself runs server-side through /auth/register (developer-controlled
 * wallets), so native apps work without the web SDK. */
import { api } from "./api";

export type Business = {
  address: string;
  handle: string;
  name: string;
  business_type: string;
  country: string;
  home_currency: string;
  tier: string;
  auto_sweep: number;
  circle_wallet_id?: string | null;
};

export async function registerBusiness(input: {
  handle: string;
  name: string;
  business_type: string;
  country: string;
  home_currency: string;
  access_code: string;
}): Promise<{ address: string; handle: string }> {
  return api.post("/auth/register", input);
}

export async function login(handle: string, access_code: string): Promise<Business> {
  return api.post("/auth/login", { handle, access_code });
}
