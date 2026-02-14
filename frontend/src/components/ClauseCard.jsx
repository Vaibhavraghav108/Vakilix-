/**
 * Vakilix++ — Clause Card Component
 * Individual clause display with risk badge, details, and negotiate button.
 */

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ChevronUp,
  Swords,
  AlertTriangle,
  Shield,
  User,
  Building2,
  Scale,
} from "lucide-react";
import { getRiskClasses, getRiskLabel, truncate } from "../utils/helpers";
import { t } from "../utils/translations";
import useAppStore from "../store/appStore";

export default function ClauseCard({ clause, index }) {
  const { selectedLanguage, toggleClause, expandedClauses, negotiateClause } =
    useAppStore();
  const [showOriginal, setShowOriginal] = useState(false);

  const lang = selectedLanguage;
  const isExpanded = expandedClauses.includes(clause.id);
  const risk = getRiskClasses(clause.risk_level);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.25 }}
      className={`bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl overflow-hidden transition-all duration-200 hover:border-[var(--text-muted)]/40 hover:shadow-md shadow-sm dark:shadow-none ${risk.border}`}
    >
      <div
        className="p-5 cursor-pointer select-none active:bg-[var(--bg)]/30 transition-colors rounded-2xl"
        onClick={() => toggleClause(clause.id)}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-2 flex-wrap">
              <span className="text-xs font-semibold text-[var(--text-muted)] tabular-nums">
                #{clause.number ?? index + 1}
              </span>
              <h3 className="font-semibold text-[var(--text)] text-base">
                {clause.title}
              </h3>
              <span className={risk.badge}>
                {risk.icon} {getRiskLabel(clause.risk_level, lang)}
              </span>
              {clause.risk_score != null && clause.risk_score > 60 && (
                <span className="px-2.5 py-1 rounded-lg bg-[var(--bg)] text-[var(--text-muted)] text-xs font-semibold tabular-nums border border-[var(--border)]">
                  Risk: {clause.risk_score}/100
                </span>
              )}
              {clause.legal_basis && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-primary/10 dark:bg-primary/20 text-primary text-[10px] font-medium border border-primary/20" title={clause.legal_basis}>
                  <Scale className="w-3 h-3 shrink-0" />
                  {t("legalBasis", lang)}: <span className="truncate max-w-[140px] sm:max-w-[200px]">{clause.legal_basis}</span>
                </span>
              )}
            </div>
            <p className="text-[var(--text-muted)] text-sm leading-relaxed">
              {clause.explanation}
            </p>
          </div>
          <div className="shrink-0 mt-1 p-1 rounded-lg hover:bg-[var(--border)]/50 transition-colors">
            {isExpanded ? (
              <ChevronUp className="w-5 h-5 text-[var(--text-muted)]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[var(--text-muted)]" />
            )}
          </div>
        </div>
      </div>
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 border-t border-[var(--border)] pt-4 space-y-4 bg-[var(--bg)]/20 dark:bg-[var(--bg)]/40">
              <div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowOriginal(!showOriginal);
                  }}
                  className="text-xs text-primary hover:underline font-medium"
                >
                  {showOriginal ? "Hide original text" : "Show original text"}
                </button>
                {showOriginal && (
                  <p className="mt-2 text-xs text-[var(--text-muted)] bg-[var(--bg)] p-3 rounded-xl font-mono border border-[var(--border)]">
                    {clause.original_text}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {clause.benefits_whom && clause.benefits_whom !== "neutral" && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20">
                    <User className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-muted)] uppercase">
                        {t("benefitsWhom", lang)}
                      </p>
                      <p className="text-sm text-[var(--text)] capitalize">
                        {clause.benefits_whom}
                      </p>
                    </div>
                  </div>
                )}
                {clause.your_obligations && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-blue-500/5 dark:bg-blue-500/10 border border-blue-500/20">
                    <Shield className="w-4 h-4 text-blue-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-muted)] uppercase">
                        {t("yourObligations", lang)}
                      </p>
                      <p className="text-sm text-[var(--text)]">
                        {clause.your_obligations}
                      </p>
                    </div>
                  </div>
                )}
                {clause.their_obligations && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20">
                    <Building2 className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-muted)] uppercase">
                        {t("theirObligations", lang)}
                      </p>
                      <p className="text-sm text-[var(--text)]">
                        {clause.their_obligations}
                      </p>
                    </div>
                  </div>
                )}
                {clause.potential_consequence && (
                  <div className="flex items-start gap-2 p-3 rounded-xl bg-red-500/5 dark:bg-red-500/10 border border-red-500/20">
                    <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-muted)] uppercase">
                        {t("consequence", lang)}
                      </p>
                      <p className="text-sm text-[var(--text)]">
                        {clause.potential_consequence}
                      </p>
                    </div>
                  </div>
                )}
              </div>
              {clause.legal_basis && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-primary/5 dark:bg-primary/10 border border-primary/20">
                  <Scale className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-muted)] uppercase">
                      {t("legalBasis", lang)}
                    </p>
                    <p className="text-sm text-[var(--text)]">{clause.legal_basis}</p>
                  </div>
                </div>
              )}
              {clause.why_risky && clause.risk_level !== "balanced" && (
                <div className={`p-3 rounded-xl ${risk.bg}`}>
                  <p className={`text-sm ${risk.text}`}>
                    <strong>⚠️ </strong>
                    {clause.why_risky}
                  </p>
                </div>
              )}
              {clause.risk_level !== "balanced" && (
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    negotiateClause(clause.id);
                  }}
                  className="w-full py-3 gradient-bg text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/25 hover:opacity-95 transition-opacity"
                >
                  <Swords className="w-5 h-5" />
                  {t("negotiate", lang)}
                </motion.button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
