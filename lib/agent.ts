/** Claude agent — logs, insights, and the manual demo trigger. */
import { api } from "./api";

export type AgentLog = {
  id: number;
  address: string | null;
  action: string;
  detail: string;
  created_at: number;
};

export type AgentInsights = {
  recommendations: string[];
  risks: string[];
  yield_suggestion: string;
};

export const getLogs = (address: string) =>
  api.get<AgentLog[]>(`/agent/logs/${address}`);

export const getInsights = (address: string) =>
  api.get<AgentInsights>(`/agent/insights/${address}`);

export const triggerScan = () => api.post<Record<string, number>>("/agent/scan");
