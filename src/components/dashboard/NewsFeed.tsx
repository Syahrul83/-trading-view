"use client";

import { useQuery } from "@tanstack/react-query";
import { getNews } from "@/lib/api";
import { motion } from "motion/react";
import { POLLING_INTERVALS } from "@/lib/constants";

export function NewsFeed() {
  const { data, isLoading } = useQuery({
    queryKey: ["news"],
    queryFn: getNews,
    refetchInterval: POLLING_INTERVALS.news,
  });

  if (isLoading) {
    return (
      <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
        <h3 className="text-white font-semibold mb-4">Latest News</h3>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="mb-3 animate-pulse">
            <div className="h-3 bg-[#30363d] rounded w-full mb-1" />
            <div className="h-3 bg-[#30363d] rounded w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  const news: string[] = data?.data || [];

  return (
    <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4">
      <h3 className="text-white font-semibold mb-4">Latest News</h3>
      {news.length === 0 ? (
        <p className="text-[#8b949e] text-sm">No news available</p>
      ) : (
        <div className="space-y-3">
          {news.map((headline, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="text-sm text-[#c9d1d9] hover:text-white cursor-pointer border-b border-[#21262d] pb-2"
            >
              {headline}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
