import React from "react";
import { Mic } from "lucide-react";
import VoiceAssistant from "../components/VoiceAssistant";

export default function VoicePage() {
  return (
    <div className="page-enter page-content-atmosphere" style={{ maxWidth: "600px", margin: "0 auto" }}>
      <div className="animate-fade-up" style={{ marginBottom: "32px", textAlign: "center" }}>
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
          <Mic style={{ width: 14, height: 14, color: "var(--accent)" }} />
          <span style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--accent)" }}>
            Multilingual
          </span>
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "32px", fontWeight: 700, marginBottom: "10px", lineHeight: 1.2 }}>
          Voice Assistant
        </h2>
        <p style={{ fontSize: "15px", color: "var(--text-muted)", lineHeight: 1.6 }}>
          Speak in Hindi, Arabic, Spanish — or any language. Gemini responds in the same language.
        </p>
      </div>
      <VoiceAssistant />
    </div>
  );
}
