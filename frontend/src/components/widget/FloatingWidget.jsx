import { useState, useRef } from "react";
import { useLocation } from "react-router-dom";
import KITS from "../../data/kits.js";
import { useChat } from "../../context/ChatContext.jsx";
import "./FloatingWidget.css";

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

export default function FloatingWidget() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [input, setInput] = useState("");
  const [widgetKitId, setWidgetKitId] = useState("");
  const [widgetMessages, setWidgetMessages] = useState([]);
  const [widgetLoading, setWidgetLoading] = useState(false);
  const bottomRef = useRef(null);
  const location = useLocation();
  const { kitId: globalKitId } = useChat();

  // Don't show on the build page (full chat is there already)
  if (location.pathname === "/build") return null;

  const activeKitId = widgetKitId || globalKitId;
  const kit = activeKitId ? KITS[activeKitId] : null;

  async function sendWidgetMessage(text) {
    if (!text.trim() || !activeKitId || widgetLoading) return;
    const userMsg = { role: "user", text: text.trim() };
    const newMsgs = [...widgetMessages, userMsg];
    setWidgetMessages(newMsgs);
    setInput("");
    setWidgetLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text.trim(),
          kitId: activeKitId,
          stage: "beginner",
          messages: newMsgs.map(m => ({ role: m.role, content: m.text })),
        }),
      });
      const data = await res.json();
      const reply = data.reply || data.response || "Got it!";
      setWidgetMessages(prev => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setWidgetMessages(prev => [...prev, {
        role: "assistant",
        text: "⚡ Backend not reachable. Make sure your server is running!",
      }]);
    }
    setWidgetLoading(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
  }

  return (
    <div className="fw-root">
      {/* Minimized bar */}
      {open && minimized && (
        <button className="fw-mini-bar" onClick={() => setMinimized(false)}>
          <span>{kit?.emoji || "🤖"}</span>
          <span className="fw-mini-text">Funobotz AI — {kit?.name || "Pick a kit"}</span>
          <span className="fw-online-dot" />
        </button>
      )}

      {/* Expanded panel */}
      {open && !minimized && (
        <div className="fw-panel" style={{ "--fw-color": kit?.color || "var(--neon-pink)" }}>
          {/* Panel header */}
          <div className="fw-header">
            <span className="fw-header-emoji">{kit?.emoji || "🤖"}</span>
            <div className="fw-header-info">
              <span className="fw-header-name">{kit ? `${kit.name} Guide` : "Funobotz AI"}</span>
              <span className="fw-header-status">
                <span className="fw-online-dot" /> Online
              </span>
            </div>
            <button className="fw-min-btn" onClick={() => setMinimized(true)} title="Minimize">─</button>
            <button className="fw-close-btn" onClick={() => setOpen(false)} title="Close">✕</button>
          </div>

          {/* Kit selector (if no kit chosen) */}
          {!activeKitId && (
            <div className="fw-kit-select">
              <p className="fw-kit-prompt">Which robot are you building?</p>
              <div className="fw-kit-options">
                {Object.values(KITS).map(k => (
                  <button
                    key={k.id}
                    className="fw-kit-opt"
                    style={{ "--ko-color": k.color }}
                    onClick={() => setWidgetKitId(k.id)}
                  >
                    <span>{k.emoji}</span>
                    <div>
                      <div className="fw-kit-opt-name">{k.name}</div>
                      <div className="fw-kit-opt-id">{k.id}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          {activeKitId && (
            <>
              <div className="fw-messages">
                {widgetMessages.length === 0 && (
                  <div className="fw-welcome">
                    <span>{kit?.emoji}</span>
                    <p>Hey! I'm your {kit?.name} guide. What do you need help with?</p>
                  </div>
                )}
                {widgetMessages.map((m, i) => (
                  <div key={i} className={`fw-msg fw-msg-${m.role}`}>
                    {m.role === "assistant" && (
                      <span className="fw-msg-avatar">{kit?.emoji}</span>
                    )}
                    <div className="fw-msg-bubble">{renderText(m.text)}</div>
                  </div>
                ))}
                {widgetLoading && (
                  <div className="fw-msg fw-msg-assistant">
                    <span className="fw-msg-avatar">{kit?.emoji}</span>
                    <div className="fw-msg-bubble fw-typing">
                      <span /><span /><span />
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Quick prompts */}
              <div className="fw-quick-row">
                {["Help me!", "What's next?", "It's broken 😢"].map(q => (
                  <button key={q} className="fw-quick" onClick={() => sendWidgetMessage(q)} disabled={widgetLoading}>
                    {q}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="fw-input-row">
                <input
                  className="fw-input"
                  placeholder="Ask anything…"
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && sendWidgetMessage(input)}
                  disabled={widgetLoading}
                />
                <button
                  className="fw-send"
                  onClick={() => sendWidgetMessage(input)}
                  disabled={!input.trim() || widgetLoading}
                >
                  🚀
                </button>
              </div>

              <button className="fw-switch-kit" onClick={() => setWidgetKitId("")}>
                Switch robot
              </button>
            </>
          )}
        </div>
      )}

      {/* FAB toggle button */}
      <button
        className={`fw-fab ${open ? "open" : ""}`}
        onClick={() => { setOpen(o => !o); setMinimized(false); }}
        aria-label="Toggle chat"
      >
        <span className="fw-fab-icon">{open ? "✕" : "💬"}</span>
        {!open && <span className="fw-fab-ping" />}
      </button>
    </div>
  );
}
