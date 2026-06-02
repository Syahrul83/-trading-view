export const API_BASE =
  process.env.NEXT_PUBLIC_COINCAP_BASE_URL || "https://rest.coincap.io/v3";
export const API_KEY =
  process.env.NEXT_PUBLIC_COINCAP_API_KEY || "";

export const POLLING_INTERVALS = {
  price: 10_000,
  assets: 30_000,
  chart: 60_000,
  news: 300_000,
} as const;

export const DEFAULT_WATCHLIST_SLUGS = [
  "bitcoin",
  "ethereum",
  "binance-coin",
  "solana",
  "cardano",
  "xrp",
  "dogecoin",
  "polkadot",
  "avalanche",
  "chainlink",
] as const;
