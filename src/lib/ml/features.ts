import type { CandlestickData } from "@/types";

export interface Features {
  rsi: number;
  macd: number;
  macdSignal: number;
  macdHistogram: number;
  sma20: number;
  ema12: number;
  volumeChange: number;
  priceChange1h: number;
  priceChange24h: number;
  bollingerPosition: number;
}

export function normalize(value: number, min: number, max: number): number {
  if (max === min) return 0.5;
  return (value - min) / (max - min);
}

export function extractFeatures(
  candles: CandlestickData[],
  rsi: number,
  macd: { macd: number; signal: number; histogram: number },
  sma20: number,
  ema12: number
): number[] {
  const len = candles.length;
  const last = candles[len - 1];
  const prev = candles[len - 2];

  // Volume change (normalized)
  const volumeChange =
    len > 1 && prev.volume > 0
      ? (last.volume - prev.volume) / prev.volume
      : 0;

  // Price change 1h (assuming 1h candles)
  const priceChange1h =
    prev.close > 0 ? (last.close - prev.close) / prev.close : 0;

  // Price change 24h
  const price24hAgo = len >= 24 ? candles[len - 24].close : last.close;
  const priceChange24h =
    price24hAgo > 0 ? (last.close - price24hAgo) / price24hAgo : 0;

  // Bollinger Band position (0 = lower band, 1 = upper band)
  const closes = candles.slice(-20).map((c) => c.close);
  const mean = closes.reduce((a, b) => a + b, 0) / closes.length;
  const stdDev = Math.sqrt(
    closes.reduce((sum, c) => sum + Math.pow(c - mean, 2), 0) / closes.length
  );
  const upperBand = mean + 2 * stdDev;
  const lowerBand = mean - 2 * stdDev;
  const bollingerPosition =
    upperBand !== lowerBand
      ? (last.close - lowerBand) / (upperBand - lowerBand)
      : 0.5;

  // Normalize all features to 0-1 range
  return [
    normalize(rsi, 0, 100),                              // RSI
    normalize(macd.macd, -1000, 1000),                    // MACD
    normalize(macd.signal, -1000, 1000),                  // MACD Signal
    normalize(macd.histogram, -500, 500),                 // MACD Histogram
    normalize(sma20, last.close * 0.8, last.close * 1.2), // SMA20
    normalize(ema12, last.close * 0.8, last.close * 1.2), // EMA12
    normalize(volumeChange, -1, 1),                        // Volume Change
    normalize(priceChange1h, -0.1, 0.1),                  // Price Change 1h
    normalize(priceChange24h, -0.2, 0.2),                 // Price Change 24h
    bollingerPosition,                                     // Bollinger Position
  ];
}

export function getFeatureNames(): string[] {
  return [
    "RSI",
    "MACD",
    "MACD Signal",
    "MACD Histogram",
    "SMA (20)",
    "EMA (12)",
    "Volume Change",
    "Price Change (1h)",
    "Price Change (24h)",
    "Bollinger Position",
  ];
}
