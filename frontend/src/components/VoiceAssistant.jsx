import React, { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Volume2, Loader, Globe } from "lucide-react";
import { api } from "../utils/api";

const VoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState(null);
  const [detectedLang, setDetectedLang] = useState("");
  const [history, setHistory] = useState([]);
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        let finalTranscript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const t = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += t;
            if (event.results[i][0].lang) setDetectedLang(event.results[i][0].lang);
          }
        }
        setTranscript(finalTranscript);
        if (finalTranscript) handleSendToGemini(finalTranscript, recognition.lang || "auto");
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognitionRef.current = recognition;
    } else {
      setError("Speech Recognition not supported. Use Chrome or Edge.");
    }
    return () => recognitionRef.current?.abort();
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) return;
    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript("");
      setResponse(null);
      setError(null);
      recognitionRef.current.lang = "";
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {}
    }
  };

  const handleSendToGemini = async (text, lang) => {
    setProcessing(true);
    setError(null);
    try {
      const data = await api.voiceRespond(text, lang || "en");
      setResponse(data);
      setDetectedLang(data.detected_language);
      setHistory((prev) => [
        ...prev,
        { user: text, assistant: data.response_text, language: data.detected_language },
      ]);
      speakText(data.response_text, data.detected_language);
    } catch (err) {
      setError("Failed to get response. Ensure backend is running.");
    } finally {
      setProcessing(false);
    }
  };

  const speakText = async (text, language) => {
    setSpeaking(true);
    try {
      const blob = await api.tts(text, "Kore");
      const audioUrl = URL.createObjectURL(blob);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => {
        setSpeaking(false);
        URL.revokeObjectURL(audioUrl);
      };
      audio.onerror = () => {
        setSpeaking(false);
        URL.revokeObjectURL(audioUrl);
        fallbackBrowserTTS(text, language);
      };
      audio.play();
    } catch (err) {
      fallbackBrowserTTS(text, language);
    }
  };

  const fallbackBrowserTTS = (text, language) => {
    if (!window.speechSynthesis) {
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const langMap = {
      Hindi: "hi-IN",
      Spanish: "es-ES",
      French: "fr-FR",
      Arabic: "ar-SA",
      Tamil: "ta-IN",
      Telugu: "te-IN",
      English: "en-US",
    };
    utterance.lang = langMap[language] || "en-US";
    utterance.rate = 0.9;
    utterance.onend = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="animate-fade-up" style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
      <div
        className="card-surface-static"
        style={{
          padding: "48px 32px",
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "300px",
            height: "300px",
            borderRadius: "50%",
            background: isListening
              ? "radial-gradient(circle, rgba(200, 149, 108, 0.1) 0%, transparent 60%)"
              : "radial-gradient(circle, rgba(200, 149, 108, 0.04) 0%, transparent 60%)",
            transition: "all 0.5s",
            pointerEvents: "none",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", marginBottom: "8px", position: "relative" }}>
          <Globe style={{ width: 16, height: 16, color: "var(--accent)" }} />
          <span
            style={{
              fontSize: "11px",
              fontWeight: 600,
              letterSpacing: "1.5px",
              textTransform: "uppercase",
              color: "var(--text-muted)",
            }}
          >
            Multilingual Voice Assistant
          </span>
        </div>
        <h2
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "26px",
            fontWeight: 700,
            color: "var(--text-primary)",
            marginBottom: "8px",
            position: "relative",
          }}
        >
          Speak in your language
        </h2>
        <p
          style={{
            fontSize: "14px",
            color: "var(--text-muted)",
            maxWidth: "400px",
            margin: "0 auto 36px",
            position: "relative",
            lineHeight: 1.6,
          }}
        >
          Ask about migration, contracts, or safety — in Hindi, Arabic, Spanish, or any language
        </p>
        <div style={{ position: "relative", width: "112px", height: "112px", margin: "0 auto" }}>
          {isListening && (
            <>
              <div
                style={{
                  position: "absolute",
                  inset: "-16px",
                  borderRadius: "50%",
                  border: "2px solid rgba(200, 149, 108, 0.2)",
                  animation: "pulseRing 2s ease-out infinite",
                }}
              />
            </>
          )}
          <button
            onClick={toggleListening}
            style={{
              width: "112px",
              height: "112px",
              borderRadius: "50%",
              border: isListening ? "2px solid var(--accent)" : "2px solid var(--border-strong)",
              background: isListening
                ? "linear-gradient(135deg, rgba(200, 149, 108, 0.15), rgba(200, 149, 108, 0.05))"
                : "linear-gradient(135deg, var(--bg-elevated), var(--bg-hover))",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.4s",
              animation: isListening ? "pulseGlow 2s infinite" : "none",
              position: "relative",
              boxShadow: isListening
                ? "0 0 40px rgba(200, 149, 108, 0.2), inset 0 1px 0 rgba(255,255,255,0.05)"
                : "var(--shadow-md), inset 0 1px 0 rgba(255,255,255,0.03)",
            }}
          >
            {processing ? (
              <Loader style={{ width: 36, height: 36, color: "var(--accent)", animation: "spin 1s linear infinite" }} />
            ) : isListening ? (
              <MicOff style={{ width: 36, height: 36, color: "var(--accent-bright)" }} />
            ) : (
              <Mic style={{ width: 36, height: 36, color: "var(--text-muted)" }} />
            )}
          </button>
        </div>
        <p
          style={{
            marginTop: "20px",
            fontSize: "14px",
            fontWeight: 500,
            color: isListening ? "var(--accent-bright)" : "var(--text-muted)",
            position: "relative",
          }}
        >
          {processing ? "Processing with Gemini..." : isListening ? "Listening... speak now" : "Tap to start speaking"}
        </p>
        {isListening && (
          <div className="waveform-container" style={{ marginTop: "24px", position: "relative" }}>
            {[...Array(7)].map((_, i) => (
              <div key={i} className="waveform-bar" />
            ))}
          </div>
        )}
        {transcript && (
          <div
            style={{
              marginTop: "28px",
              padding: "16px 20px",
              background: "var(--bg-elevated)",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--border)",
              textAlign: "left",
              position: "relative",
            }}
          >
            <span
              style={{
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "1px",
                textTransform: "uppercase",
                color: "var(--text-muted)",
                display: "block",
                marginBottom: "6px",
              }}
            >
              You said:
            </span>
            <p style={{ fontSize: "15px", color: "var(--text-primary)", fontStyle: "italic" }}>"{transcript}"</p>
          </div>
        )}
      </div>
      {response && (
        <div className="card-accent animate-fade-up" style={{ padding: "28px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Volume2 style={{ width: 16, height: 16, color: speaking ? "var(--accent-bright)" : "var(--accent)" }} />
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: 600 }}>
                Response
              </h3>
            </div>
            {detectedLang && (
              <span
                style={{
                  fontSize: "12px",
                  padding: "5px 12px",
                  borderRadius: "999px",
                  background: "var(--accent-glow)",
                  border: "1px solid rgba(200, 149, 108, 0.1)",
                  color: "var(--accent-bright)",
                  fontWeight: 600,
                }}
              >
                {detectedLang}
              </span>
            )}
          </div>
          <p style={{ fontSize: "15px", lineHeight: 1.8, color: "var(--text-secondary)" }}>
            {response.response_text}
          </p>
          <button
            onClick={() => speakText(response.response_text, detectedLang)}
            className="btn-ghost"
            style={{ marginTop: "16px" }}
          >
            <Volume2 style={{ width: 14, height: 14 }} />
            Replay Audio
          </button>
        </div>
      )}
      {history.length > 1 && (
        <div>
          <h3
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "18px",
              fontWeight: 600,
              marginBottom: "16px",
              color: "var(--text-primary)",
            }}
          >
            Conversation History
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {history.slice(0, -1).reverse().map((item, i) => (
              <div key={i} className="card-surface-static" style={{ padding: "18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <span
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                      color: "var(--text-muted)",
                    }}
                  >
                    You
                  </span>
                  <span
                    style={{
                      fontSize: "11px",
                      padding: "2px 8px",
                      borderRadius: "999px",
                      background: "var(--accent-glow)",
                      color: "var(--accent-dim)",
                    }}
                  >
                    {item.language}
                  </span>
                </div>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", fontStyle: "italic", marginBottom: "10px" }}>
                  "{item.user}"
                </p>
                <p style={{ fontSize: "13px", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                  {item.assistant}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
      {error && (
        <div
          className="card-danger"
          style={{ padding: "16px", display: "flex", alignItems: "center", gap: "12px" }}
        >
          <Mic style={{ width: 18, height: 18, color: "var(--danger)", flexShrink: 0 }} />
          <span style={{ fontSize: "14px", color: "var(--danger)" }}>{error}</span>
        </div>
      )}
    </div>
  );
};

export default VoiceAssistant;
