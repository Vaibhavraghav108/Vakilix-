import React from "react";
import { Sparkles } from "lucide-react";
import useAppStore from "../store/appStore";
import NegotiationPanel from "../components/NegotiationPanel";

export default function NegotiatePage() {
  const { scanResult, analysis } = useAppStore();
  const contractText = scanResult?.extracted_text || (analysis?.clauses?.length && analysis.clauses.map((c) => c.original_text).join("\n\n")) || "";
  const detectedLanguage = scanResult?.detected_language || "English";
  return (
    <div className="page-enter page-content-atmosphere" style={{ maxWidth: "800px", margin: "0 auto" }}>
      <div className="animate-fade-up" style={{ marginBottom: "32px" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            padding: "6px 14px",
            borderRadius: "999px",
            background: "var(--accent-glow)",
            border: "1px solid rgba(200, 149, 108, 0.12)",
            marginBottom: "16px",
          }}
        >
          <Sparkles style={{ width: 14, height: 14, color: "var(--accent)" }} />
          <span style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--accent)" }}>
            AI-Powered
          </span>
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "32px", fontWeight: 700, marginBottom: "10px", lineHeight: 1.2 }}>
          AI Negotiation
        </h2>
        <p style={{ fontSize: "15px", color: "var(--text-muted)", lineHeight: 1.6 }}>
          Get a professional negotiation strategy customized for your contract, powered by Gemini AI.
        </p>
      </div>
      <NegotiationPanel contractText={contractText} detectedLanguage={detectedLanguage} />
    </div>
  );
}
