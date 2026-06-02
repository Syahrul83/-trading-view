import type { CandlestickData } from "@/types";

export interface Pattern {
  name: string;
  type: "bullish" | "bearish" | "neutral";
  reliability: number;
  description: string;
}

function isHammer(c: CandlestickData): boolean {
  const body = Math.abs(c.close - c.open);
  const lowerWick = Math.min(c.open, c.close) - c.low;
  const upperWick = c.high - Math.max(c.open, c.close);
  return lowerWick > body * 2 && upperWick < body * 0.5;
}

function isShootingStar(c: CandlestickData): boolean {
  const body = Math.abs(c.close - c.open);
  const lowerWick = Math.min(c.open, c.close) - c.low;
  const upperWick = c.high - Math.max(c.open, c.close);
  return upperWick > body * 2 && lowerWick < body * 0.5;
}

function isDoji(c: CandlestickData): boolean {
  const body = Math.abs(c.close - c.open);
  const range = c.high - c.low;
  return body < range * 0.1;
}

function isBullishEngulfing(prev: CandlestickData, curr: CandlestickData): boolean {
  return (
    prev.close < prev.open &&
    curr.close > curr.open &&
    curr.open <= prev.close &&
    curr.close >= prev.open
  );
}

function isBearishEngulfing(prev: CandlestickData, curr: CandlestickData): boolean {
  return (
    prev.close > prev.open &&
    curr.close < curr.open &&
    curr.open >= prev.close &&
    curr.close <= prev.open
  );
}

function isMorningStar(c1: CandlestickData, c2: CandlestickData, c3: CandlestickData): boolean {
  const body1 = Math.abs(c1.close - c1.open);
  const body2 = Math.abs(c2.close - c2.open);
  const body3 = Math.abs(c3.close - c3.open);
  return (
    c1.close < c1.open &&
    body2 < body1 * 0.3 &&
    c3.close > c3.open &&
    c3.close > (c1.open + c1.close) / 2
  );
}

function isEveningStar(c1: CandlestickData, c2: CandlestickData, c3: CandlestickData): boolean {
  const body1 = Math.abs(c1.close - c1.open);
  const body2 = Math.abs(c2.close - c2.open);
  const body3 = Math.abs(c3.close - c3.open);
  return (
    c1.close > c1.open &&
    body2 < body1 * 0.3 &&
    c3.close < c3.open &&
    c3.close < (c1.open + c1.close) / 2
  );
}

function isThreeWhiteSoldiers(c1: CandlestickData, c2: CandlestickData, c3: CandlestickData): boolean {
  return (
    c1.close > c1.open &&
    c2.close > c2.open &&
    c3.close > c3.open &&
    c2.close > c1.close &&
    c3.close > c2.close &&
    c2.open > c1.open &&
    c3.open > c2.open
  );
}

function isThreeBlackCrows(c1: CandlestickData, c2: CandlestickData, c3: CandlestickData): boolean {
  return (
    c1.close < c1.open &&
    c2.close < c2.open &&
    c3.close < c3.open &&
    c2.close < c1.close &&
    c3.close < c2.close &&
    c2.open < c1.open &&
    c3.open < c2.open
  );
}

export function detectPatterns(candles: CandlestickData[]): Pattern[] {
  const patterns: Pattern[] = [];
  const len = candles.length;

  if (len < 3) return patterns;

  const last = candles[len - 1];
  const prev = candles[len - 2];
  const prev2 = candles[len - 3];

  // Single candle patterns
  if (isHammer(last)) {
    patterns.push({
      name: "Hammer",
      type: "bullish",
      reliability: 65,
      description: "Potential reversal from downtrend",
    });
  }

  if (isShootingStar(last)) {
    patterns.push({
      name: "Shooting Star",
      type: "bearish",
      reliability: 65,
      description: "Potential reversal from uptrend",
    });
  }

  if (isDoji(last)) {
    patterns.push({
      name: "Doji",
      type: "neutral",
      reliability: 50,
      description: "Indecision in the market",
    });
  }

  // Two candle patterns
  if (isBullishEngulfing(prev, last)) {
    patterns.push({
      name: "Bullish Engulfing",
      type: "bullish",
      reliability: 70,
      description: "Strong bullish reversal signal",
    });
  }

  if (isBearishEngulfing(prev, last)) {
    patterns.push({
      name: "Bearish Engulfing",
      type: "bearish",
      reliability: 70,
      description: "Strong bearish reversal signal",
    });
  }

  // Three candle patterns
  if (isMorningStar(prev2, prev, last)) {
    patterns.push({
      name: "Morning Star",
      type: "bullish",
      reliability: 75,
      description: "Bullish reversal pattern",
    });
  }

  if (isEveningStar(prev2, prev, last)) {
    patterns.push({
      name: "Evening Star",
      type: "bearish",
      reliability: 75,
      description: "Bearish reversal pattern",
    });
  }

  if (isThreeWhiteSoldiers(prev2, prev, last)) {
    patterns.push({
      name: "Three White Soldiers",
      type: "bullish",
      reliability: 80,
      description: "Strong bullish continuation",
    });
  }

  if (isThreeBlackCrows(prev2, prev, last)) {
    patterns.push({
      name: "Three Black Crows",
      type: "bearish",
      reliability: 80,
      description: "Strong bearish continuation",
    });
  }

  return patterns;
}
