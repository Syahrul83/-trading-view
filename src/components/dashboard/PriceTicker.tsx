"use client";

import { useAssetDetail } from "@/hooks/useAssets";
import { formatPrice, formatPercent, formatVolume, formatMarketCap } from "@/lib/utils";
import { motion } from "motion/react";

interface PriceTickerProps {
  slug: string;
}

export function PriceTicker({ slug }: PriceTickerProps) {
  const { data: asset, isLoading } = useAssetDetail(slug);

  if (isLoading || !asset?.data) {
    return (
      <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4 animate-pulse">
        <div className="h-8 bg-[#30363d] rounded w-1/3 mb-2" />
        <div className="h-4 bg-[#30363d] rounded w-1/4" />
      </div>
    );
  }

  const { data } = asset;
  const priceChange = data.changePercent24Hr
    ? parseFloat(data.changePercent24Hr)
    : 0;
  const isPositive = priceChange >= 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-[#161b22] border border-[#30363d] rounded-lg p-6"
    >
      <div className="flex items-center gap-4 mb-4">
        <h2 className="text-2xl font-bold text-white">{data.name}</h2>
        <span className="text-[#8b949e] text-lg">{data.symbol}</span>
        <span className="text-[#8b949e] text-sm">#{data.rank}</span>
      </div>
      <div className="flex items-end gap-4 mb-4">
        <span className="text-4xl font-mono text-white">
          {formatPrice(data.priceUsd)}
        </span>
        <span
          className={`text-xl font-mono ${isPositive ? "text-[#3fb950]" : "text-[#f85149]"}`}
        >
          {formatPercent(data.changePercent24Hr)}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-4 text-sm">
        <div>
          <span className="text-[#8b949e]">Market Cap</span>
          <div className="text-white font-mono">
            {formatMarketCap(data.marketCapUsd)}
          </div>
        </div>
        <div>
          <span className="text-[#8b949e]">Volume (24h)</span>
          <div className="text-white font-mono">
            {formatVolume(data.volumeUsd24Hr)}
          </div>
        </div>
        <div>
          <span className="text-[#8b949e]">Supply</span>
          <div className="text-white font-mono">
            {parseFloat(data.supply).toLocaleString()}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
