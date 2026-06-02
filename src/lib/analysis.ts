import { detectPatterns, type Pattern } from "./patterns";
import type { CandlestickData } from "@/types";

export interface Signal {
  name: string;
  type: "bullish" | "bearish" | "neutral";
  weight: number;
  value: string;
}

export interface ProbabilityResult {
  upProbability: number;
  downProbability: number;
  confidence: number;
  signals: Signal[];
  patterns: Pattern[];
  mlPrediction: number;
}

function calculateRSI(closes: number[], period = 14): number {
  if (closes.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = closes.length - period; i < closes.length; i++) {
    const change = closes[i] - closes[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

function calculateSMA(data: number[], period: number): number {
  if (data.length < period) return data[data.length - 1];
  const slice = data.slice(-period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

function calculateEMA(data: number[], period: number): number {
  if (data.length < period) return data[data.length - 1];
  const multiplier = 2 / (period + 1);
  let ema = data.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < data.length; i++) {
    ema = (data[i] - ema) * multiplier + ema;
  }
  return ema;
}

function calculateMACD(
  closes: number[]
): { macd: number; signal: number; histogram: number } {
  const ema12 = calculateEMA(closes, 12);
  const ema26 = calculateEMA(closes, 26);
  const macd = ema12 - ema26;
  const signal = calculateEMA([macd], 9);
  const histogram = macd - signal;
  return { macd, signal, histogram };
}

export async function calculateProbability(
  candles: CandlestickData[],
  rsiValue?: number,
  macdData?: { macd: number; signal: number; histogram: number },
  sma20Value?: number,
  ema12Value?: number
): Promise<ProbabilityResult> {
  const closes = candles.map((c) => c.close);
  const rsi = rsiValue ?? calculateRSI(closes);
  const macd = macdData ?? calculateMACD(closes);
  const sma20 = sma20Value ?? calculateSMA(closes, 20);
  const ema12 = ema12Value ?? calculateEMA(closes, 12);

  // Detect patterns
  const patterns = detectPatterns(candles);

  // Calculate signals
  const signals: Signal[] = [];

  // RSI signals
  if (rsi < 30) {
    signals.push({
      name: "RSI",
      type: "bullish",
      weight: 15,
      value: `${rsi.toFixed(1)} (Oversold)`,
    });
  } else if (rsi > 70) {
    signals.push({
      name: "RSI",
      type: "bearish",
      weight: -15,
      value: `${rsi.toFixed(1)} (Overbought)`,
    });
  } else {
    signals.push({
      name: "RSI",
      type: "neutral",
      weight: 0,
      value: rsi.toFixed(1),
    });
  }

  // MACD signals
  if (macd.histogram > 0 && macd.macd > macd.signal) {
    signals.push({
      name: "MACD",
      type: "bullish",
      weight: 10,
      value: "Bullish Cross",
    });
  } else if (macd.histogram < 0 && macd.macd < macd.signal) {
    signals.push({
      name: "MACD",
      type: "bearish",
      weight: -10,
      value: "Bearish Cross",
    });
  } else {
    signals.push({
      name: "MACD",
      type: "neutral",
      weight: 0,
      value: "Neutral",
    });
  }

  // SMA signals
  const lastClose = closes[closes.length - 1];
  if (lastClose > sma20) {
    signals.push({
      name: "SMA (20)",
      type: "bullish",
      weight: 8,
      value: "Above",
    });
  } else {
    signals.push({
      name: "SMA (20)",
      type: "bearish",
      weight: -8,
      value: "Below",
    });
  }

  // EMA signals
  if (lastClose > ema12) {
    signals.push({
      name: "EMA (12)",
      type: "bullish",
      weight: 5,
      value: "Above",
    });
  } else {
    signals.push({
      name: "EMA (12)",
      type: "bearish",
      weight: -5,
      value: "Below",
    });
  }

  // Volume analysis
  const lastCandle = candles[candles.length - 1];
  const prevCandle = candles[candles.length - 2];
  if (prevCandle && lastCandle.volume > prevCandle.volume) {
    if (lastCandle.close > lastCandle.open) {
      signals.push({
        name: "Volume",
        type: "bullish",
        weight: 10,
        value: "High + Bullish",
      });
    } else {
      signals.push({
        name: "Volume",
        type: "bearish",
        weight: -10,
        value: "High + Bearish",
      });
    }
  }

  // Pattern signals
  for (const pattern of patterns) {
    const weight =
      pattern.type === "bullish"
        ? pattern.reliability / 5
        : pattern.type === "bearish"
          ? -pattern.reliability / 5
          : 0;
    signals.push({
      name: pattern.name,
      type: pattern.type,
      weight,
      value: pattern.description,
    });
  }

  // Calculate base probability from signals
  let baseProbability = 50;
  for (const signal of signals) {
    baseProbability += signal.weight;
  }

  // ML prediction placeholder (use base probability)
  const mlPrediction = baseProbability / 100;

  // Clamp between 5% and 95%
  const upProbability = Math.max(5, Math.min(95, baseProbability));
  const downProbability = 100 - upProbability;

  // Confidence based on signal agreement
  const bullishSignals = signals.filter((s) => s.type === "bullish").length;
  const bearishSignals = signals.filter((s) => s.type === "bearish").length;
  const totalSignals = signals.length;
  const agreement =
    Math.max(bullishSignals, bearishSignals) / totalSignals;
  const confidence = Math.round(agreement * 100);

  return {
    upProbability: Math.round(upProbability),
    downProbability: Math.round(downProbability),
    confidence,
    signals,
    patterns,
    mlPrediction: Math.round(mlPrediction * 100),
  };
}
