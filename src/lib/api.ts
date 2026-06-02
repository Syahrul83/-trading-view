import axios from "axios";
import { API_BASE, API_KEY } from "./constants";

export const coincapApi = axios.create({
  baseURL: API_BASE,
  headers: {
    Authorization: `Bearer ${API_KEY}`,
    "Content-Type": "application/json",
  },
  timeout: 30_000,
});

coincapApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("CoinCap API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export interface Asset {
  id: string;
  rank: string;
  symbol: string;
  name: string;
  supply: string;
  maxSupply: string | null;
  marketCapUsd: string;
  volumeUsd24Hr: string;
  priceUsd: string;
  changePercent24Hr: string | null;
  vwap24Hr: string | null;
  explorer: string;
}

export interface AssetHistory {
  priceUsd: string;
  time: number;
  date: string;
}

export interface CandlestickData {
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  time: number;
}

export interface TechnicalIndicator {
  time: number;
  value: number;
}

export interface Market {
  exchangeId: string;
  baseSymbol: string;
  quoteSymbol: string;
  priceUsd: string;
  volumeUsd24Hr: string;
}

export async function getAssets(limit = 20, offset = 0) {
  const { data } = await coincapApi.get("/assets", {
    params: { limit, offset },
  });
  return data;
}

export async function getAsset(slug: string) {
  const { data } = await coincapApi.get(`/assets/${slug}`);
  return data;
}

export async function getAssetHistory(slug: string, interval = "h1") {
  const { data } = await coincapApi.get(`/assets/${slug}/history`, {
    params: { interval },
  });
  return data;
}

export async function getCandlesticks(slug: string, interval = "h1") {
  const { data } = await coincapApi.get(`/ta/${slug}/candlesticks`, {
    params: { interval },
  });
  return data;
}

export async function getRSI(slug: string, period = 14, fetchInterval = "d1") {
  const { data } = await coincapApi.get(`/ta/${slug}/rsi`, {
    params: { period, fetchInterval },
  });
  return data;
}

export async function getMACD(
  slug: string,
  short = 12,
  long = 26,
  signal = 9,
  fetchInterval = "d1"
) {
  const { data } = await coincapApi.get(`/ta/${slug}/macd`, {
    params: { short, long, signal, fetchInterval },
  });
  return data;
}

export async function getSMA(slug: string, window = 5, fetchInterval = "d1") {
  const { data } = await coincapApi.get(`/ta/${slug}/sma`, {
    params: { window, fetchInterval },
  });
  return data;
}

export async function getEMA(slug: string, period = 5, fetchInterval = "d1") {
  const { data } = await coincapApi.get(`/ta/${slug}/ema`, {
    params: { period, fetchInterval },
  });
  return data;
}

export async function getMarkets(slug: string, limit = 10) {
  const { data } = await coincapApi.get(`/assets/${slug}/markets`, {
    params: { limit },
  });
  return data;
}

export async function getNews() {
  const { data } = await coincapApi.get("/agentFriendly/news_top");
  return data;
}

export async function searchAssets(query: string) {
  const { data } = await coincapApi.get("/agentFriendly/assets_search", {
    params: { search: query, limit: 20 },
  });
  return data;
}
