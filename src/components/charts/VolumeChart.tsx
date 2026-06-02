"use client";

import { useEffect, useRef } from "react";
import { createChart, ColorType, HistogramSeries } from "lightweight-charts";

interface VolumeData {
  time: number;
  value: number;
  color?: string;
}

interface VolumeChartProps {
  data: VolumeData[];
  height?: number;
}

export function VolumeChart({ data, height = 150 }: VolumeChartProps) {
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

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
    });

    const formattedData = data.map((d) => ({
      time: d.time as unknown as string,
      value: d.value,
      color: d.color || "#58a6ff40",
    }));

    volumeSeries.setData(formattedData);
    chart.timeScale().fitContent();

    return () => {
      chart.remove();
    };
  }, [data, height]);

  return (
    <div
      ref={chartContainerRef}
      className="w-full rounded-lg overflow-hidden border border-[#30363d]"
    />
  );
}
