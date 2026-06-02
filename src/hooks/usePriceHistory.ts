import { useQuery } from "@tanstack/react-query";
import { getCandlesticks } from "@/lib/api";
import { POLLING_INTERVALS } from "@/lib/constants";

export function usePriceHistory(slug: string, interval = "h1") {
  return useQuery({
    queryKey: ["priceHistory", slug, interval],
    queryFn: () => getCandlesticks(slug, interval),
    enabled: !!slug,
    refetchInterval: POLLING_INTERVALS.chart,
  });
}

export function useCandlesticks(slug: string, interval = "h1") {
  return useQuery({
    queryKey: ["candlesticks", slug, interval],
    queryFn: () => getCandlesticks(slug, interval),
    enabled: !!slug,
    refetchInterval: POLLING_INTERVALS.chart,
  });
}
