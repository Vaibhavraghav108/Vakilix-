import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FileText,
  Shield,
  Swords,
  Mic,
  GitCompare,
  Globe,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import DocumentUpload from "../components/DocumentUpload";
import { BackgroundBeams } from "../components/BackgroundBeams";
import { t } from "../utils/translations";
import useAppStore from "../store/appStore";

const features = [
  {
    icon: Shield,
    title: "Risk Heatmap",
    desc: "Color-coded clause analysis with 0-100 safety scoring",
  },
  {
    icon: Swords,
    title: "AI Negotiation",
    desc: "Your side, their side, and a fair mediator in one view",
  },
  {
    icon: Mic,
    title: "Voice Q&A",
    desc: "Ask in Hindi, Tamil, Telugu, Kannada, or English",
  },
  {
    icon: GitCompare,
    title: "Smart Compare",
    desc: "Compare against standard templates instantly",
  },
  {
    icon: Globe,
    title: "Multilingual",
    desc: "Full analysis in 5 Indian languages",
  },
  {
    icon: Sparkles,
    title: "Fair Rewrite",
    desc: "AI-generated balanced alternative clauses",
  },
];

const steps = [
  {
    step: "1",
    title: "Upload",
    desc: "Drop your PDF or image contract",
    icon: "📄",
  },
  {
    step: "2",
    title: "Analyze",
    desc: "AI breaks down every clause with risk scores",
    icon: "🔍",
  },
  {
    step: "3",
    title: "Negotiate",
    desc: "Get AI-powered negotiation strategies",
    icon: "🤝",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { selectedLanguage } = useAppStore();
  const lang = selectedLanguage;

  const handleUploadSuccess = () => navigate("/analysis");

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden pt-16 pb-28 px-4 sm:pt-24 sm:pb-36">
        <BackgroundBeams className="" />
        <div className="absolute inset-0 gradient-bg opacity-[0.07] dark:opacity-[0.12]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,var(--gradient-start)_0%,transparent_50%)] opacity-30 dark:opacity-20" />
        <div className="relative max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium bg-[var(--bg-elevated)]/90 border border-[var(--border)] text-[var(--text-muted)] shadow-sm">
              <Sparkles className="w-4 h-4 text-[var(--accent)]" />
              For Gemini 3 Hackathon
            </span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.08,
              duration: 0.5,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className="mt-10 font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[var(--text)] leading-[1.12]"
          >
            {t("heroTitle", lang)}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.16,
              duration: 0.5,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className="mt-6 text-lg sm:text-xl text-[var(--text-muted)] max-w-2xl mx-auto leading-relaxed font-sans"
          >
            {t("heroSubtitle", lang)}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.28,
              duration: 0.5,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
            className="mt-14"
          >
            <DocumentUpload onSuccess={handleUploadSuccess} />
          </motion.div>
        </div>
      </section>

      <section className="py-24 sm:py-32 px-4 bg-[var(--bg)]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text)] tracking-tight">
              Everything you need to understand your contract
            </h2>
            <p className="mt-3 text-[var(--text-muted)] text-base sm:text-lg leading-relaxed">
              Clear, actionable insights from complex legal language
            </p>
          </motion.div>
          <div className="mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.05, duration: 0.4 }}
                className="group relative p-6 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--primary)]/25 dark:hover:border-[var(--primary)]/35 transition-all duration-300"
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 text-[var(--primary)] transition-colors duration-200"
                  style={{
                    backgroundColor:
                      "color-mix(in srgb, var(--primary) 12%, transparent)",
                  }}
                >
                  <feat.icon className="w-5 h-5" strokeWidth={1.75} />
                </div>
                <h3 className="font-display font-semibold text-[var(--text)] mb-1.5 text-lg">
                  {feat.title}
                </h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  {feat.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-32 px-4 border-t border-[var(--border)] bg-[var(--bg-elevated)]">
        <div className="max-w-4xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="font-display text-2xl sm:text-3xl font-semibold text-[var(--text)] text-center tracking-tight mb-16"
          >
            How it works
          </motion.h2>
          <div className="relative">
            <div
              className="absolute top-8 left-0 right-0 h-px hidden md:block"
              style={{ backgroundColor: "var(--border)" }}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-6">
              {steps.map((item, i) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="relative flex flex-col items-center text-center"
                >
                  <span className="text-3xl mb-3 block" aria-hidden>
                    {item.icon}
                  </span>
                  <div
                    className="w-10 h-10 rounded-full font-semibold text-sm flex items-center justify-center mx-auto mb-3 relative z-10 bg-[var(--primary)] text-[var(--paper)]"
                    style={{ boxShadow: "0 0 0 4px var(--bg-elevated)" }}
                  >
                    {item.step}
                  </div>
                  <h3 className="font-display font-semibold text-[var(--text)] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] max-w-[200px]">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 sm:py-28 px-4 bg-[var(--bg)]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center rounded-3xl p-10 sm:p-14 bg-[var(--bg-elevated)] border border-[var(--border)]"
        >
          <h2 className="font-display text-2xl font-semibold text-[var(--text)] mb-2">
            Ready to understand your contract?
          </h2>
          <p className="text-[var(--text-muted)] mb-8 leading-relaxed">
            Upload your document and get instant AI-powered analysis in seconds
          </p>
          <motion.button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="btn-primary text-base px-8 py-3.5 inline-flex items-center gap-2 rounded-xl"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Get started <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      </section>

      <div className="py-6 px-4 border-t border-[var(--border)]">
        <p className="text-center text-xs text-[var(--text-muted)]">
          ⚖️ {t("disclaimer", lang)}
        </p>
      </div>
    </div>
  );
}
