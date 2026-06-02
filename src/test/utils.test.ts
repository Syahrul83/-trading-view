import { describe, it, expect } from "vitest";
import {
  formatPrice,
  formatMarketCap,
  formatPercent,
  formatVolume,
  cn,
} from "@/lib/utils";

describe("Utility Functions", () => {
  describe("formatPrice", () => {
    it("formats price above 1 correctly", () => {
      expect(formatPrice("50000.1234")).toBe("$50,000.12");
    });

    it("formats small price correctly", () => {
      expect(formatPrice("0.001234")).toBe("$0.001234");
    });

    it("handles NaN", () => {
      expect(formatPrice("invalid")).toBe("$0.00");
    });

    it("handles number input", () => {
      expect(formatPrice(42.5)).toBe("$42.50");
    });
  });

  describe("formatMarketCap", () => {
    it("formats trillion correctly", () => {
      expect(formatMarketCap("1234567890123")).toBe("$1.23T");
    });

    it("formats billion correctly", () => {
      expect(formatMarketCap("1234567890")).toBe("$1.23B");
    });

    it("formats million correctly", () => {
      expect(formatMarketCap("1234567")).toBe("$1.23M");
    });

    it("formats small number correctly", () => {
      expect(formatMarketCap("12345")).toBe("$12,345");
    });
  });

  describe("formatPercent", () => {
    it("formats positive change", () => {
      expect(formatPercent("5.25")).toBe("+5.25%");
    });

    it("formats negative change", () => {
      expect(formatPercent("-3.14")).toBe("-3.14%");
    });

    it("handles null", () => {
      expect(formatPercent(null)).toBe("0.00%");
    });
  });

  describe("formatVolume", () => {
    it("formats billion volume", () => {
      expect(formatVolume("1234567890")).toBe("$1.23B");
    });

    it("formats million volume", () => {
      expect(formatVolume("1234567")).toBe("$1.23M");
    });
  });

  describe("cn", () => {
    it("joins class names", () => {
      expect(cn("foo", "bar")).toBe("foo bar");
    });

    it("filters falsy values", () => {
      expect(cn("foo", false, null, undefined, "bar")).toBe("foo bar");
    });
  });
});
