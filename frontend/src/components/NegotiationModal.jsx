/**
 * Vakilix++ — Negotiation Modal Component
 * Full-screen overlay showing 3-agent negotiation simulation.
 */

import { motion, AnimatePresence } from 'framer-motion';
import { X, Home, Building2, Scale, Sparkles, Copy, Check, Loader2 } from 'lucide-react';
import { useState } from 'react';
import useAppStore from '../store/appStore';
import { t } from '../utils/translations';
import { copyToClipboard } from '../utils/helpers';

export default function NegotiationModal() {
  const { negotiationModal, closeNegotiation, selectedLanguage, analysis } = useAppStore();
  const { open, data, loading, clauseId } = negotiationModal;
  const [copied, setCopied] = useState(false);
  const lang = selectedLanguage;

  // Find clause info
  const clause = analysis?.clauses?.find((c) => c.id === clauseId);

  const handleCopy = async () => {
    if (data?.rewritten_clause) {
      await copyToClipboard(data.rewritten_clause);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeNegotiation}
          />

          {/* Modal */}
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative bg-white rounded-t-2xl sm:rounded-2xl w-full sm:max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
          >
            {/* Close button */}
            <button
              onClick={closeNegotiation}
              className="absolute top-4 right-4 z-10 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>

            {/* Header */}
            <div className="p-6 pb-4 border-b border-gray-100">
              <h2 className="text-xl font-bold text-gray-800 pr-10 flex items-center gap-2">
                <Scale className="w-6 h-6 text-primary" />
                {t('negotiate', lang)} — {clause?.title || `Clause ${clauseId}`}
              </h2>
              {clause && (
                <p className="text-sm text-gray-500 mt-2 line-clamp-2">
                  {clause.original_text}
                </p>
              )}
            </div>

            {/* Content */}
            <div className="p-6">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="skeleton h-28 w-full" />
                  ))}
                </div>
              ) : data ? (
                <div className="space-y-5">
                  {/* Your Agent */}
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="rounded-xl border-2 border-blue-200 bg-blue-50 p-5"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                        <Home className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-blue-800">🏠 {t('yourAgent', lang)}</h3>
                        <p className="text-xs text-blue-600 capitalize">{data.your_agent.perspective}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-blue-900">
                      <p><strong>{t('yourConcern', lang)}:</strong> {data.your_agent.concern}</p>
                      <p><strong>{t('desiredChange', lang)}:</strong> {data.your_agent.desired_change}</p>
                      <p><strong>{t('yourLeverage', lang)}:</strong> {data.your_agent.leverage}</p>
                    </div>
                  </motion.div>

                  {/* Their Agent */}
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="rounded-xl border-2 border-orange-200 bg-orange-50 p-5"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center">
                        <Building2 className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-orange-800">🏢 {t('theirAgent', lang)}</h3>
                        <p className="text-xs text-orange-600 capitalize">{data.their_agent.perspective}</p>
                      </div>
                    </div>
                    <div className="space-y-2 text-sm text-orange-900">
                      <p><strong>{t('theirJustification', lang)}:</strong> {data.their_agent.justification}</p>
                      <p><strong>{t('businessReason', lang)}:</strong> {data.their_agent.business_reason}</p>
                      <p>
                        <strong>{t('flexibility', lang)}:</strong>{' '}
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                          data.their_agent.flexibility === 'high' ? 'bg-green-100 text-green-700' :
                          data.their_agent.flexibility === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {data.their_agent.flexibility}
                        </span>
                      </p>
                    </div>
                  </motion.div>

                  {/* Mediator */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="rounded-xl border-2 border-purple-200 bg-purple-50 p-5"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center">
                        <Scale className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-bold text-purple-800">⚖️ {t('mediator', lang)}</h3>
                    </div>
                    <div className="space-y-2 text-sm text-purple-900">
                      <p><strong>{t('mediatorAnalysis', lang)}:</strong> {data.mediator.analysis}</p>
                      <p><strong>{t('middleGround', lang)}:</strong> {data.mediator.fair_middle_ground}</p>
                      {data.mediator.compromise_options?.length > 0 && (
                        <div>
                          <strong>{t('compromiseOptions', lang)}:</strong>
                          <ul className="list-disc list-inside mt-1 space-y-1">
                            {data.mediator.compromise_options.map((opt, i) => (
                              <li key={i}>{opt}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </motion.div>

                  {/* Rewritten Clause */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="rounded-xl border-2 border-green-300 bg-green-50 p-5"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-green-600" />
                        <h3 className="font-bold text-green-800">✨ {t('rewrittenClause', lang)}</h3>
                      </div>
                      <button
                        onClick={handleCopy}
                        className="flex items-center gap-1 px-3 py-1.5 bg-green-100 hover:bg-green-200
                          rounded-lg text-green-700 text-sm font-medium transition-colors"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                        {copied ? 'Copied!' : t('copyClause', lang)}
                      </button>
                    </div>
                    <p className="text-sm text-green-900 leading-relaxed bg-green-100/50 p-4 rounded-lg border border-green-200">
                      {data.rewritten_clause}
                    </p>
                    {data.why_better && (
                      <p className="text-xs text-green-700 mt-3 italic">
                        💡 {data.why_better}
                      </p>
                    )}
                  </motion.div>
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <p>Failed to load negotiation data. Please try again.</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
