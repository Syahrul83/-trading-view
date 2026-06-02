"use client";

import { useEffect, useRef } from "react";
import { createChart, ColorType, LineSeries, HistogramSeries } from "lightweight-charts";

interface MACDData {
  time: number;
  macd: number;
  signal: number;
  histogram: number;
}

interface MACDChartProps {
  data: MACDData[];
  height?: number;
}

export function MACDChart({ data, height = 150 }: MACDChartProps) {
  const chartContainerRef = useRef<HTMLDivElement>(null);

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
      rightPriceScale: {
        borderColor: "#30363d",
      },
      timeScale: {
        borderColor: "#30363d",
        visible: false,
      },
      height,
    });

    // MACD Line
    const macdSeries = chart.addSeries(LineSeries, {
      color: "#58a6ff",
      lineWidth: 2,
    });

    // Signal Line
    const signalSeries = chart.addSeries(LineSeries, {
      color: "#f0883e",
      lineWidth: 2,
    });

    // Histogram
    const histogramSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "price" },
    });

    macdSeries.setData(
      data.map((d) => ({ time: d.time as unknown as string, value: d.macd }))
    );

    signalSeries.setData(
      data.map((d) => ({ time: d.time as unknown as string, value: d.signal }))
    );

    histogramSeries.setData(
      data.map((d) => ({
        time: d.time as unknown as string,
        value: d.histogram,
        color: d.histogram >= 0 ? "#3fb95080" : "#f8514980",
      }))
    );

    chart.timeScale().fitContent();

    return () => {
      chart.remove();
    };
  }, [data, height]);

  return (
    <div className="rounded-lg overflow-hidden border border-[#30363d]">
      <div className="px-3 py-1 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between">
        <span className="text-xs text-[#8b949e]">MACD (12, 26, 9)</span>
        <div className="flex gap-3 text-xs">
          <span className="text-[#58a6ff]">MACD</span>
          <span className="text-[#f0883e]">Signal</span>
        </div>
      </div>
      <div ref={chartContainerRef} />
    </div>
  );
}
