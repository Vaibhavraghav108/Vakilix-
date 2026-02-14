import React, { useState } from "react";
import { Shield, Coins, MapPin, AlertTriangle, Info } from "lucide-react";
import { api } from "../utils/api";
import useAppStore from "../store/appStore";
import JobForm from "../components/JobForm";
import SwarmRiskMeter from "../components/SwarmRiskMeter";
import AgentCard from "../components/AgentCard";

export default function AnalyzeJob() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState(null);
  const setSwarmJobResult = useAppStore((s) => s.setSwarmJobResult);

  const analyzeOffer = async (data) => {
    setLoading(true);
    setError(null);
    setResult(null);
    setFormData(data);
    try {
      const dataRes = await api.analyzeMigration(data);
      setResult(dataRes);
      setSwarmJobResult({ formData: data, result: dataRes });
    } catch (err) {
      setError("Failed to connect. Ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-enter page-content-atmosphere" style={{ display: "grid", gridTemplateColumns: "1fr", gap: "32px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 5fr) minmax(0, 7fr)", gap: "32px" }} className="responsive-grid">
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <JobForm onSubmit={analyzeOffer} isLoading={loading} />
          {error && (
            <div className="card-danger animate-fade-up" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 18px" }}>
              <AlertTriangle style={{ width: 16, height: 16, color: "var(--danger)", flexShrink: 0 }} />
              <span style={{ fontSize: "14px", color: "var(--danger)" }}>{error}</span>
            </div>
          )}
          <div className="card-surface-static animate-fade-up delay-2" style={{ padding: "28px" }}>
            <h3 style={{ fontFamily: "var(--font-display)", fontSize: "17px", fontWeight: 700, color: "var(--text-primary)", display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
              <div style={{ width: "32px", height: "32px", borderRadius: "8px", background: "var(--accent-glow)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Info style={{ width: 16, height: 16, color: "var(--accent)" }} />
              </div>
              How Swarm Intelligence Works
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {[
                { color: "var(--accent)", label: "Legal Guardian", desc: "checks vs Emigration Acts & Labor Laws" },
                { color: "var(--warning)", label: "Economist", desc: "calculates PPP-adjusted real value" },
                { color: "var(--safe)", label: "Settler", desc: "scans for hidden fines & lifestyle risks" },
              ].map((agent, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "12px",
                    padding: "10px 14px",
                    borderRadius: "var(--radius-sm)",
                    background: "rgba(255, 255, 255, 0.015)",
                    border: "1px solid rgba(255, 255, 255, 0.03)",
                  }}
                >
                  <div style={{ width: "8px", height: "8px", borderRadius: "50%", background: agent.color, marginTop: "6px", flexShrink: 0, boxShadow: `0 0 8px ${agent.color}` }} />
                  <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                    <strong style={{ color: "var(--text-primary)", fontWeight: 600 }}>{agent.label}</strong> {agent.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div>
          {!result && !loading && (
            <div
              style={{
                height: "100%",
                minHeight: "500px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                border: "1px dashed var(--border-strong)",
                borderRadius: "var(--radius-xl)",
                background: "radial-gradient(ellipse at center, rgba(200, 149, 108, 0.03) 0%, var(--bg-surface) 60%)",
              }}
            >
              <div
                style={{
                  width: "72px",
                  height: "72px",
                  borderRadius: "20px",
                  background: "linear-gradient(135deg, var(--bg-card), var(--bg-elevated))",
                  border: "1px solid var(--border)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "20px",
                }}
              >
                <Shield style={{ width: 30, height: 30, color: "var(--text-muted)" }} />
              </div>
              <p style={{ fontSize: "18px", color: "var(--text-muted)", fontFamily: "var(--font-display)", fontWeight: 600, marginBottom: "8px" }}>
                Awaiting job offer data
              </p>
              <p style={{ fontSize: "13px", color: "var(--text-muted)", opacity: 0.7 }}>
                Fill the form or click Demo to get started
              </p>
            </div>
          )}
          {loading && (
            <div
              style={{
                minHeight: "500px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "var(--radius-xl)",
                background: "radial-gradient(ellipse at center, rgba(200, 149, 108, 0.04) 0%, var(--bg-surface) 60%)",
                border: "1px solid var(--border)",
              }}
            >
              <div style={{ position: "relative", width: "88px", height: "88px", marginBottom: "28px" }}>
                <div style={{ position: "absolute", inset: 0, border: "3px solid transparent", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
                <Shield style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 26, height: 26, color: "var(--accent)" }} />
              </div>
              <p style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: 700, color: "var(--text-primary)", marginBottom: "8px" }}>
                Swarm Intelligence Active
              </p>
              <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>Consulting Legal, Economic, and Social databases...</p>
            </div>
          )}
          {result && (
            <div className="animate-fade-up" style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "20px" }}>
                <SwarmRiskMeter riskScore={result.legal_risk} />
                <div
                  style={{
                    background: "linear-gradient(135deg, var(--accent-dim), var(--accent), var(--accent-bright))",
                    borderRadius: "var(--radius-md)",
                    padding: "28px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    position: "relative",
                    overflow: "hidden",
                    boxShadow: "0 12px 40px rgba(200, 149, 108, 0.25), 0 0 80px rgba(200, 149, 108, 0.06)",
                  }}
                >
                  <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "2.5px", textTransform: "uppercase", color: "rgba(0,0,0,0.45)", marginBottom: "10px" }}>
                    Swarm Consensus
                  </p>
                  <p style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 700, lineHeight: 1.5, color: "var(--bg-deep)" }}>
                    {result.final_advice}
                  </p>
                </div>
              </div>
              <div className="result-grid">
                <AgentCard title="Economic Analysis" icon={Coins} variant={result.economic_verdict?.toLowerCase().includes("poverty") ? "warning" : "default"}>
                  <p style={{ fontWeight: 500, color: "var(--text-primary)", lineHeight: 1.7 }}>{result.economic_verdict}</p>
                </AgentCard>
                <AgentCard title="Living Conditions" icon={MapPin}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {Object.entries(result.living_conditions || {}).map(([key, value]) => (
                      <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "10px", borderBottom: "1px solid var(--border)" }}>
                        <span style={{ color: "var(--text-muted)", fontSize: "13px" }}>{key}</span>
                        <span style={{ color: "var(--text-primary)", fontSize: "13px", fontWeight: 500, textAlign: "right", maxWidth: "60%" }}>{value || "N/A"}</span>
                      </div>
                    ))}
                  </div>
                </AgentCard>
                <AgentCard title="Hidden Costs" icon={AlertTriangle} variant="danger">
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {result.hidden_costs?.map((cost, i) => (
                      <li key={i} style={{ display: "flex", gap: "8px", fontSize: "14px" }}>
                        <span style={{ color: "var(--danger)", flexShrink: 0 }}>⬤</span>
                        {cost}
                      </li>
                    ))}
                    {(!result.hidden_costs || result.hidden_costs.length === 0) && <li style={{ fontSize: "14px" }}>None detected.</li>}
                  </ul>
                </AgentCard>
                <AgentCard title="Culture Shocks" icon={Info}>
                  <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
                    {result.culture_shocks?.map((shock, i) => (
                      <li key={i} style={{ display: "flex", gap: "8px", fontSize: "14px" }}>
                        <span style={{ color: "var(--accent)", flexShrink: 0 }}>→</span>
                        {shock}
                      </li>
                    ))}
                    {(!result.culture_shocks || result.culture_shocks.length === 0) && <li style={{ fontSize: "14px" }}>None detected.</li>}
                  </ul>
                </AgentCard>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
