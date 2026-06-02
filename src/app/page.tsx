"use client";

import { useState } from "react";
import { AssetOverview } from "@/components/dashboard/AssetOverview";
import { PriceTicker } from "@/components/dashboard/PriceTicker";
import { WatchlistPanel } from "@/components/dashboard/WatchlistPanel";
import type { Asset } from "@/types";

export default function DashboardPage() {
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] px-6 py-4">
        <div className="flex items-center justify-between max-w-[1920px] mx-auto">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="text-[#3fb950]">$</span> Crypto Dashboard
          </h1>
          <div className="flex items-center gap-4">
            <span className="text-[#8b949e] text-sm">
              Powered by CoinCap API
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1920px] mx-auto p-6">
        {selectedAsset && (
          <div className="mb-6">
            <PriceTicker slug={selectedAsset.id} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-white mb-4">
                Top Cryptocurrencies
              </h2>
              <AssetOverview onAssetSelect={setSelectedAsset} />
            </div>
          </div>

          <div className="space-y-6">
            <WatchlistPanel onAssetSelect={setSelectedAsset} />
          </div>
        </div>
      </main>
    </div>
  );
}
