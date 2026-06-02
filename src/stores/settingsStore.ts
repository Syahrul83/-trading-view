import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SettingsStore {
  theme: "dark" | "light";
  refreshInterval: number;
  defaultCurrency: string;
  setTheme: (theme: "dark" | "light") => void;
  setRefreshInterval: (interval: number) => void;
  setDefaultCurrency: (currency: string) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      theme: "dark",
      refreshInterval: 30,
      defaultCurrency: "USD",
      setTheme: (theme) => set({ theme }),
      setRefreshInterval: (refreshInterval) => set({ refreshInterval }),
      setDefaultCurrency: (defaultCurrency) => set({ defaultCurrency }),
    }),
    { name: "crypto-dashboard-settings" }
  )
);
