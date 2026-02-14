import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { Shield, FileSearch, Scale, Home, FileText, GitCompare, Mic, Compass, Sparkles, Languages } from "lucide-react";
import "./App.css";
import useAppStore from "./store/appStore";
import ThemeToggle from "./components/ThemeToggle";
import LanguageSelector from "./components/LanguageSelector";
import TranslateDialog from "./components/TranslateDialog";
import HomePage from "./pages/Home";
import Analysis from "./pages/Analysis";
import Comparison from "./pages/Comparison";
import AnalyzeJob from "./pages/AnalyzeJob";
import ScanPage from "./pages/ScanPage";
import NegotiatePage from "./pages/NegotiatePage";
import VoicePage from "./pages/VoicePage";
import AlternativesPage from "./pages/AlternativesPage";

function ThemeInit() {
  const setTheme = useAppStore((s) => s.setTheme);
  useEffect(() => {
    const saved = localStorage.getItem("vakilix-theme");
    const preferDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved === "dark" || saved === "light" ? saved : preferDark ? "dark" : "light";
    setTheme(initial);
  }, [setTheme]);
  return null;
}

function TabNav() {
  const location = useLocation();
  const path = location.pathname;
  const tabs = [
    { id: "/", label: "Home", icon: Home },
    { id: "/analyze-job", label: "Analyze Job", icon: Shield },
    { id: "/scan", label: "Scan", icon: FileSearch },
    { id: "/analysis", label: "Document", icon: FileText },
    { id: "/negotiate", label: "Negotiate", icon: Scale },
    { id: "/compare", label: "Compare", icon: GitCompare },
    { id: "/voice", label: "Voice", icon: Mic },
    { id: "/alternatives", label: "Alternatives", icon: Compass },
  ];
  return (
    <div className="tab-nav animate-fade-up delay-1">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = path === tab.id || (tab.id === "/analysis" && path.startsWith("/analysis"));
        return (
          <Link
            key={tab.id}
            to={tab.id}
            className={`tab-btn ${active ? "active" : ""}`}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <Icon />
            <span className="tab-label">{tab.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

function Layout({ children }) {
  const translateOpen = useAppStore((s) => s.translateOpen);
  const setTranslateOpen = useAppStore((s) => s.setTranslateOpen);
  const getTranslatableText = useAppStore((s) => s.getTranslatableText);
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative" }}>
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <header
        style={{
          padding: "40px 24px 0",
          maxWidth: "1200px",
          width: "100%",
          margin: "0 auto",
        }}
      >
        <div
          className="animate-fade-up"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "28px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ position: "relative", width: "52px", height: "52px" }}>
              <div
                style={{
                  position: "absolute",
                  inset: "-4px",
                  borderRadius: "16px",
                  border: "1px solid rgba(200, 149, 108, 0.15)",
                  background: "rgba(200, 149, 108, 0.03)",
                }}
              />
              <div
                style={{
                  position: "relative",
                  width: "52px",
                  height: "52px",
                  borderRadius: "14px",
                  background: "linear-gradient(135deg, var(--accent-dim), var(--accent), var(--accent-bright))",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 6px 24px rgba(200, 149, 108, 0.3), 0 0 60px rgba(200, 149, 108, 0.08)",
                }}
              >
                <Shield style={{ width: 24, height: 24, color: "var(--bg-deep)" }} />
              </div>
            </div>
            <div>
              <h1
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "26px",
                  fontWeight: 800,
                  color: "var(--text-primary)",
                  letterSpacing: "-0.02em",
                  lineHeight: 1,
                }}
              >
                Vakilix
              </h1>
              <p
                style={{
                  fontSize: "10px",
                  fontWeight: 600,
                  letterSpacing: "3px",
                  textTransform: "uppercase",
                  color: "var(--accent-dim)",
                  marginTop: "6px",
                }}
              >
                Migration & Contract Intelligence
              </p>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "8px 16px",
                borderRadius: "999px",
                background: "rgba(102, 187, 106, 0.06)",
                border: "1px solid rgba(102, 187, 106, 0.15)",
              }}
            >
              <div
                style={{
                  width: "7px",
                  height: "7px",
                  borderRadius: "50%",
                  background: "var(--safe)",
                  boxShadow: "0 0 12px var(--safe)",
                  animation: "pulseGlow 3s infinite",
                }}
              />
              <span style={{ fontSize: "11px", color: "var(--safe)", fontWeight: 600, letterSpacing: "0.5px" }}>
                Swarm Online
              </span>
            </div>
            <ThemeToggle />
            <LanguageSelector />
          </div>
        </div>
        <div className="divider-gradient" style={{ marginBottom: "24px" }} />
        <TabNav />
      </header>
      <main
        style={{
          flex: 1,
          maxWidth: "1200px",
          width: "100%",
          margin: "0 auto",
          padding: "36px 24px 64px",
        }}
      >
        {children}
      </main>
      <footer style={{ padding: "24px 24px 28px", textAlign: "center" }}>
        <div className="divider-gradient" style={{ marginBottom: "24px" }} />
        <p style={{ fontSize: "12px", color: "var(--text-muted)" }}>
          <Sparkles style={{ width: 13, height: 13, color: "var(--accent-dim)", verticalAlign: "middle", marginRight: "6px" }} />
          Vakilix — Powered by Google Gemini AI • No PII stored
        </p>
      </footer>
      <button
        onClick={() => setTranslateOpen(true)}
        title="Translate content"
        style={{
          position: "fixed",
          bottom: "28px",
          right: "28px",
          width: "56px",
          height: "56px",
          borderRadius: "16px",
          background: "linear-gradient(135deg, var(--accent-dim), var(--accent))",
          border: "1px solid rgba(200, 149, 108, 0.3)",
          color: "var(--bg-deep)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 8px 32px rgba(200, 149, 108, 0.3), 0 0 60px rgba(200, 149, 108, 0.06)",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          zIndex: 9990,
        }}
      >
        <Languages style={{ width: 24, height: 24 }} />
      </button>
      <TranslateDialog
        isOpen={translateOpen}
        onClose={() => setTranslateOpen(false)}
        textToTranslate={typeof getTranslatableText === "function" ? getTranslatableText() : "No content to translate."}
      />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ThemeInit />
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/analysis" element={<Analysis />} />
          <Route path="/compare" element={<Comparison />} />
          <Route path="/analyze-job" element={<AnalyzeJob />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/negotiate" element={<NegotiatePage />} />
          <Route path="/voice" element={<VoicePage />} />
          <Route path="/alternatives" element={<AlternativesPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
