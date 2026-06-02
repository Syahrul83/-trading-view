import { create } from "zustand";
import type { Watchlist, WatchlistItem } from "@/types";

interface WatchlistStore {
  watchlists: Watchlist[];
  selectedWatchlistId: number | null;
  isLoading: boolean;
  error: string | null;
  setWatchlists: (watchlists: Watchlist[]) => void;
  setSelectedWatchlist: (id: number | null) => void;
  addWatchlist: (watchlist: Watchlist) => void;
  removeWatchlist: (id: number) => void;
  addItem: (watchlistId: number, item: WatchlistItem) => void;
  removeItem: (watchlistId: number, assetSlug: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useWatchlistStore = create<WatchlistStore>((set) => ({
  watchlists: [],
  selectedWatchlistId: null,
  isLoading: false,
  error: null,
  setWatchlists: (watchlists) => set({ watchlists }),
  setSelectedWatchlist: (id) => set({ selectedWatchlistId: id }),
  addWatchlist: (watchlist) =>
    set((state) => ({ watchlists: [...state.watchlists, watchlist] })),
  removeWatchlist: (id) =>
    set((state) => ({
      watchlists: state.watchlists.filter((w) => w.id !== id),
    })),
  addItem: (watchlistId, item) =>
    set((state) => ({
      watchlists: state.watchlists.map((w) =>
        w.id === watchlistId ? { ...w, items: [...w.items, item] } : w
      ),
    })),
  removeItem: (watchlistId, assetSlug) =>
    set((state) => ({
      watchlists: state.watchlists.map((w) =>
        w.id === watchlistId
          ? { ...w, items: w.items.filter((i) => i.assetSlug !== assetSlug) }
          : w
      ),
    })),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
}));
