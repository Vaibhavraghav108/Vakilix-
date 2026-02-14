/**
 * Vakilix++ — Utility Helpers
 */

/**
 * Get risk-level CSS classes for badges and borders.
 */
export function getRiskClasses(riskLevel) {
  switch (riskLevel) {
    case 'balanced':
      return {
        badge: 'risk-badge risk-balanced',
        border: 'border-l-4 border-l-green-500',
        bg: 'bg-green-50',
        text: 'text-green-700',
        icon: '🟢',
      };
    case 'attention':
      return {
        badge: 'risk-badge risk-attention',
        border: 'border-l-4 border-l-yellow-500',
        bg: 'bg-yellow-50',
        text: 'text-yellow-700',
        icon: '🟡',
      };
    case 'high_risk':
      return {
        badge: 'risk-badge risk-high_risk',
        border: 'border-l-4 border-l-red-500',
        bg: 'bg-red-50',
        text: 'text-red-700',
        icon: '🔴',
      };
    default:
      return {
        badge: 'risk-badge risk-balanced',
        border: 'border-l-4 border-l-gray-300',
        bg: 'bg-gray-50',
        text: 'text-gray-700',
        icon: '⚪',
      };
  }
}

/**
 * Get risk color for charts.
 */
export function getRiskColor(score) {
  if (score >= 71) return '#10B981'; // green
  if (score >= 41) return '#F59E0B'; // yellow
  return '#EF4444'; // red
}

/**
 * Invert risk score for "safety" display (100 = safest).
 */
export function safetyScore(riskScore) {
  return 100 - riskScore;
}

/**
 * Format file size.
 */
export function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Truncate text with ellipsis.
 */
export function truncate(text, maxLength = 200) {
  if (!text) return '';
  return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
}

/**
 * Copy text to clipboard.
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  }
}

/**
 * Get risk label text.
 */
export function getRiskLabel(riskLevel, lang = 'en') {
  const labels = {
    en: { balanced: 'Balanced', attention: 'Attention', high_risk: 'High Risk' },
    hi: { balanced: 'संतुलित', attention: 'ध्यान दें', high_risk: 'उच्च जोखिम' },
    ta: { balanced: 'சமநிலை', attention: 'கவனம்', high_risk: 'அதிக இடர்' },
    te: { balanced: 'సమతుల్యం', attention: 'శ్రద్ధ', high_risk: 'అధిక ప్రమాదం' },
    kn: { balanced: 'ಸಮತೋಲಿತ', attention: 'ಗಮನ', high_risk: 'ಹೆಚ್ಚಿನ ಅಪಾಯ' },
  };
  return labels[lang]?.[riskLevel] || labels.en[riskLevel] || riskLevel;
}
