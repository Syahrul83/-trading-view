"use client";

import { useEffect, useRef } from "react";
import { createChart, ColorType, CrosshairMode, CandlestickSeries } from "lightweight-charts";
import type { CandlestickData } from "@/types";

interface CandlestickChartProps {
  data: CandlestickData[];
  height?: number;
  onCrosshairMove?: (data: CandlestickData | null) => void;
}

export function CandlestickChart({
  data,
  height = 400,
  onCrosshairMove,
}: CandlestickChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { type: ColorType.Solid, color: "#0d1117" },
        textColor: "#8b949e",
      },
      grid: {
        vertLines: { color: "#21262d" },
        horzLines: { color: "#21262d" },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: "#58a6ff", width: 1, style: 2 },
        horzLine: { color: "#58a6ff", width: 1, style: 2 },
      },
      rightPriceScale: {
        borderColor: "#30363d",
      },
      timeScale: {
        borderColor: "#30363d",
        timeVisible: true,
        secondsVisible: false,
      },
      height,
    });

    chartRef.current = chart;

    const candlestickSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#3fb950",
      downColor: "#f85149",
      borderDownColor: "#f85149",
      borderUpColor: "#3fb950",
      wickDownColor: "#f85149",
      wickUpColor: "#3fb950",
    });

    const formattedData = data.map((d) => ({
      time: d.time as unknown as string,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }));

    candlestickSeries.setData(formattedData);

    chart.subscribeCrosshairMove((param) => {
      if (!onCrosshairMove) return;
      if (!param.time) {
        onCrosshairMove(null);
        return;
      }
      const dataPoint = param.seriesData.get(candlestickSeries);
      if (dataPoint) {
        onCrosshairMove(dataPoint as unknown as CandlestickData);
      }
    });

    chart.timeScale().fitContent();

    return () => {
      chart.remove();
      chartRef.current = null;
    };
  }, [data, height, onCrosshairMove]);

  return (
    <div
      ref={chartContainerRef}
      className="w-full rounded-lg overflow-hidden border border-[#30363d]"
    />
  );
}
