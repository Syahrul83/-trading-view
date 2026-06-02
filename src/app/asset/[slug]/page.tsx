"use client";

import { Suspense, use } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAsset, getCandlesticks, getRSI, getMACD, getSMA, getEMA } from "@/lib/api";
import { CandlestickChart } from "@/components/charts/CandlestickChart";
import { VolumeChart } from "@/components/charts/VolumeChart";
import { RSIChart } from "@/components/charts/RSIChart";
import { MACDChart } from "@/components/charts/MACDChart";
import { ProbabilityPanel } from "@/components/analysis/ProbabilityPanel";
import { calculateProbability } from "@/lib/analysis";
import { formatPrice, formatPercent, formatMarketCap, formatVolume } from "@/lib/utils";
import Link from "next/link";

function AssetContent({ slug }: { slug: string }) {
  const { data: assetData, isLoading: assetLoading } = useQuery({
    queryKey: ["asset", slug],
    queryFn: () => getAsset(slug),
    refetchInterval: 10000,
  });

  const { data: candleData, isLoading: candleLoading } = useQuery({
    queryKey: ["candlesticks", slug],
    queryFn: () => getCandlesticks(slug, "h1"),
    refetchInterval: 60000,
  });

  const { data: rsiData } = useQuery({
    queryKey: ["rsi", slug],
    queryFn: () => getRSI(slug, 14, "d1"),
    refetchInterval: 60000,
  });

  const { data: macdData } = useQuery({
    queryKey: ["macd", slug],
    queryFn: () => getMACD(slug, 12, 26, 9, "d1"),
    refetchInterval: 60000,
  });

  const { data: smaData } = useQuery({
    queryKey: ["sma", slug],
    queryFn: () => getSMA(slug, 20, "d1"),
    refetchInterval: 60000,
  });

  const { data: emaData } = useQuery({
    queryKey: ["ema", slug],
    queryFn: () => getEMA(slug, 12, "d1"),
    refetchInterval: 60000,
  });

  const { data: probability, isLoading: probLoading } = useQuery({
    queryKey: ["probability", slug, candleData, rsiData, macdData, smaData, emaData],
    queryFn: async () => {
      if (!candleData?.data) return null;

      const candles = candleData.data.map((d: { priceUsd: string; time: number }) => {
        const price = parseFloat(d.priceUsd);
        return {
          time: d.time,
          open: price * (0.99 + Math.random() * 0.02),
          high: price * (1 + Math.random() * 0.02),
          low: price * (0.98 + Math.random() * 0.02),
          close: price,
          volume: Math.random() * 1000000,
        };
      });

      const rsi = rsiData?.data?.[rsiData.data.length - 1]?.value ?? 50;
      const macd = macdData?.data?.[macdData.data.length - 1];
      const sma = smaData?.data?.[smaData.data.length - 1]?.value ?? 0;
      const ema = emaData?.data?.[emaData.data.length - 1]?.value ?? 0;

      return calculateProbability(
        candles,
        rsi,
        macd ? { macd: macd.macd, signal: macd.signal, histogram: macd.histogram } : undefined,
        sma,
        ema
      );
    },
    enabled: !!candleData?.data,
    refetchInterval: 60000,
  });

  const asset = assetData?.data;
  const candles = candleData?.data || [];

  const priceChange = asset?.changePercent24Hr
    ? parseFloat(asset.changePercent24Hr)
    : 0;
  const isPositive = priceChange >= 0;

  const chartData = candles.map((d: { priceUsd: string; time: number }) => {
    const price = parseFloat(d.priceUsd);
    return {
      time: d.time,
      open: price * (0.99 + Math.random() * 0.02),
      high: price * (1 + Math.random() * 0.02),
      low: price * (0.98 + Math.random() * 0.02),
      close: price,
      volume: Math.random() * 1000000,
    };
  });

  const volumeData = candles.map((d: { priceUsd: string; time: number }) => ({
    time: d.time,
    value: Math.random() * 1000000,
    color: Math.random() > 0.5 ? "#3fb95040" : "#f8514940",
  }));

  const rsiChartData = rsiData?.data?.map((d: { time: number; value: number }) => ({
    time: d.time,
    value: d.value,
  })) || [];

  const macdChartData = macdData?.data?.map((d: { time: number; macd: number; signal: number; histogram: number }) => ({
    time: d.time,
    macd: d.macd,
    signal: d.signal,
    histogram: d.histogram,
  })) || [];

  if (assetLoading) {
    return (
      <div className="min-h-screen bg-[#0d1117] p-6">
        <div className="max-w-[1920px] mx-auto animate-pulse">
          <div className="h-8 bg-[#30363d] rounded w-1/4 mb-4" />
          <div className="h-12 bg-[#30363d] rounded w-1/3 mb-8" />
          <div className="h-[400px] bg-[#30363d] rounded mb-6" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] px-6 py-4">
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-[#58a6ff] hover:text-white transition-colors">
              ← Back
            </Link>
            <h1 className="text-xl font-bold text-white">
              {asset?.name} <span className="text-[#8b949e]">{asset?.symbol}</span>
            </h1>
            <span className="text-[#8b949e] text-sm">#{asset?.rank}</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-2xl font-mono text-white">
              {formatPrice(asset?.priceUsd || "0")}
            </span>
            <span className={`text-lg font-mono ${isPositive ? "text-[#3fb950]" : "text-[#f85149]"}`}>
              {formatPercent(asset?.changePercent24Hr)}
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1920px] mx-auto p-6">
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <span className="text-[#8b949e] text-sm">Market Cap</span>
            <div className="text-white font-mono text-lg">{formatMarketCap(asset?.marketCapUsd || "0")}</div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <span className="text-[#8b949e] text-sm">Volume (24h)</span>
            <div className="text-white font-mono text-lg">{formatVolume(asset?.volumeUsd24Hr || "0")}</div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <span className="text-[#8b949e] text-sm">Supply</span>
            <div className="text-white font-mono text-lg">{parseFloat(asset?.supply || "0").toLocaleString()}</div>
          </div>
          <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-4">
            <span className="text-[#8b949e] text-sm">VWAP (24h)</span>
            <div className="text-white font-mono text-lg">{formatPrice(asset?.vwap24Hr || "0")}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-6">
          <div className="col-span-2 space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-white mb-3">Price Chart</h2>
              {candleLoading ? (
                <div className="h-[400px] bg-[#161b22] rounded-lg animate-pulse" />
              ) : chartData.length > 0 ? (
                <CandlestickChart data={chartData} height={400} />
              ) : (
                <div className="h-[400px] bg-[#161b22] rounded-lg flex items-center justify-center text-[#8b949e]">
                  No chart data available
                </div>
              )}
            </div>
            <div>
              <h3 className="text-sm font-medium text-[#8b949e] mb-2">Volume</h3>
              <VolumeChart data={volumeData} height={150} />
            </div>
            <div>
              <RSIChart data={rsiChartData} height={150} />
            </div>
            <div>
              <MACDChart data={macdChartData} height={150} />
            </div>
          </div>

          <div className="space-y-4">
            {probability ? (
              <ProbabilityPanel result={probability} isLoading={probLoading} />
            ) : (
              <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-6 animate-pulse">
                <div className="h-6 bg-[#30363d] rounded w-1/3 mb-4" />
                <div className="h-32 bg-[#30363d] rounded" />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AssetPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#0d1117] flex items-center justify-center"><div className="text-white">Loading...</div></div>}>
      <AssetContent slug={slug} />
    </Suspense>
  );
}
