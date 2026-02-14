import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, GitCompare } from "lucide-react";
import ComparisonTable from "../components/ComparisonTable";
import useAppStore from "../store/appStore";
import { t } from "../utils/translations";

export default function Comparison() {
  const navigate = useNavigate();
  const { selectedLanguage } = useAppStore();
  const lang = selectedLanguage;

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="max-w-2xl mx-auto px-4 py-8 sm:py-12"
      >
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--text)] mb-6 transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          {t("comparison", lang)}
        </button>
        <ComparisonTable />
      </motion.div>
    </div>
  );
}
