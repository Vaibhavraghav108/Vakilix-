/**
 * Vakilix++ — Zustand Global State Store
 * Manages document, analysis, UI, and chat state.
 */

import { create } from 'zustand';
import { api } from '../utils/api';

const useAppStore = create((set, get) => ({
  // ─── Document State ────────────────────────────────────────────────────────
  currentDocument: null,
  analysis: null,
  loading: false,
  error: null,
  uploadProgress: 0,

  // ─── UI State ──────────────────────────────────────────────────────────────
  theme: 'light',
  selectedLanguage: 'en',
  expandedClauses: [],
  negotiationModal: {
    open: false,
    clauseId: null,
    data: null,
    loading: false,
  },
  comparisonData: null,
  comparisonLoading: false,
  scanResult: null,
  swarmJobResult: null,
  translateOpen: false,

  // ─── Chat State ────────────────────────────────────────────────────────────
  chatHistory: [],
  voiceRecording: false,
  chatLoading: false,

  // ─── Actions ───────────────────────────────────────────────────────────────

  /**
   * Upload and analyze a document.
   */
  uploadDocument: async (file, language) => {
    set({ loading: true, error: null, uploadProgress: 10 });

    try {
      set({ uploadProgress: 30 });
      const lang = language || get().selectedLanguage;
      const data = await api.analyzeDocument(file, lang);
      set({ uploadProgress: 90 });

      set({
        analysis: data,
        currentDocument: {
          name: file.name,
          sessionId: data.session_id,
        },
        loading: false,
        uploadProgress: 100,
        error: null,
        chatHistory: [],
      });

      return data;
    } catch (err) {
      set({
        loading: false,
        error: err.response?.data?.detail || err.message || 'Upload failed',
        uploadProgress: 0,
      });
      throw err;
    }
  },

  /**
   * Open negotiation for a clause.
   */
  negotiateClause: async (clauseId) => {
    const { analysis, selectedLanguage } = get();
    if (!analysis?.session_id) return;

    set({
      negotiationModal: { open: true, clauseId, data: null, loading: true },
    });

    try {
      const data = await api.negotiate(clauseId, analysis.session_id, selectedLanguage);
      set({
        negotiationModal: { open: true, clauseId, data, loading: false },
      });
    } catch (err) {
      set({
        negotiationModal: {
          open: true,
          clauseId,
          data: null,
          loading: false,
        },
        error: 'Negotiation failed. Please try again.',
      });
    }
  },

  /**
   * Close negotiation modal.
   */
  closeNegotiation: () => {
    set({
      negotiationModal: { open: false, clauseId: null, data: null, loading: false },
    });
  },

  /**
   * Send a voice question.
   */
  askVoiceQuestion: async (audioBlob) => {
    const { analysis, selectedLanguage } = get();
    if (!analysis?.session_id) return;

    set({ chatLoading: true });

    try {
      const data = await api.voiceQA(audioBlob, analysis.session_id, selectedLanguage);
      set((state) => ({
        chatHistory: [
          ...state.chatHistory,
          { role: 'user', content: data.transcribed_question || '🎤 Voice question' },
          { role: 'assistant', content: data.answer, relevant_clauses: data.relevant_clauses },
        ],
        chatLoading: false,
      }));
      return data;
    } catch (err) {
      set({ chatLoading: false });
      throw err;
    }
  },

  /**
   * Send a text question.
   */
  askTextQuestion: async (question) => {
    const { analysis, selectedLanguage } = get();
    if (!analysis?.session_id) return;

    set((state) => ({
      chatHistory: [...state.chatHistory, { role: 'user', content: question }],
      chatLoading: true,
    }));

    try {
      const data = await api.chatQA(question, analysis.session_id, selectedLanguage);
      set((state) => ({
        chatHistory: [
          ...state.chatHistory,
          { role: 'assistant', content: data.answer, relevant_clauses: data.relevant_clauses },
        ],
        chatLoading: false,
      }));
      return data;
    } catch (err) {
      set((state) => ({
        chatHistory: [
          ...state.chatHistory,
          { role: 'assistant', content: 'Sorry, I could not process your question. Please try again.' },
        ],
        chatLoading: false,
      }));
    }
  },

  /**
   * Switch language and re-translate analysis.
   */
  switchLanguage: async (lang) => {
    set({ selectedLanguage: lang });

    const { analysis } = get();
    if (!analysis?.session_id) return;

    set({ loading: true });
    try {
      const translated = await api.translate(analysis.session_id, lang);
      set({ analysis: translated, loading: false });
    } catch (err) {
      set({ loading: false });
    }
  },

  setTheme: (theme) => {
    set({ theme });
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      try { localStorage.setItem('vakilix-theme', theme); } catch (_) {}
    }
  },
  toggleTheme: () => {
    const next = get().theme === 'light' ? 'dark' : 'light';
    get().setTheme(next);
  },
  toggleClause: (clauseId) => {
    set((state) => {
      const expanded = state.expandedClauses.includes(clauseId)
        ? state.expandedClauses.filter((id) => id !== clauseId)
        : [...state.expandedClauses, clauseId];
      return { expandedClauses: expanded };
    });
  },

  /**
   * Compare contract against template.
   */
  compareContract: async (file, templateType, language) => {
    set({ comparisonLoading: true, comparisonData: null });

    try {
      const data = await api.compare(file, templateType, language || get().selectedLanguage);
      set({ comparisonData: data, comparisonLoading: false });
      return data;
    } catch (err) {
      set({ comparisonLoading: false, error: 'Comparison failed.' });
      throw err;
    }
  },

  /**
   * Clear all state.
   */
  reset: () => {
    set({
      currentDocument: null,
      analysis: null,
      loading: false,
      error: null,
      uploadProgress: 0,
      expandedClauses: [],
      negotiationModal: { open: false, clauseId: null, data: null, loading: false },
      chatHistory: [],
      comparisonData: null,
    });
  },

  clearError: () => set({ error: null }),

  setScanResult: (data) => set({ scanResult: data }),
  setSwarmJobResult: (data) => set({ swarmJobResult: data }),
  setTranslateOpen: (open) => set({ translateOpen: open }),
  getTranslatableText: () => {
    const s = get();
    const parts = [];
    if (s.analysis) {
      parts.push("Summary: " + (s.analysis.summary || ""));
      (s.analysis.clauses || []).forEach((c) => parts.push(`Clause: ${c.original_text}`));
    }
    if (s.scanResult) {
      parts.push("Contract: " + s.scanResult.summary);
      (s.scanResult.red_flags || []).forEach((f) => parts.push("Red flag: " + f));
      parts.push("Extracted: " + (s.scanResult.extracted_text || "").slice(0, 2000));
    }
    if (s.swarmJobResult?.result) {
      const r = s.swarmJobResult.result;
      parts.push("Swarm: " + r.final_advice);
      parts.push("Risk: " + r.legal_risk);
      parts.push("Economic: " + r.economic_verdict);
    }
    return parts.join("\n\n") || "No content to translate. Analyze a job, scan a contract, or open a document first.";
  },
}));

export default useAppStore;
