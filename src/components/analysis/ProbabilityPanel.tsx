"use client";

import { motion } from "motion/react";
import type { ProbabilityResult, Signal } from "@/lib/analysis";
import type { Pattern } from "@/lib/patterns";

interface ProbabilityPanelProps {
  result: ProbabilityResult;
  isLoading?: boolean;
}

function SignalBadge({ signal }: { signal: Signal }) {
  const colors = {
    bullish: "bg-[#3fb95020] text-[#3fb950] border-[#3fb95040]",
    bearish: "bg-[#f8514920] text-[#f85149] border-[#f8514940]",
    neutral: "bg-[#8b949e20] text-[#8b949e] border-[#8b949e40]",
  };

  return (
    <div
      className={`flex items-center justify-between px-3 py-2 rounded border ${colors[signal.type]}`}
    >
      <span className="text-sm font-medium">{signal.name}</span>
      <span className="text-xs">{signal.value}</span>
    </div>
  );
}

function PatternBadge({ pattern }: { pattern: Pattern }) {
  const icons = {
    bullish: "▲",
    bearish: "▼",
    neutral: "◆",
  };
  const colors = {
    bullish: "text-[#3fb950]",
    bearish: "text-[#f85149]",
    neutral: "text-[#8b949e]",
  };

  return (
    <div className="flex items-center gap-2 px-3 py-2 bg-[#161b22] rounded border border-[#30363d]">
      <span className={colors[pattern.type]}>{icons[pattern.type]}</span>
      <div className="flex-1">
        <span className="text-sm text-white">{pattern.name}</span>
        <span className="text-xs text-[#8b949e] ml-2">
          {pattern.reliability}%
        </span>
      </div>
    </div>
  );
}

export function ProbabilityPanel({
  result,
  isLoading,
}: ProbabilityPanelProps) {
  if (isLoading) {
    return (
      <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-6 animate-pulse">
        <div className="h-6 bg-[#30363d] rounded w-1/3 mb-4" />
        <div className="h-32 bg-[#30363d] rounded mb-4" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-[#30363d] rounded" />
          ))}
        </div>
      </div>
    );
  }

  const isBullish = result.upProbability > result.downProbability;

  return (
    <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-6">
      <h3 className="text-white font-semibold mb-4">Probability Analysis</h3>

      {/* Gauge */}
      <div className="relative flex items-center justify-center mb-6">
        <svg viewBox="0 0 200 200" className="w-40 h-40">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r="80"
            stroke="#21262d"
            strokeWidth="12"
            fill="none"
          />
          {/* Probability arc */}
          <motion.circle
            cx="100"
            cy="100"
            r="80"
            stroke={isBullish ? "#3fb950" : "#f85149"}
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${result.upProbability * 5.02} 502`}
            initial={{ strokeDasharray: "0 502" }}
            animate={{
              strokeDasharray: `${result.upProbability * 5.02} 502`,
            }}
            transition={{ duration: 1, ease: "easeOut" }}
            transform="rotate(-90 100 100)"
          />
        </svg>
        <div className="absolute text-center">
          <motion.div
            className={`text-3xl font-bold ${isBullish ? "text-[#3fb950]" : "text-[#f85149]"}`}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            {result.upProbability}%
          </motion.div>
          <div className="text-xs text-[#8b949e]">
            {isBullish ? "Bullish" : "Bearish"}
          </div>
        </div>
      </div>

      {/* Up/Down bars */}
      <div className="flex gap-4 mb-6">
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-[#3fb950]">▲ Up</span>
            <span className="text-sm text-white font-mono">
              {result.upProbability}%
            </span>
          </div>
          <div className="h-2 bg-[#21262d] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#3fb950] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${result.upProbability}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm text-[#f85149]">▼ Down</span>
            <span className="text-sm text-white font-mono">
              {result.downProbability}%
            </span>
          </div>
          <div className="h-2 bg-[#21262d] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[#f85149] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${result.downProbability}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      {/* Confidence */}
      <div className="mb-6 p-3 bg-[#161b22] rounded border border-[#30363d]">
        <div className="flex items-center justify-between">
          <span className="text-sm text-[#8b949e]">Confidence</span>
          <span className="text-sm text-white font-mono">
            {result.confidence}%
          </span>
        </div>
        <div className="mt-1 text-xs text-[#8b949e]">
          ML Prediction: {result.mlPrediction}% bullish
        </div>
      </div>

      {/* Signals */}
      <div className="mb-4">
        <h4 className="text-sm font-medium text-[#8b949e] mb-2">Signals</h4>
        <div className="space-y-2">
          {result.signals.map((signal, i) => (
            <SignalBadge key={i} signal={signal} />
          ))}
        </div>
      </div>

      {/* Patterns */}
      {result.patterns.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-[#8b949e] mb-2">
            Patterns Detected
          </h4>
          <div className="space-y-2">
            {result.patterns.map((pattern, i) => (
              <PatternBadge key={i} pattern={pattern} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
