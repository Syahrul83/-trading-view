"use client";

import { useEffect, useRef } from "react";
import { createChart, ColorType, LineSeries } from "lightweight-charts";

interface RSIData {
  time: number;
  value: number;
}

interface RSIChartProps {
  data: RSIData[];
  height?: number;
}

export function RSIChart({ data, height = 150 }: RSIChartProps) {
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

    const rsiSeries = chart.addSeries(LineSeries, {
      color: "#58a6ff",
      lineWidth: 2,
    });

    const formattedData = data.map((d) => ({
      time: d.time as unknown as string,
      value: d.value,
    }));

    rsiSeries.setData(formattedData);

    // Overbought line (70)
    const overboughtLine = chart.addSeries(LineSeries, {
      color: "#f85149",
      lineWidth: 1,
      lineStyle: 2,
    });
    overboughtLine.setData(
      data.map((d) => ({ time: d.time as unknown as string, value: 70 }))
    );

    // Oversold line (30)
    const oversoldLine = chart.addSeries(LineSeries, {
      color: "#3fb950",
      lineWidth: 1,
      lineStyle: 2,
    });
    oversoldLine.setData(
      data.map((d) => ({ time: d.time as unknown as string, value: 30 }))
    );

    chart.timeScale().fitContent();

    return () => {
      chart.remove();
    };
  }, [data, height]);

  return (
    <div className="rounded-lg overflow-hidden border border-[#30363d]">
      <div className="px-3 py-1 bg-[#161b22] border-b border-[#30363d] flex items-center justify-between">
        <span className="text-xs text-[#8b949e]">RSI (14)</span>
        <div className="flex gap-2 text-xs">
          <span className="text-[#f85149]">70 Overbought</span>
          <span className="text-[#3fb950]">30 Oversold</span>
        </div>
      </div>
      <div ref={chartContainerRef} />
    </div>
  );
}
