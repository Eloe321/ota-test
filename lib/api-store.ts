"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ApiCall = {
  id: string;
  method: string;
  url: string;
  requestHeaders: Record<string, string>;
  requestBody: unknown;
  status: number;
  response: unknown;
  error?: string;
  durationMs: number;
  timestamp: number;
};

type ApiStore = {
  apiKey: string;
  setApiKey: (key: string) => void;

  callHistory: ApiCall[];
  addCall: (call: ApiCall) => void;
  clearHistory: () => void;

  lastCallByGroup: Record<string, ApiCall | undefined>;
  setLastCallForGroup: (group: string, call: ApiCall) => void;

  consoleOpen: boolean;
  setConsoleOpen: (open: boolean) => void;
};

export const useApiStore = create<ApiStore>()(
  persist(
    (set) => ({
      apiKey: "",
      setApiKey: (key) => set({ apiKey: key }),

      callHistory: [],
      addCall: (call) =>
        set((s) => ({
          callHistory: [call, ...s.callHistory].slice(0, 200),
        })),
      clearHistory: () => set({ callHistory: [] }),

      lastCallByGroup: {},
      setLastCallForGroup: (group, call) =>
        set((s) => ({
          lastCallByGroup: { ...s.lastCallByGroup, [group]: call },
        })),

      consoleOpen: true,
      setConsoleOpen: (open) => set({ consoleOpen: open }),
    }),
    {
      name: "ota-test-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ apiKey: state.apiKey }),
    },
  ),
);
