import { useQuery } from "@tanstack/react-query";
import { getAssets, getAsset } from "@/lib/api";
import { POLLING_INTERVALS } from "@/lib/constants";

export function useAssets(limit = 20, offset = 0) {
  return useQuery({
    queryKey: ["assets", limit, offset],
    queryFn: () => getAssets(limit, offset),
    refetchInterval: POLLING_INTERVALS.assets,
  });
}

export function useAssetDetail(slug: string) {
  return useQuery({
    queryKey: ["asset", slug],
    queryFn: () => getAsset(slug),
    enabled: !!slug,
    refetchInterval: POLLING_INTERVALS.price,
  });
}
