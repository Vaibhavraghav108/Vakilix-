import React from "react";
import { Compass } from "lucide-react";
import useAppStore from "../store/appStore";
import RecommendationsPanel from "../components/RecommendationsPanel";

export default function AlternativesPage() {
  const { swarmJobResult } = useAppStore();
  const analysisData = swarmJobResult
    ? {
        origin: swarmJobResult.formData?.origin,
        destination: swarmJobResult.formData?.destination,
        job_description: swarmJobResult.formData?.job_description,
        salary: swarmJobResult.formData?.salary,
        legal_risk: swarmJobResult.result?.legal_risk,
      }
    : null;
  return (
    <div className="page-enter page-content-atmosphere" style={{ maxWidth: "900px", margin: "0 auto" }}>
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
          <Compass style={{ width: 14, height: 14, color: "var(--accent)" }} />
          <span style={{ fontSize: "11px", fontWeight: 600, letterSpacing: "1.5px", textTransform: "uppercase", color: "var(--accent)" }}>
            Smart Discovery
          </span>
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: "32px", fontWeight: 700, marginBottom: "10px", lineHeight: 1.2 }}>
          Better Alternatives
        </h2>
        <p style={{ fontSize: "15px", color: "var(--text-muted)", lineHeight: 1.6 }}>
          Discover safer destinations with better wages and stronger legal protections for migrants.
        </p>
      </div>
      <RecommendationsPanel analysisData={analysisData} />
    </div>
  );
}
