import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import KITS from "../data/kits.js";
import { useChat } from "../context/ChatContext.jsx";
import StageBanner from "../components/chat/StageBanner.jsx";
import "./BuildStation.css";

// PDF Section 4 — Learning Stages
const LEARNING_STAGES = [
  { id: 1, label: "Introduction", icon: "👋", tone: "Exciting & welcoming" },
  { id: 2, label: "Parts ID", icon: "🔍", tone: "Simple & educational" },
  { id: 3, label: "Cutting", icon: "✂️", tone: "Supportive & careful" },
  { id: 4, label: "Assembly", icon: "📄", tone: "Patient & step-by-step" },
  { id: 5, label: "Mechanism", icon: "⚙️", tone: "Interactive & encouraging" },
  { id: 6, label: "Circuit", icon: "⚡", tone: "Clear & technical-friendly" },
  { id: 7, label: "Sensors", icon: "🔘", tone: "Logical & easy" },
  { id: 8, label: "Testing", icon: "🚀", tone: "Calm & problem-solving" },
  { id: 9, label: "Troubleshoot", icon: "🔧", tone: "Encouraging & motivating" },
  { id: 10, label: "Decorate", icon: "🎨", tone: "Fun & positive" },
  { id: 11, label: "Story End", icon: "🏆", tone: "Energetic & rewarding" },
  { id: 12, label: "Explore", icon: "🔬", tone: "Inspirational & exploratory" },
];

function renderText(text) {
  return text.split("\n").map((line, j, arr) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <span key={j}>
        {parts.map((part, k) =>
          part.startsWith("**") && part.endsWith("**")
            ? <strong key={k}>{part.slice(2, -2)}</strong>
            : <span key={k}>{part}</span>
        )}
        {j < arr.length - 1 && <br />}
      </span>
    );
  });
}

// Quick prompts per kit (PDF Section 3 — Common Student Questions)
const QUICK_PROMPTS = {
  QK101: ["🦆 Start building!", "❌ Not moving", "⚡ Circuit help", "🔋 Battery issue", "✅ It's working!", "🎨 Decorate tips"],
  TK201: ["🦂 Start building!", "❌ Claws stuck", "🧵 Thread help", "🔘 Button issue", "✅ Claws moving!", "🎨 Decorate tips"],
  HT301: ["🦉 Start building!", "❌ No glow", "💡 LED leg help", "⚡ Tape circuit", "✅ Eyes glowing!", "🎨 Decorate tips"],
  HX401: ["🌀 Start building!", "❌ Wobbling", "⚖️ Balance help", "🌀 Won't spin", "✅ Spinning!", "🎨 Decorate tips"],
};

export default function BuildStation({ kitId, onClearKit }) {
  const navigate = useNavigate();
  const kit = KITS[kitId];
  const {
    setKit, sendMessage, messages, isTyping, buildStage, completedStages,
    errorsEncountered, confidenceLevel, setBuildStage, completeStage
  } = useChat();

  useEffect(() => {
    if (kitId && kit) {
      setKit(kitId, kit);
    }
  }, [kitId, kit, setKit]);

  const [input, setInput] = useState("");
  const [panelTab, setPanelTab] = useState("journey");
  const [pendingImage, setPendingImage] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [showProgress, setShowProgress] = useState(false);

  const bottomRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const lastWasVoice = useRef(false);


  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    setVoiceSupported(true);
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = false;
    rec.lang = "en-US";
    rec.onresult = e => {
      const t = Array.from(e.results).map(r => r[0].transcript).join(" ").trim();
      if (t) { setIsListening(false); lastWasVoice.current = true; handleSendRef.current(t); }
    };
    rec.onerror = () => setIsListening(false);
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function speakText(text) {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const plain = text.replace(/\*\*/g, "").replace(/[^\x00-\x7F]/g, "").trim();
    const utt = new SpeechSynthesisUtterance(plain);
    utt.rate = 0.95;
    const voices = window.speechSynthesis.getVoices();
    const v = voices.find(v => v.lang === "en-US");
    if (v) utt.voice = v;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend = () => { setIsSpeaking(false); lastWasVoice.current = false; };
    utt.onerror = () => { setIsSpeaking(false); lastWasVoice.current = false; };
    window.speechSynthesis.speak(utt);
  }

  function toggleVoice() {
    if (!recognitionRef.current) return;
    if (isListening) { recognitionRef.current.stop(); setIsListening(false); return; }
    if (isSpeaking) { window.speechSynthesis.cancel(); setIsSpeaking(false); return; }
    recognitionRef.current.start();
    setIsListening(true);
  }

  const handleSend = useCallback(async (text) => {
    if (!text?.trim() && !pendingImage) return;
    const img = pendingImage;
    setPendingImage(null);
    setInput("");
    const reply = await sendMessage(
      text?.trim() || "",
      img?.base64 || null,
      img?.mimeType || null,
      img?.previewUrl || null
    );
    if (reply && lastWasVoice.current) speakText(reply);
  }, [pendingImage, sendMessage]);

  const handleSendRef = useRef(null);
  useEffect(() => {
    handleSendRef.current = handleSend;
  }, [handleSend]);

  function handleImageSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = evt => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_DIM = 800;
        let width = img.width;
        let height = img.height;
        if (width > height && width > MAX_DIM) {
          height *= MAX_DIM / width;
          width = MAX_DIM;
        } else if (height > MAX_DIM) {
          width *= MAX_DIM / height;
          height = MAX_DIM;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL(file.type || "image/jpeg", 0.8);
        const base64 = dataUrl.split(",")[1];
        setPendingImage({ base64, mimeType: file.type || "image/jpeg", previewUrl: dataUrl });
      };
      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  // Advance learning stage manually
  function advanceLearningStage() {
    if (buildStage < 12) {
      completeStage(buildStage);
    }
  }

  if (!kit) return <div className="bs-error">Kit not found. <button onClick={() => navigate("/")}>Go Home</button></div>;

  const quickPrompts = QUICK_PROMPTS[kitId] || [];
  const currentLearningStage = LEARNING_STAGES[Math.min(buildStage - 1, LEARNING_STAGES.length - 1)];
  const progressPercent = Math.round((completedStages.length / 12) * 100);
  const confidenceColor = confidenceLevel === "high" ? "#39FF14" : confidenceLevel === "low" ? "#FF1744" : "#00F5FF";

  return (
    <div className="bs-wrap">
      {/* ── SIDEBAR ──────────────────────────────── */}
      <aside className="bs-sidebar">
        {/* Kit header */}
        <div className="bs-kit-header" style={{ borderBottomColor: kit.color + "44" }}>
          <div className="bs-kit-emoji-wrap" style={{ background: kit.color + "22", borderColor: kit.color + "44" }}>
            <span className="bs-kit-emoji">{kit.emoji}</span>
          </div>
          <div className="bs-kit-info">
            <div className="bs-kit-name">{kit.name}</div>
            <div className="bs-kit-id" style={{ color: kit.color }}>{kit.id} · {kit.level}</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="bs-progress-wrap">
          <div className="bs-progress-bar-row">
            <span className="bs-progress-label">Mission Progress</span>
            <span className="bs-progress-pct" style={{ color: kit.color }}>{progressPercent}%</span>
          </div>
          <div className="bs-progress-track">
            <div className="bs-progress-fill" style={{ width: `${progressPercent}%`, background: kit.color }} />
          </div>
          <div className="bs-progress-meta">
            <span>🔥 Stage {buildStage}/12</span>
            <span style={{ color: confidenceColor }}>
              {confidenceLevel === "high" ? "💪 Confident!" : confidenceLevel === "low" ? "🤔 Needs help" : "✨ On track"}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="bs-tabs">
          {[
            { id: "journey", icon: "🗺️", label: "Journey" },
            { id: "parts", icon: "🔧", label: "Parts" },
            { id: "troubleshoot", icon: "🚨", label: "Fix It" },
            { id: "tips", icon: "💡", label: "Tips" },
          ].map(tab => (
            <button
              key={tab.id}
              className={`bs-tab-btn ${panelTab === tab.id ? "active" : ""}`}
              style={panelTab === tab.id ? { borderBottomColor: kit.color, color: kit.color } : {}}
              onClick={() => setPanelTab(tab.id)}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        <div className="bs-panel-content">
          {/* JOURNEY — learning stages from PDF Section 4 */}
          {panelTab === "journey" && (
            <div className="bs-journey">
              <div className="bs-journey-header">
                <span className="bs-current-stage-tag" style={{ borderColor: kit.color + "44", color: kit.color }}>
                  Now: {currentLearningStage.icon} {currentLearningStage.label}
                </span>
              </div>
              <div className="bs-stages-list">
                {kit.stages.map((s, i) => {
                  const stageNum = i + 1;
                  const isDone = completedStages.includes(stageNum);
                  const isCurrent = stageNum === Math.min(buildStage, kit.stages.length);
                  return (
                    <div key={i} className={`bs-stage-item ${isDone ? "done" : isCurrent ? "active" : "pending"}`}>
                      <div className="bs-stage-dot" style={isCurrent ? { background: kit.color, boxShadow: `0 0 8px ${kit.color}` } : isDone ? { background: "#39FF14" } : {}}>
                        {isDone ? "✓" : isCurrent ? "●" : stageNum}
                      </div>
                      <span className="bs-stage-text">{s}</span>
                    </div>
                  );
                })}
              </div>
              <button className="bs-advance-btn" onClick={advanceLearningStage} style={{ borderColor: kit.color, color: kit.color }}>
                ✓ Mark Stage Done →
              </button>
            </div>
          )}

          {/* PARTS */}
          {panelTab === "parts" && (
            <div className="bs-parts">
              <p className="bs-panel-intro">Tap any part to ask about it!</p>
              {kit.components.map(c => (
                <button key={c} className="bs-part-btn" onClick={() => handleSend(`What is the ${c} and what does it do?`)}>
                  <span className="bs-part-dot" style={{ background: kit.color }} />
                  <span className="bs-part-name">{c}</span>
                  <span className="bs-part-ask">Ask →</span>
                </button>
              ))}
              <p className="bs-panel-section-title" style={{ marginTop: 16 }}>Learning Concepts</p>
              <div className="bs-concepts-list">
                {kit.learningConcepts.map(c => (
                  <span key={c} className="bs-concept-tag">{c}</span>
                ))}
              </div>
            </div>
          )}

          {/* TROUBLESHOOT — PDF Section 3F */}
          {panelTab === "troubleshoot" && (
            <div className="bs-troubleshoot">
              <p className="bs-panel-intro">Tap a problem to get instant help!</p>
              {kit.troubleshooting.map((t, i) => (
                <button key={i} className="bs-trouble-item" onClick={() => handleSend(t.problem)}>
                  <div className="bs-trouble-problem">🔴 {t.problem}</div>
                  <div className="bs-trouble-reason">Reason: {t.reason}</div>
                </button>
              ))}
              {errorsEncountered.length > 0 && (
                <div className="bs-errors-encountered">
                  <p className="bs-panel-section-title">Recent Issues Logged</p>
                  {errorsEncountered.slice(-3).map((e, i) => (
                    <div key={i} className="bs-error-entry">⚠️ {e}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TIPS */}
          {panelTab === "tips" && (
            <div className="bs-tips">
              <p className="bs-panel-intro">Quick actions — tap to ask!</p>
              {[
                { icon: "📷", label: "Check my build photo", msg: "I'm sending a photo of my current build. Can you check if it looks correct?" },
                { icon: "❓", label: "What's the next step?", msg: "I'm ready for the next step! What should I do now?" },
                { icon: "🤔", label: "I'm confused", msg: "I'm confused about what to do. Please explain more simply." },
                { icon: "🔴", label: "Something's not working", msg: "Something isn't working — can you help me debug?" },
                { icon: "🌟", label: "I finished this stage!", msg: "I just finished this stage! What should I check before moving on?" },
                { icon: "💡", label: "Explain this to me simply", msg: "Can you explain what I just did and why it's important?" },
              ].map(tip => (
                <button key={tip.label} className="bs-tip-btn" onClick={() => handleSend(tip.msg)}>
                  <span className="bs-tip-icon">{tip.icon}</span>
                  <span>{tip.label}</span>
                </button>
              ))}

              <p className="bs-panel-section-title" style={{ marginTop: 16 }}>The Robot Story</p>
              <div className="bs-story-card" style={{ borderColor: kit.color + "33" }}>
                <span className="bs-story-emoji">{kit.emoji}</span>
                <p className="bs-story-text">{kit.story}</p>
              </div>
            </div>
          )}
        </div>

        <button className="bs-back-btn" onClick={() => { onClearKit(); navigate("/"); }}>
          ← Change Robot
        </button>
      </aside>

      {/* ── CHAT MAIN ──────────────────────────────── */}
      <main className="bs-chat-main">
        {/* Chat header */}
        <div className="bs-chat-header" style={{ borderBottomColor: kit.color + "22" }}>
          <div className="bs-chat-header-left">
            <span className="bs-chat-kit-emoji">{kit.emoji}</span>
            <div>
              <div className="bs-chat-title">Building <strong>{kit.name}</strong></div>
              <div className="bs-chat-stage" style={{ color: kit.color }}>
                {currentLearningStage.icon} Stage {buildStage}: {currentLearningStage.label}
                <span className="bs-chat-stage-tone"> · {currentLearningStage.tone}</span>
              </div>
            </div>
          </div>
          <div className="bs-chat-header-right">
            {voiceSupported && (
              <button
                className={`bs-voice-chip ${isListening ? "listening" : ""} ${isSpeaking ? "speaking" : ""}`}
                onClick={toggleVoice}
                title={isListening ? "Stop listening" : "Start voice input"}
              >
                {isListening ? "🔴 Listening…" : isSpeaking ? "💬 Speaking…" : "🎤 Voice"}
              </button>
            )}
            <button
              className="bs-progress-toggle"
              onClick={() => setShowProgress(!showProgress)}
              title="Toggle progress view"
            >
              {showProgress ? "✕" : "📊"}
            </button>
          </div>
        </div>

        {/* Progress overlay */}
        {showProgress && (
          <div className="bs-progress-overlay">
            <div className="bs-po-title">📊 Your Learning Progress</div>
            <div className="bs-po-stats">
              <div className="bs-po-stat">
                <div className="bs-po-num" style={{ color: kit.color }}>{completedStages.length}</div>
                <div className="bs-po-label">Stages Done</div>
              </div>
              <div className="bs-po-stat">
                <div className="bs-po-num" style={{ color: "#FF3CAC" }}>{messages.filter(m => m.role === "user").length}</div>
                <div className="bs-po-label">Questions Asked</div>
              </div>
              <div className="bs-po-stat">
                <div className="bs-po-num" style={{ color: confidenceColor }}>
                  {confidenceLevel === "high" ? "High" : confidenceLevel === "low" ? "Low" : "Good"}
                </div>
                <div className="bs-po-label">Confidence</div>
              </div>
              <div className="bs-po-stat">
                <div className="bs-po-num" style={{ color: "#FFEC00" }}>{errorsEncountered.length}</div>
                <div className="bs-po-label">Issues Logged</div>
              </div>
            </div>
            <div className="bs-po-stages">
              {LEARNING_STAGES.map(s => (
                <div key={s.id} className={`bs-po-stage ${completedStages.includes(s.id) ? "done" : s.id === buildStage ? "current" : ""}`}
                  style={s.id === buildStage ? { borderColor: kit.color, color: kit.color } : {}}>
                  {completedStages.includes(s.id) ? "✓" : s.icon} {s.label}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="bs-messages">
          {messages.length === 0 && (
            <div className="bs-empty">
              <span className="bs-empty-emoji">{kit.emoji}</span>
              <h2 className="bs-empty-title">Hey! I'm your {kit.name} Guide! 👋</h2>
              <p className="bs-empty-story">{kit.story}</p>
              <div className="bs-empty-info">
                <div className="bs-empty-info-item">
                  <span>🔧</span> <span>{kit.components.length} components</span>
                </div>
                <div className="bs-empty-info-item">
                  <span>📋</span> <span>{kit.stages.length} build stages</span>
                </div>
                <div className="bs-empty-info-item">
                  <span>🎯</span> <span>{kit.level} difficulty</span>
                </div>
              </div>
              <button className="bs-start-btn" style={{ background: kit.color }} onClick={() => handleSend("Hi! I'm ready to start building! Can you tell me about the mission and what I need to do first?")}>
                👋 Start My Adventure!
              </button>
            </div>
          )}

          {messages.map((m, i) => (
            <div key={m.id || i} className={`bs-msg bs-msg-${m.role}`}>
              {m.role === "assistant" && (
                <div className="bs-avatar" style={{ borderColor: kit.color + "55", background: kit.color + "15" }}>
                  {kit.emoji}
                </div>
              )}
              <div className={`bs-bubble ${m.role === "assistant" ? "bs-bubble-bot" : "bs-bubble-user"}`}
                style={m.role === "assistant" ? { borderColor: kit.color + "33", boxShadow: `0 2px 12px ${kit.color}18` } : {}}>
                {m.imagePreview && <img src={m.imagePreview} alt="Build" className="bs-img-preview" />}
                {m.text && <div className="bs-bubble-text">{renderText(m.text)}</div>}
                <div className="bs-bubble-meta">
                  {m.source && m.source !== "ai" && (
                    <span className="bs-source-tag">{m.source === "groq" || m.source === "gemini" ? "🤖 AI" : "⚡ Quick"}</span>
                  )}
                  <span className="bs-time">{new Date(m.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              </div>
              {m.role === "user" && (
                <div className="bs-user-avatar">👤</div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="bs-msg bs-msg-assistant">
              <div className="bs-avatar" style={{ borderColor: kit.color + "55", background: kit.color + "15" }}>
                {kit.emoji}
              </div>
              <div className="bs-bubble bs-bubble-bot bs-typing-bubble" style={{ borderColor: kit.color + "33" }}>
                <span className="bs-dot" /><span className="bs-dot" /><span className="bs-dot" />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <StageBanner kitColor={kit.color} />

        {/* Quick prompts */}
        <div className="bs-quick-row">
          {quickPrompts.map(q => (
            <button key={q} className="bs-quick-btn" onClick={() => handleSend(q)} disabled={isTyping}
              style={{ "--qc": kit.color }}>
              {q}
            </button>
          ))}
        </div>

        {/* Image pending preview */}
        {pendingImage && (
          <div className="bs-img-pending">
            <img src={pendingImage.previewUrl} alt="Ready" />
            <span>📷 Photo ready to send</span>
            <button className="bs-img-remove" onClick={() => setPendingImage(null)}>✕</button>
          </div>
        )}

        {/* Input row */}
        <div className="bs-input-area">
          <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleImageSelect} />
          <div className="bs-input-row">
            <button className="bs-icon-btn" onClick={() => fileInputRef.current?.click()} title="Upload photo" disabled={isTyping}>
              📷
            </button>
            {voiceSupported && (
              <button
                className={`bs-icon-btn ${isListening ? "bs-icon-btn--active" : ""}`}
                onClick={toggleVoice}
                title="Voice input"
                disabled={isTyping && !isListening && !isSpeaking}
              >
                {isListening ? "🔴" : isSpeaking ? "💬" : "🎤"}
              </button>
            )}
            <input
              className="bs-input"
              placeholder={isListening ? "Listening… 🎤" : `Ask about ${kit.name}…`}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend(input)}
              disabled={isTyping}
            />
            <button
              className="bs-send-btn"
              style={{ background: kit.color }}
              onClick={() => handleSend(input)}
              disabled={isTyping || (!input.trim() && !pendingImage)}
            >
              🚀
            </button>
          </div>
          <p className="bs-input-hint">Enter to send · 📷 photos · 🎤 voice</p>
        </div>
      </main>
    </div>
  );
}
