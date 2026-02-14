import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import useAppStore from '../store/appStore';
import { LANGUAGE_OPTIONS } from '../utils/translations';

export default function TranslateModal({ open, onClose }) {
  const { analysis, selectedLanguage, switchLanguage, loading } = useAppStore();
  const [search, setSearch] = useState('');

  const sourceText = analysis?.summary ?? 'Upload and analyze a contract to see the summary here.';

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return LANGUAGE_OPTIONS;
    return LANGUAGE_OPTIONS.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        (l.native && l.native.toLowerCase().includes(q))
    );
  }, [search]);

  const handleSelect = async (code) => {
    if (code !== selectedLanguage) await switchLanguage(code);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 flex items-start justify-end pt-[4.5rem] pr-4 sm:pt-20 sm:pr-6"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" aria-hidden />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="relative w-[320px] sm:w-[360px] bg-[var(--bg-elevated)] rounded-2xl shadow-xl shadow-black/20 border border-[var(--border)] overflow-hidden flex flex-col max-h-[calc(100vh-6rem)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-[var(--border)] flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-base font-semibold text-[var(--text)]">Translate</h2>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">Powered by Gemini AI</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-[var(--border)]/80 text-[var(--text-muted)] hover:text-[var(--text)] transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-1.5">
                  Source text
                </label>
                <div className="p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[13px] text-[var(--text)] leading-snug max-h-20 overflow-y-auto">
                  {sourceText}
                </div>
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search languages..."
                className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition-shadow"
              />

              <div className="grid grid-cols-3 gap-2">
                {filtered.map((lang) => {
                  const selected = lang.code === selectedLanguage;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleSelect(lang.code)}
                      disabled={loading}
                      className={`relative flex flex-col items-center gap-0.5 p-3 rounded-xl border-2 text-center transition-all duration-150 disabled:opacity-50 ${
                        selected
                          ? 'border-primary bg-primary/10 shadow-sm'
                          : 'border-[var(--border)] bg-[var(--bg)]/50 hover:bg-[var(--bg)] hover:border-[var(--border)]'
                      }`}
                    >
                      <span className="text-xl leading-none">{lang.flag}</span>
                      <span className="text-[11px] font-medium text-[var(--text)] leading-tight">{lang.label}</span>
                      <span className="text-[10px] text-[var(--text-muted)] leading-tight">{lang.native}</span>
                      {selected && (
                        <span className="absolute bottom-1.5 right-1.5 text-primary">
                          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {filtered.length === 0 && (
                <p className="text-xs text-[var(--text-muted)] text-center py-3">
                  No languages match your search.
                </p>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
