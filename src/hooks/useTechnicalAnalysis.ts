import { useQuery } from "@tanstack/react-query";
import { getRSI, getMACD, getSMA, getEMA } from "@/lib/api";
import { POLLING_INTERVALS } from "@/lib/constants";

export function useRSI(slug: string, period = 14, interval = "d1") {
  return useQuery({
    queryKey: ["rsi", slug, period, interval],
    queryFn: () => getRSI(slug, period, interval),
    enabled: !!slug,
    refetchInterval: POLLING_INTERVALS.chart,
  });
}

export function useMACD(
  slug: string,
  short = 12,
  long = 26,
  signal = 9,
  interval = "d1"
) {
  return useQuery({
    queryKey: ["macd", slug, short, long, signal, interval],
    queryFn: () => getMACD(slug, short, long, signal, interval),
    enabled: !!slug,
    refetchInterval: POLLING_INTERVALS.chart,
  });
}

export function useSMA(slug: string, window = 5, interval = "d1") {
  return useQuery({
    queryKey: ["sma", slug, window, interval],
    queryFn: () => getSMA(slug, window, interval),
    enabled: !!slug,
    refetchInterval: POLLING_INTERVALS.chart,
  });
}

export function useEMA(slug: string, period = 5, interval = "d1") {
  return useQuery({
    queryKey: ["ema", slug, period, interval],
    queryFn: () => getEMA(slug, period, interval),
    enabled: !!slug,
    refetchInterval: POLLING_INTERVALS.chart,
  });
}
