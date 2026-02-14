import { useState } from 'react';
import { Globe } from 'lucide-react';
import useAppStore from '../store/appStore';
import { LANGUAGE_OPTIONS } from '../utils/translations';
import TranslateModal from './TranslateModal';

export default function LanguageSelector() {
  const { selectedLanguage, loading } = useAppStore();
  const [modalOpen, setModalOpen] = useState(false);

  const current = LANGUAGE_OPTIONS.find((l) => l.code === selectedLanguage) || LANGUAGE_OPTIONS[0];

  return (
    <>
      <button
        onClick={() => setModalOpen(true)}
        disabled={loading}
        className="flex items-center gap-2 px-3 py-2 bg-[var(--bg-elevated)] border border-[var(--border)] rounded-lg hover:bg-[var(--bg)] transition-colors text-sm font-medium text-[var(--text)] disabled:opacity-50 shadow-sm"
      >
        <Globe className="w-4 h-4 text-[var(--text-muted)]" />
        <span>{current.flag}</span>
        <span className="hidden sm:inline">{current.label}</span>
      </button>
      <TranslateModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  );
}
