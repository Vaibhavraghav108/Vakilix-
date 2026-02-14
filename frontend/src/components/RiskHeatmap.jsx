/**
 * Vakilix++ — Risk Heatmap Component
 * Visual overview of all clause risk levels.
 */

import { motion } from "framer-motion";
import { getRiskClasses, getRiskLabel } from "../utils/helpers";
import useAppStore from "../store/appStore";

export default function RiskHeatmap({ clauses = [] }) {
  const { toggleClause, selectedLanguage } = useAppStore();
  const lang = selectedLanguage;

  if (!clauses.length) return null;

  const riskCounts = {
    balanced: clauses.filter((c) => c.risk_level === "balanced").length,
    attention: clauses.filter((c) => c.risk_level === "attention").length,
    high_risk: clauses.filter((c) => c.risk_level === "high_risk").length,
  };

  const pillClass = (level) =>
    level === "balanced"
      ? "bg-green-500/15 dark:bg-green-500/25 text-green-600 dark:text-green-400 border border-green-400/25 dark:border-green-500/40 hover:bg-green-500/25 dark:hover:bg-green-500/35"
      : level === "attention"
        ? "bg-amber-500/15 dark:bg-amber-500/25 text-amber-600 dark:text-amber-400 border border-amber-400/25 dark:border-amber-500/40 hover:bg-amber-500/25 dark:hover:bg-amber-500/35"
        : "bg-red-500/15 dark:bg-red-500/25 text-red-600 dark:text-red-400 border border-red-400/25 dark:border-red-500/40 hover:bg-red-500/25 dark:hover:bg-red-500/35";

  return (
    <div className="bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl p-5 shadow-sm dark:shadow-none">
      <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-4">
        Clause risk overview
      </h3>
      <div className="grid grid-cols-3 gap-3 mb-5">
        <div className="text-center p-4 rounded-xl bg-green-500/10 dark:bg-green-500/20 border border-green-400/20 dark:border-green-500/30">
          <p className="text-2xl font-bold text-green-600 dark:text-green-400 tabular-nums">
            {riskCounts.balanced}
          </p>
          <p className="text-xs text-green-600 dark:text-green-400 font-semibold mt-1">
            {getRiskLabel("balanced", lang)}
          </p>
        </div>
        <div className="text-center p-4 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 border border-amber-400/20 dark:border-amber-500/30">
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 tabular-nums">
            {riskCounts.attention}
          </p>
          <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold mt-1">
            {getRiskLabel("attention", lang)}
          </p>
        </div>
        <div className="text-center p-4 rounded-xl bg-red-500/10 dark:bg-red-500/20 border border-red-400/20 dark:border-red-500/30">
          <p className="text-2xl font-bold text-red-600 dark:text-red-400 tabular-nums">
            {riskCounts.high_risk}
          </p>
          <p className="text-xs text-red-600 dark:text-red-400 font-semibold mt-1">
            {getRiskLabel("high_risk", lang)}
          </p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {clauses.map((clause, i) => (
          <motion.button
            key={clause.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
            onClick={() => toggleClause(clause.id)}
            className={`
              min-w-[2.25rem] h-9 px-2 rounded-xl flex items-center justify-center text-xs font-semibold
              transition-all duration-200 hover:scale-105 cursor-pointer ${pillClass(
                clause.risk_level,
              )}
            `}
            title={`${clause.title} — ${getRiskLabel(clause.risk_level, lang)} (${clause.risk_score})`}
          >
            {clause.number ?? i + 1}
          </motion.button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-4 mt-4 pt-4 border-t border-[var(--border)] text-xs text-[var(--text-muted)] font-medium">
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500/70 dark:bg-green-500" />
          Balanced
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-amber-500/70 dark:bg-amber-500" />
          Attention
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500/70 dark:bg-red-500" />
          High risk
        </span>
      </div>
    </div>
  );
}
