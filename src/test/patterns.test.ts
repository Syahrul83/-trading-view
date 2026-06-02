import { describe, it, expect } from "vitest";
import { detectPatterns } from "@/lib/patterns";
import type { CandlestickData } from "@/types";

function createCandle(
  open: number,
  high: number,
  low: number,
  close: number,
  volume = 1000000
): CandlestickData {
  return { open, high, low, close, volume, time: Date.now() };
}

describe("Pattern Detection", () => {
  describe("Hammer", () => {
    it("detects hammer pattern", () => {
      // Hammer: lower wick > 2x body, upper wick < 0.5x body
      // body = |close - open|, lowerWick = min(open,close) - low, upperWick = high - max(open,close)
      const candles = [
        createCandle(100, 105, 95, 98),
        createCandle(100, 105, 95, 98),
        createCandle(95, 96.1, 80, 96), // body=1, lower=15, upper=0.1
      ];
      const patterns = detectPatterns(candles);
      const hammer = patterns.find((p) => p.name === "Hammer");
      expect(hammer).toBeDefined();
      expect(hammer?.type).toBe("bullish");
    });
  });

  describe("Shooting Star", () => {
    it("detects shooting star pattern", () => {
      // Shooting Star: upper wick > 2x body, lower wick < 0.5x body
      const candles = [
        createCandle(100, 105, 95, 102),
        createCandle(100, 105, 95, 102),
        createCandle(100, 120, 100, 101), // Long upper wick, small body
      ];
      const patterns = detectPatterns(candles);
      const star = patterns.find((p) => p.name === "Shooting Star");
      expect(star).toBeDefined();
      expect(star?.type).toBe("bearish");
    });
  });

  describe("Doji", () => {
    it("detects doji pattern", () => {
      // Doji: body < 10% of range
      const candles = [
        createCandle(100, 105, 95, 102),
        createCandle(100, 105, 95, 102),
        createCandle(100, 110, 90, 100.5), // Very small body relative to range
      ];
      const patterns = detectPatterns(candles);
      const doji = patterns.find((p) => p.name === "Doji");
      expect(doji).toBeDefined();
      expect(doji?.type).toBe("neutral");
    });
  });

  describe("Bullish Engulfing", () => {
    it("detects bullish engulfing pattern", () => {
      // Bullish Engulfing: prev bearish, curr bullish, curr engulfs prev
      const candles = [
        createCandle(100, 105, 95, 102),  // Filler
        createCandle(105, 106, 98, 99),   // Bearish candle
        createCandle(97, 107, 96, 106),   // Bullish candle that engulfs
      ];
      const patterns = detectPatterns(candles);
      const engulfing = patterns.find((p) => p.name === "Bullish Engulfing");
      expect(engulfing).toBeDefined();
      expect(engulfing?.type).toBe("bullish");
    });
  });

  describe("Bearish Engulfing", () => {
    it("detects bearish engulfing pattern", () => {
      // Bearish Engulfing: prev bullish, curr bearish, curr engulfs prev
      const candles = [
        createCandle(100, 105, 95, 102),  // Filler
        createCandle(100, 105, 99, 104),  // Bullish candle
        createCandle(105, 106, 96, 97),   // Bearish candle that engulfs
      ];
      const patterns = detectPatterns(candles);
      const engulfing = patterns.find((p) => p.name === "Bearish Engulfing");
      expect(engulfing).toBeDefined();
      expect(engulfing?.type).toBe("bearish");
    });
  });

  describe("Three White Soldiers", () => {
    it("detects three white soldiers pattern", () => {
      const candles = [
        createCandle(100, 105, 98, 104),
        createCandle(104, 110, 103, 109),
        createCandle(109, 115, 108, 114),
      ];
      const patterns = detectPatterns(candles);
      const soldiers = patterns.find((p) => p.name === "Three White Soldiers");
      expect(soldiers).toBeDefined();
      expect(soldiers?.type).toBe("bullish");
      expect(soldiers?.reliability).toBe(80);
    });
  });

  describe("Three Black Crows", () => {
    it("detects three black crows pattern", () => {
      const candles = [
        createCandle(114, 115, 108, 109),
        createCandle(109, 110, 103, 104),
        createCandle(104, 105, 98, 100),
      ];
      const patterns = detectPatterns(candles);
      const crows = patterns.find((p) => p.name === "Three Black Crows");
      expect(crows).toBeDefined();
      expect(crows?.type).toBe("bearish");
      expect(crows?.reliability).toBe(80);
    });
  });

  describe("Morning Star", () => {
    it("detects morning star pattern", () => {
      const candles = [
        createCandle(100, 105, 95, 102),  // Filler
        createCandle(110, 112, 105, 106),  // Bearish
        createCandle(105, 106, 104, 105),  // Small body
        createCandle(105, 112, 104, 111),  // Bullish
      ];
      const patterns = detectPatterns(candles);
      const star = patterns.find((p) => p.name === "Morning Star");
      expect(star).toBeDefined();
      expect(star?.type).toBe("bullish");
    });
  });

  describe("Evening Star", () => {
    it("detects evening star pattern", () => {
      const candles = [
        createCandle(100, 105, 95, 102),  // Filler
        createCandle(100, 105, 99, 104),   // Bullish
        createCandle(104, 106, 103, 105),  // Small body
        createCandle(105, 106, 99, 100),   // Bearish
      ];
      const patterns = detectPatterns(candles);
      const star = patterns.find((p) => p.name === "Evening Star");
      expect(star).toBeDefined();
      expect(star?.type).toBe("bearish");
    });
  });

  describe("Multiple patterns", () => {
    it("returns empty array for insufficient candles", () => {
      const candles = [createCandle(100, 105, 95, 102)];
      const patterns = detectPatterns(candles);
      expect(patterns).toEqual([]);
    });

    it("can detect multiple patterns simultaneously", () => {
      const candles = [
        createCandle(100, 105, 95, 98),
        createCandle(105, 106, 98, 99),   // Bearish
        createCandle(97, 107, 96, 106),   // Bullish engulfing
      ];
      const patterns = detectPatterns(candles);
      // At least bullish engulfing should be detected
      expect(patterns.length).toBeGreaterThanOrEqual(1);
    });
  });
});
