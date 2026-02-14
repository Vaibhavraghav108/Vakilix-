/**
 * Vakilix++ — Document Upload Component
 * Beautiful drag-drop upload with progress feedback.
 */

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, Loader2, CheckCircle } from 'lucide-react';
import useAppStore from '../store/appStore';
import { t } from '../utils/translations';
import { formatFileSize } from '../utils/helpers';

export default function DocumentUpload({ onSuccess }) {
  const { uploadDocument, loading, uploadProgress, selectedLanguage, error, clearError } = useAppStore();
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const lang = selectedLanguage;

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFile = async (file) => {
    const ext = file.name.split('.').pop().toLowerCase();
    const allowed = ['pdf', 'png', 'jpg', 'jpeg', 'webp'];

    if (!allowed.includes(ext)) {
      alert('Please upload a PDF or image file (PDF, PNG, JPG).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      alert('File too large. Maximum size is 10MB.');
      return;
    }

    setSelectedFile(file);
    clearError();

    try {
      const data = await uploadDocument(file, lang);
      if (onSuccess) onSuccess(data);
    } catch (err) {
      console.error('Upload failed:', err);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp"
        onChange={handleInputChange}
        className="hidden"
      />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
          transition-all duration-300 ease-in-out
          ${dragActive
            ? 'border-[var(--primary)] bg-[color-mix(in_srgb,var(--primary)_8%,transparent)] scale-[1.02]'
            : 'border-[var(--border)] hover:border-[var(--primary)]/50 hover:bg-[var(--bg)]/80'
          }
          ${loading ? 'pointer-events-none' : ''}
        `}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={!loading ? handleClick : undefined}
      >
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <Loader2 className="w-12 h-12 text-primary animate-spin" />
              <div className="w-full max-w-xs">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-[var(--text-muted)]">{t('analyzing', lang)}</span>
                  <span className="text-primary font-medium">{uploadProgress}%</span>
                </div>
                <div className="w-full bg-[var(--border)] rounded-full h-2">
                  <motion.div
                    className="bg-primary h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
              {selectedFile && (
                <p className="text-sm text-[var(--text-muted)] flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  {selectedFile.name}
                </p>
              )}
            </motion.div>
          ) : uploadProgress === 100 ? (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3"
            >
              <CheckCircle className="w-12 h-12 text-success" />
              <p className="text-success font-semibold">Analysis complete!</p>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-4"
            >
              <div className={`
                w-16 h-16 rounded-full flex items-center justify-center
                ${dragActive ? 'bg-[var(--primary)] text-[var(--paper)]' : 'bg-[color-mix(in_srgb,var(--primary)_14%,transparent)] text-[var(--primary)]'}
                transition-colors duration-200
              `}>
                <Upload className="w-8 h-8" />
              </div>
              <div>
                <p className="text-lg font-medium text-[var(--text)] mb-1">
                  {t('dragDrop', lang)}
                </p>
                <p className="text-sm text-[var(--text-muted)]">
                  {t('supportedFormats', lang)}
                </p>
              </div>
              <button className="btn-primary mt-2">
                {t('uploadBtn', lang)}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Error Display */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="mt-4 p-4 bg-red-500/10 dark:bg-red-500/20 border border-red-500/30 rounded-xl flex items-start gap-3"
          >
            <X className="w-5 h-5 text-red-500 shrink-0 mt-0.5 cursor-pointer" onClick={clearError} />
            <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
