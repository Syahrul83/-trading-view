"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { Asset } from "@/types";
import { formatPrice, formatPercent, formatMarketCap } from "@/lib/utils";

interface AssetCardProps {
  asset: Asset;
  onClick?: (asset: Asset) => void;
}

export function AssetCard({ asset, onClick }: AssetCardProps) {
  const priceChange = asset.changePercent24Hr
    ? parseFloat(asset.changePercent24Hr)
    : 0;
  const isPositive = priceChange >= 0;

  return (
    <Link href={`/asset/${asset.id}`}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        whileHover={{ scale: 1.02 }}
        className="bg-[#161b22] border border-[#30363d] rounded-lg p-4 cursor-pointer hover:border-[#58a6ff] transition-colors"
        data-testid="asset-card"
        onClick={() => onClick?.(asset)}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-[#8b949e] text-sm">#{asset.rank}</span>
            <span className="text-white font-semibold">{asset.symbol}</span>
          </div>
          <span
            className={`text-sm font-mono ${isPositive ? "text-[#3fb950]" : "text-[#f85149]"}`}
          >
            {formatPercent(asset.changePercent24Hr)}
          </span>
        </div>
        <div className="text-white text-lg font-mono mb-1">
          {formatPrice(asset.priceUsd)}
        </div>
        <div className="text-[#8b949e] text-xs">
          MCap: {formatMarketCap(asset.marketCapUsd)}
        </div>
      </motion.div>
    </Link>
  );
}
