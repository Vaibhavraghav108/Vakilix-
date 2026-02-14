import React from "react";
import { useNavigate } from "react-router-dom";
import { FileSearch, Scale, ArrowRight } from "lucide-react";
import ContractScanner from "../components/ContractScanner";
import useAppStore from "../store/appStore";

export default function ScanPage() {
  const navigate = useNavigate();
  const { scanResult, setScanResult } = useAppStore();

  return (
    <div className="page-enter page-content-atmosphere" style={{ maxWidth: "700px", margin: "0 auto" }}>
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
          <FileSearch style={{ width: 14, height: 14, color: "var(--accent)" }} />
          <span style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--accent)" }}>
            Gemini Vision OCR
          </span>
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "32px", fontWeight: 700, marginBottom: "10px", lineHeight: 1.2 }}>
          Contract Scanner
        </h2>
        <p style={{ fontSize: "15px", color: "var(--text-muted)", lineHeight: 1.6 }}>
          Upload a photo of any contract — handwritten or printed, in any language. Gemini Vision will analyze it instantly.
        </p>
      </div>
      <ContractScanner onScanComplete={setScanResult} />
      {scanResult && (
        <div style={{ marginTop: "24px" }}>
          <button className="btn-primary" style={{ maxWidth: "320px" }} onClick={() => navigate("/negotiate")}>
            <Scale style={{ width: 18, height: 18 }} />
            Negotiate This Contract
            <ArrowRight style={{ width: 18, height: 18 }} />
          </button>
        </div>
      )}
    </div>
  );
}
