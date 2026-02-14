import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Upload,
  ArrowRightLeft,
  AlertTriangle,
  Shield,
  GitCompare,
  Loader2,
  FileText,
} from "lucide-react";
import useAppStore from "../store/appStore";
import { t } from "../utils/translations";

const TEMPLATE_TYPES = [
  { value: "rent_agreement", label: "Rent Agreement" },
  { value: "employment_contract", label: "Employment Contract" },
  { value: "service_agreement", label: "Service Agreement" },
  { value: "loan_agreement", label: "Loan Agreement" },
];

const cardClass =
  "bg-[var(--bg-elevated)] border border-[var(--border)] rounded-xl p-5 shadow-sm dark:shadow-none";

export default function ComparisonTable() {
  const {
    comparisonData,
    comparisonLoading,
    compareContract,
    selectedLanguage,
  } = useAppStore();
  const [templateType, setTemplateType] = useState("rent_agreement");
  const fileRef = useRef(null);
  const lang = selectedLanguage;

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await compareContract(file, templateType, lang);
  };

  return (
    <div className="space-y-8">
      <div className={cardClass}>
        <div className="flex flex-col sm:flex-row gap-4 sm:items-end">
          <div className="flex-1 min-w-0">
            <label className="block text-sm font-medium text-[var(--text-muted)] mb-1.5">
              Template Type
            </label>
            <select
              value={templateType}
              onChange={(e) => setTemplateType(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[var(--text)] text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {TEMPLATE_TYPES.map((tt) => (
                <option key={tt.value} value={tt.value}>
                  {tt.label}
                </option>
              ))}
            </select>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            onClick={() => fileRef.current?.click()}
            disabled={comparisonLoading}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-white text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {comparisonLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            {t("compareBtn", lang)}
          </button>
        </div>
      </div>

      {comparisonLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-24 w-full rounded-xl" />
          ))}
        </div>
      )}

      {comparisonData && !comparisonLoading && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {comparisonData.overall_comparison && (
            <div className="bg-blue-500/10 dark:bg-blue-500/15 border border-blue-400/30 dark:border-blue-400/25 rounded-xl p-5">
              <h3 className="font-semibold text-blue-700 dark:text-blue-300 mb-2 flex items-center gap-2 text-sm">
                <ArrowRightLeft className="w-4 h-4 shrink-0" />
                Overall Assessment
              </h3>
              <p className="text-sm text-blue-800/90 dark:text-blue-200/90">
                {comparisonData.overall_comparison}
              </p>
            </div>
          )}

          {comparisonData.missing_protections?.length > 0 && (
            <div className={cardClass}>
              <h3 className="font-semibold text-[var(--text)] mb-4 flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-red-500 dark:text-red-400" />
                {t("missingProtections", lang)} (
                {comparisonData.missing_protections.length})
              </h3>
              <div className="space-y-3">
                {comparisonData.missing_protections.map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={`p-4 rounded-lg border-l-4 ${
                      item.importance === "critical"
                        ? "border-l-red-500 bg-red-500/10 dark:bg-red-500/15"
                        : item.importance === "important"
                          ? "border-l-amber-500 bg-amber-500/10 dark:bg-amber-500/15"
                          : "border-[var(--border)] bg-[var(--bg)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="font-medium text-[var(--text)] text-sm">
                        {item.clause_title}
                      </h4>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${
                          item.importance === "critical"
                            ? "bg-red-500/20 text-red-700 dark:text-red-300"
                            : item.importance === "important"
                              ? "bg-amber-500/20 text-amber-800 dark:text-amber-200"
                              : "bg-[var(--border)] text-[var(--text-muted)]"
                        }`}
                      >
                        {item.importance}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--text-muted)]">
                      {item.description}
                    </p>
                    {item.standard_language && (
                      <p className="text-xs text-[var(--text-muted)] mt-2 italic bg-[var(--bg)] dark:bg-black/20 p-2 rounded border border-[var(--border)]">
                        Standard: "{item.standard_language}"
                      </p>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {comparisonData.extra_obligations?.length > 0 && (
            <div className={cardClass}>
              <h3 className="font-semibold text-[var(--text)] mb-4 flex items-center gap-2 text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                {t("extraObligations", lang)} (
                {comparisonData.extra_obligations.length})
              </h3>
              <div className="space-y-3">
                {comparisonData.extra_obligations.map((item, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-lg border-l-4 border-l-amber-500 bg-amber-500/10 dark:bg-amber-500/15"
                  >
                    <p className="text-sm font-medium text-[var(--text)]">
                      {item.clause_text}
                    </p>
                    <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                      {item.uncommon_reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {comparisonData.clause_differences?.length > 0 && (
            <div className={cardClass}>
              <h3 className="font-semibold text-[var(--text)] mb-4 flex items-center gap-2 text-sm">
                <FileText className="w-4 h-4 text-primary" />
                {t("clauseDifferences", lang)} (
                {comparisonData.clause_differences.length})
              </h3>
              <div className="overflow-x-auto -mx-1">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)]">
                      <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">
                        Clause
                      </th>
                      <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">
                        Your Contract
                      </th>
                      <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">
                        Standard
                      </th>
                      <th className="text-left py-3 px-3 text-[var(--text-muted)] font-medium">
                        Impact
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonData.clause_differences.map((diff, i) => (
                      <tr
                        key={i}
                        className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--bg)]"
                      >
                        <td className="py-3 px-3 font-medium text-[var(--text)]">
                          {diff.clause_type}
                        </td>
                        <td className="py-3 px-3 text-[var(--text-muted)]">
                          {diff.user_version}
                        </td>
                        <td className="py-3 px-3 text-[var(--text-muted)]">
                          {diff.standard_version}
                        </td>
                        <td className="py-3 px-3 text-[var(--text-muted)]">
                          {diff.difference_impact}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {!comparisonData && !comparisonLoading && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-2xl border border-[var(--border)] flex items-center justify-center mb-4 text-[var(--border)]">
            <GitCompare className="w-7 h-7" />
          </div>
          <p className="text-[var(--text)] font-medium">
            Upload a contract to compare
          </p>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            We'll compare it against a standard template.
          </p>
        </div>
      )}
    </div>
  );
}
