"use client";

import { useState } from "react";
import { useAssets } from "@/hooks/useAssets";
import { AssetCard } from "./AssetCard";
import type { Asset } from "@/types";

interface AssetOverviewProps {
  onAssetSelect?: (asset: Asset) => void;
}

export function AssetOverview({ onAssetSelect }: AssetOverviewProps) {
  const [page, setPage] = useState(0);
  const limit = 20;
  const { data, isLoading, error } = useAssets(limit, page * limit);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="bg-[#161b22] border border-[#30363d] rounded-lg p-4 animate-pulse"
          >
            <div className="h-4 bg-[#30363d] rounded w-1/3 mb-2" />
            <div className="h-6 bg-[#30363d] rounded w-1/2 mb-1" />
            <div className="h-3 bg-[#30363d] rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-[#161b22] border border-[#f85149] rounded-lg p-4 text-[#f85149]">
        Failed to load assets. Please try again.
      </div>
    );
  }

  const assets: Asset[] = data?.data || [];

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {assets.map((asset) => (
          <AssetCard
            key={asset.id}
            asset={asset}
            onClick={onAssetSelect}
          />
        ))}
      </div>
      <div className="flex justify-center gap-4 mt-6">
        <button
          onClick={() => setPage((p) => Math.max(0, p - 1))}
          disabled={page === 0}
          className="px-4 py-2 bg-[#21262d] text-white rounded disabled:opacity-50 hover:bg-[#30363d]"
        >
          Previous
        </button>
        <span className="px-4 py-2 text-[#8b949e]">Page {page + 1}</span>
        <button
          onClick={() => setPage((p) => p + 1)}
          disabled={assets.length < limit}
          className="px-4 py-2 bg-[#21262d] text-white rounded disabled:opacity-50 hover:bg-[#30363d]"
        >
          Next
        </button>
      </div>
    </div>
  );
}
