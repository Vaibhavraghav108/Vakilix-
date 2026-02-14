/**
 * Vakilix++ — Risk Meter Component
 * Circular progress chart showing overall safety score (0-100).
 */

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { getRiskColor } from "../utils/helpers";
import { t } from "../utils/translations";
import useAppStore from "../store/appStore";

export default function RiskMeter({ score = 50 }) {
  const { selectedLanguage } = useAppStore();
  const lang = selectedLanguage;
  const [displayScore, setDisplayScore] = useState(0);

  // Animate count-up
  useEffect(() => {
    let start = 0;
    const duration = 2000;
    const step = score / (duration / 16);

    const timer = setInterval(() => {
      start += step;
      if (start >= score) {
        setDisplayScore(score);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.round(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [score]);

  // Safety score = inverted risk (higher = safer)
  const safety = 100 - score;
  const displaySafety = 100 - displayScore;
  const color = getRiskColor(safety);

  const data = [
    { name: "score", value: safety },
    { name: "remaining", value: 100 - safety },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl p-6 flex flex-col items-center shadow-sm dark:shadow-none"
    >
      <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-4">
        {t("overallRisk", lang)}
      </h3>
      <div className="relative w-44 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={52}
              outerRadius={72}
              startAngle={90}
              endAngle={-270}
              paddingAngle={0}
              dataKey="value"
              stroke="none"
            >
              <Cell fill={color} />
              <Cell fill="var(--border)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="text-4xl font-bold tabular-nums drop-shadow-sm"
            style={{ color }}
          >
            {displaySafety}
          </span>
          <span className="text-sm text-[var(--text-muted)] font-medium mt-0.5">
            /100
          </span>
        </div>
      </div>
      <div className="mt-4 text-center">
        <p className="text-sm font-semibold" style={{ color }}>
          {safety >= 71
            ? "Low risk"
            : safety >= 41
              ? "Moderate risk"
              : "High risk"}
        </p>
        <p className="text-xs text-[var(--text-muted)] mt-1 max-w-[200px]">
          {safety >= 71
            ? "Document appears relatively balanced"
            : safety >= 41
              ? "Some clauses need attention"
              : "Multiple high-risk clauses detected"}
        </p>
      </div>
      <div className="w-full mt-5 space-y-2.5">
        <p className="text-xs font-medium text-[var(--text-muted)]">
          Risk distribution
        </p>
        <div className="flex h-2.5 rounded-full overflow-hidden bg-[var(--border)] ring-1 ring-black/5 dark:ring-white/5">
          <div
            className="bg-gradient-to-r from-green-500 to-emerald-500 transition-all duration-1000 rounded-l-full"
            style={{ width: `${Math.max(safety, 5)}%` }}
          />
          <div
            className="bg-gradient-to-r from-red-500 to-rose-500 transition-all duration-1000 rounded-r-full"
            style={{ width: `${Math.max(100 - safety, 5)}%` }}
          />
        </div>
        <div className="flex justify-between text-xs text-[var(--text-muted)] font-medium">
          <span>Safe</span>
          <span>Risky</span>
        </div>
      </div>
    </motion.div>
  );
}
