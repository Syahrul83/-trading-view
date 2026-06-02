"use client";

import { useQuery } from "@tanstack/react-query";
import { getAsset } from "@/lib/api";
import { formatPrice, formatPercent } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import type { Asset } from "@/types";

interface WatchlistPanelProps {
  slugs?: string[];
  onAssetSelect?: (asset: Asset) => void;
}

function WatchlistItemRow({
  slug,
  onSelect,
}: {
  slug: string;
  onSelect?: (asset: Asset) => void;
}) {
  const { data, isLoading } = useQuery({
    queryKey: ["asset", slug],
    queryFn: () => getAsset(slug),
    refetchInterval: 10_000,
  });

  if (isLoading || !data?.data) {
    return (
      <div className="flex items-center justify-between p-3 border-b border-[#30363d] animate-pulse">
        <div className="h-4 bg-[#30363d] rounded w-1/4" />
        <div className="h-4 bg-[#30363d] rounded w-1/6" />
      </div>
    );
  }

  const asset = data.data;
  const priceChange = asset.changePercent24Hr
    ? parseFloat(asset.changePercent24Hr)
    : 0;
  const isPositive = priceChange >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center justify-between p-3 border-b border-[#30363d] hover:bg-[#161b22] cursor-pointer"
      onClick={() => onSelect?.(asset)}
    >
      <div>
        <span className="text-white font-semibold">{asset.symbol}</span>
        <span className="text-[#8b949e] text-sm ml-2">{asset.name}</span>
      </div>
      <div className="text-right">
        <div className="text-white font-mono text-sm">
          {formatPrice(asset.priceUsd)}
        </div>
        <div
          className={`text-xs font-mono ${isPositive ? "text-[#3fb950]" : "text-[#f85149]"}`}
        >
          {formatPercent(asset.changePercent24Hr)}
        </div>
      </div>
    </motion.div>
  );
}

export function WatchlistPanel({
  slugs = ["bitcoin", "ethereum", "solana", "binance-coin", "xrp"],
  onAssetSelect,
}: WatchlistPanelProps) {
  return (
    <div className="bg-[#0d1117] border border-[#30363d] rounded-lg">
      <div className="p-4 border-b border-[#30363d]">
        <h3 className="text-white font-semibold">Watchlist</h3>
      </div>
      <AnimatePresence>
        {slugs.map((slug) => (
          <WatchlistItemRow key={slug} slug={slug} onSelect={onAssetSelect} />
        ))}
      </AnimatePresence>
    </div>
  );
}
