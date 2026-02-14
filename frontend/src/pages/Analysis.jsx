import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  ArrowLeft,
  Calendar,
  DollarSign,
  AlertTriangle,
} from "lucide-react";
import useAppStore from "../store/appStore";
import { t } from "../utils/translations";
import RiskMeter from "../components/RiskMeter";
import RiskHeatmap from "../components/RiskHeatmap";
import ClauseCard from "../components/ClauseCard";
import NegotiationModal from "../components/NegotiationModal";
import ChatInterface from "../components/ChatInterface";
import DocumentUpload from "../components/DocumentUpload";
import { SkeletonCard } from "../components/LoadingSpinner";

const cardClass =
  "bg-[var(--bg-elevated)] border border-[var(--border)] rounded-2xl p-5 shadow-sm dark:shadow-none";

export default function Analysis() {
  const { analysis, loading, currentDocument, selectedLanguage } =
    useAppStore();
  const navigate = useNavigate();
  const lang = selectedLanguage;

  if (!analysis && !loading) {
    return (
      <div className="min-h-screen bg-[var(--bg)] py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text)] mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            {t("home", lang)}
          </button>
          <div className="text-center mb-8">
            <FileText className="w-16 h-16 mx-auto text-[var(--border)] mb-4" />
            <h2 className="text-xl font-semibold text-[var(--text)] mb-2">
              {t("noDocument", lang)}
            </h2>
            <p className="text-[var(--text-muted)] mb-6">
              {t("noDocumentSub", lang)}
            </p>
          </div>
          <DocumentUpload onSuccess={() => {}} />
        </div>
      </div>
    );
  }

  if (loading && !analysis) {
    return (
      <div className="min-h-screen bg-[var(--bg)] py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-6">
              <div className="skeleton h-64 w-full rounded-2xl" />
              <div className="skeleton h-48 w-full rounded-2xl" />
            </div>
            <div className="lg:col-span-2">
              <SkeletonCard count={5} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const clauses = analysis?.clauses || [];
  const highRiskCount = clauses.filter(
    (c) => c.risk_level === "high_risk",
  ).length;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <div className="border-b border-[var(--border)] bg-[var(--bg-elevated)]/90 backdrop-blur-md px-4 py-3.5 shadow-[0_1px_0_0_var(--border)]">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-primary/20 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-primary" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-[var(--text)] truncate">
                {currentDocument?.name || "Document Analysis"}
              </p>
              {analysis?.document_type && (
                <p className="text-xs text-[var(--text-muted)] capitalize mt-0.5">
                  {analysis.document_type.replace(/_/g, " ")}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {analysis?.legal_framework && (
              <span className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-primary/10 dark:bg-primary/20 text-primary rounded-xl text-xs font-medium border border-primary/20 dark:border-primary/30 max-w-[240px] truncate" title={analysis.legal_framework}>
                <span className="text-base">⚖️</span>
                {t("aiAnalysisBadge", lang)} · {t("legalFramework", lang)}
              </span>
            )}
            {highRiskCount > 0 && (
              <span className="flex items-center gap-1.5 px-3.5 py-2 bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl text-sm font-semibold border border-red-400/20 dark:border-red-500/30">
                <AlertTriangle className="w-4 h-4" />
                {highRiskCount} High Risk
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          <div className="space-y-6 lg:sticky lg:top-[7.5rem] lg:self-start">
            {analysis?.legal_framework && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-2 p-4 rounded-2xl border border-primary/20 dark:border-primary/30 bg-primary/5 dark:bg-primary/10"
              >
                <div className="flex items-center gap-2">
                  <span className="text-base">⚖️</span>
                  <span className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                    {t("legalFramework", lang)}
                  </span>
                </div>
                <p className="text-sm text-[var(--text)] leading-relaxed">
                  {analysis.legal_framework}
                </p>
              </motion.div>
            )}
            <RiskMeter score={analysis?.overall_risk_score || 50} />
            <RiskHeatmap clauses={clauses} />
            {analysis?.summary && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={cardClass}
              >
                <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-3">
                  Summary
                </h3>
                <p className="text-sm text-[var(--text)] leading-relaxed">
                  {analysis.summary}
                </p>
              </motion.div>
            )}
            {analysis?.parties?.length > 0 && (
              <div className={cardClass}>
                <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-3">
                  Parties
                </h3>
                <div className="space-y-2">
                  {analysis.parties.map((party, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <span className="capitalize text-[var(--text-muted)] font-medium w-24">
                        {party.role}:
                      </span>
                      <span className="text-[var(--text)]">{party.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {analysis?.key_dates?.length > 0 && (
              <div className={cardClass}>
                <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  {t("keyDates", lang)}
                </h3>
                <div className="space-y-2">
                  {analysis.key_dates.map((kd, i) => (
                    <div key={i} className="text-sm">
                      <span className="font-medium text-[var(--text)]">
                        {kd.date}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {" "}
                        — {kd.event}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {analysis?.financial_summary &&
              (analysis.financial_summary.total_payment ||
                analysis.financial_summary.deposit) && (
                <div className={cardClass}>
                  <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-3 flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    {t("financialSummary", lang)}
                  </h3>
                  <div className="space-y-2 text-sm">
                    {analysis.financial_summary.total_payment && (
                      <div>
                        <span className="text-[var(--text-muted)]">
                          Payment:{" "}
                        </span>
                        <span className="font-medium text-[var(--text)]">
                          {analysis.financial_summary.total_payment}
                        </span>
                      </div>
                    )}
                    {analysis.financial_summary.deposit && (
                      <div>
                        <span className="text-[var(--text-muted)]">
                          Deposit:{" "}
                        </span>
                        <span className="font-medium text-[var(--text)]">
                          {analysis.financial_summary.deposit}
                        </span>
                      </div>
                    )}
                    {analysis.financial_summary.penalties?.length > 0 && (
                      <div>
                        <span className="text-[var(--text-muted)]">
                          Penalties:{" "}
                        </span>
                        <ul className="list-disc list-inside mt-1 text-[var(--text)]">
                          {analysis.financial_summary.penalties.map((p, i) => (
                            <li key={i}>{p}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            {analysis?.missing_protections?.length > 0 && (
              <div className={cardClass}>
                <h3 className="text-xs font-semibold text-[var(--text-muted)] uppercase tracking-widest mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-orange-500" />
                  {t("missingItems", lang)}
                </h3>
                <ul className="space-y-2">
                  {analysis.missing_protections.map((item, i) => (
                    <li
                      key={i}
                      className="text-sm text-[var(--text)] flex items-start gap-2"
                    >
                      <span className="text-orange-400 mt-1">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-semibold text-[var(--text)]">
                {t("clauses", lang)} ({clauses.length})
              </h2>
              <div className="flex gap-2 text-xs font-medium">
                <span className="px-3 py-1.5 rounded-xl bg-green-500/10 dark:bg-green-500/20 text-green-600 dark:text-green-400 border border-green-400/20 dark:border-green-500/30">
                  {clauses.filter((c) => c.risk_level === "balanced").length}{" "}
                  balanced
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-400/20 dark:border-amber-500/30">
                  {clauses.filter((c) => c.risk_level === "attention").length}{" "}
                  attention
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-red-500/10 dark:bg-red-500/20 text-red-600 dark:text-red-400 border border-red-400/20 dark:border-red-500/30">
                  {clauses.filter((c) => c.risk_level === "high_risk").length}{" "}
                  high risk
                </span>
              </div>
            </div>
            <div className="space-y-4">
              {clauses.map((clause, i) => (
                <ClauseCard key={clause.id} clause={clause} index={i} />
              ))}
            </div>
            <div className="mt-8 p-5 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)]/80 shadow-sm">
              <p className="text-xs text-[var(--text-muted)] text-center leading-relaxed flex items-center justify-center gap-2">
                <span className="text-base opacity-80">⚖️</span>
                {t("disclaimer", lang)}
              </p>
            </div>
          </div>
        </div>
      </div>
      <NegotiationModal />
      <ChatInterface />
    </div>
  );
}
