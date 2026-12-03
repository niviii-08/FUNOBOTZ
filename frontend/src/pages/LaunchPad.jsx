import { useState } from "react";
import { useNavigate } from "react-router-dom";
import KITS from "../data/kits.js";
import "./LaunchPad.css";

const ABILITY_CARDS = [
  { icon: "💬", title: "Text Chat", color: "var(--neon-cyan)", desc: "Ask your robot guide anything in plain English!" },
  { icon: "🎤", title: "Voice Mode", color: "var(--neon-pink)", desc: "Hands too messy? Go hands-free and just talk!" },
  { icon: "📸", title: "Photo Scan", color: "var(--neon-yellow)", desc: "Snap your build and get instant visual feedback!" },
  { icon: "🗺️", title: "Progress Map", color: "var(--neon-green)", desc: "Your stage map lights up as you crush each step." },
  { icon: "🔧", title: "Smart Fix", color: "var(--neon-orange)", desc: "Stuck? AI diagnoses your exact problem in seconds." },
  { icon: "🎨", title: "Deco Mode", color: "var(--neon-purple)", desc: "Finished? Customize and make it totally yours!" },
];

// Learning flow stages from PDF Section 4
const FLOW_STAGES = [
  { icon: "👋", label: "Introduction", desc: "Meet the robot & story" },
  { icon: "🔍", label: "Parts ID", desc: "Identify all components" },
  { icon: "✂️", label: "Cutting", desc: "Cut paper templates" },
  { icon: "📄", label: "Assembly", desc: "Fold & build body" },
  { icon: "⚙️", label: "Mechanism", desc: "Attach moving parts" },
  { icon: "⚡", label: "Circuit", desc: "Wire the electronics" },
  { icon: "🔘", label: "Sensors", desc: "Connect buttons & sensors" },
  { icon: "🚀", label: "Testing", desc: "Test & verify!" },
  { icon: "🔧", label: "Troubleshoot", desc: "Debug any issues" },
  { icon: "🎨", label: "Decorate", desc: "Express creativity" },
  { icon: "🏆", label: "Story End", desc: "Mission complete!" },
  { icon: "🔬", label: "Explore", desc: "Advanced experiments" },
];

export default function LaunchPad({ onSelectKit }) {
  const [inputId, setInputId] = useState("");
  const [error, setError] = useState("");
  const [hovered, setHovered] = useState(null);
  const navigate = useNavigate();

  function handleLaunch(id) {
    const kit = KITS[id.toUpperCase().trim()];
    if (!kit) {
      setError("No match! Try: QK101 · TK201 · HT301 · HX401");
      return;
    }
    setError("");
    onSelectKit(kit.id);
    navigate("/build");
  }

  return (
    <div className="launchpad">
      {/* ── BACKGROUND PARTICLES ─── */}
      <div className="lp-bg-layer" aria-hidden>
        {Array.from({ length: 24 }).map((_, i) => (
          <div key={i} className="lp-particle" style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 6}s`,
            animationDuration: `${3 + Math.random() * 4}s`,
            width: `${4 + Math.random() * 8}px`,
            height: `${4 + Math.random() * 8}px`,
          }} />
        ))}
        <div className="lp-grid-overlay" />
      </div>

      {/* ── HERO ─── */}
      <section className="lp-hero">
        <div className="lp-hero-content">
          <div className="lp-brand-badge">
            <span className="lp-brand-dot" />
            <span>Funobotz AI Learning Platform</span>
          </div>

          <h1 className="lp-hero-title">
            Build Real Robots.<br />
            <span className="lp-gradient-text">Learn Real Science.</span>
          </h1>

          <p className="lp-hero-desc">
            Paper robotics kits + AI guide. Drop your Kit ID and get a personal mentor 
            for every wire, fold, and "wait, it moved!" moment.
          </p>

          {/* ── KIT ID ENTRY (PDF Section 5) ─── */}
          <div className="lp-id-entry">
            <div className="lp-id-label">Enter Your Kit ID</div>
            <div className="lp-id-row">
              <div className="lp-id-input-wrap">
                <span className="lp-id-icon">🤖</span>
                <input
                  className="lp-id-input"
                  placeholder="e.g. QK101"
                  value={inputId}
                  onChange={e => setInputId(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key === "Enter" && handleLaunch(inputId)}
                  maxLength={5}
                  aria-label="Enter Kit ID"
                />
                {inputId && (
                  <button className="lp-id-clear" onClick={() => setInputId("")}>✕</button>
                )}
              </div>
              <button className="lp-launch-btn" onClick={() => handleLaunch(inputId)}>
                <span>Launch</span>
                <span className="lp-launch-arrow">→</span>
              </button>
            </div>
            {error && (
              <div className="lp-error">
                <span>⚠️</span> {error}
              </div>
            )}
            <div className="lp-id-hint">
              Found on your kit box label · 5 characters · e.g. QK101
            </div>
          </div>

          {/* ── QUICK KIT CHIPS ─── */}
          <div className="lp-chips-row">
            <span className="lp-chips-label">Or pick your robot:</span>
            <div className="lp-chips">
              {Object.values(KITS).map(k => (
                <button
                  key={k.id}
                  className="lp-chip"
                  style={{ "--chip-c": k.color }}
                  onClick={() => handleLaunch(k.id)}
                >
                  <span>{k.emoji}</span>
                  <span>{k.name}</span>
                  <span className="lp-chip-id">{k.id}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── HERO VISUAL ─── */}
        <div className="lp-hero-visual">
          <div className="lp-orbit-system">
            <div className="lp-orbit lp-orbit-1">
              {Object.values(KITS).slice(0, 2).map((k, i) => (
                <div key={k.id} className={`lp-orbit-node lp-node-${i}`}
                  style={{ "--nc": k.color }}
                  onClick={() => handleLaunch(k.id)}
                  title={`${k.name} — ${k.id}`}
                >
                  <span>{k.emoji}</span>
                  <div className="lp-orbit-tooltip">{k.name}<br /><small>{k.id}</small></div>
                </div>
              ))}
            </div>
            <div className="lp-orbit lp-orbit-2">
              {Object.values(KITS).slice(2).map((k, i) => (
                <div key={k.id} className={`lp-orbit-node lp-node-outer-${i}`}
                  style={{ "--nc": k.color }}
                  onClick={() => handleLaunch(k.id)}
                  title={`${k.name} — ${k.id}`}
                >
                  <span>{k.emoji}</span>
                  <div className="lp-orbit-tooltip">{k.name}<br /><small>{k.id}</small></div>
                </div>
              ))}
            </div>
            <div className="lp-orbit-hub">
              <div className="lp-hub-ring" />
              <div className="lp-hub-core">⚙️</div>
              <div className="lp-hub-pulse" />
            </div>
          </div>
        </div>
      </section>

      {/* ── KITS SECTION (PDF Section 2) ─── */}
      <section className="lp-kits-section">
        <div className="lp-section-head">
          <div className="lp-section-tag">🤖 4 Unique Kits</div>
          <h2 className="lp-section-title">Choose Your Robot Adventure</h2>
          <p className="lp-section-sub">Each kit teaches different STEM concepts through story-driven building experiences.</p>
        </div>
        <div className="lp-kit-grid">
          {Object.values(KITS).map((kit) => (
            <button
              key={kit.id}
              className={`lp-kit-card ${hovered === kit.id ? "lp-kit-hovered" : ""}`}
              style={{ "--kc": kit.color }}
              onMouseEnter={() => setHovered(kit.id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => handleLaunch(kit.id)}
            >
              <div className="lp-kit-top">
                <div className="lp-kit-emoji-wrap">
                  <span className="lp-kit-emoji">{kit.emoji}</span>
                </div>
                <div className="lp-kit-header">
                  <span className="lp-kit-name">{kit.name}</span>
                  <span className="lp-kit-level-badge" style={{ color: kit.color }}>
                    {kit.level === "Beginner" ? "🟢" : "🟣"} {kit.level}
                  </span>
                </div>
              </div>
              <div className="lp-kit-id-tag">{kit.id}</div>
              <p className="lp-kit-tagline">{kit.tagline}</p>
              <p className="lp-kit-story">{kit.story}</p>
              <div className="lp-kit-concepts">
                {kit.learningConcepts.slice(0, 3).map(c => (
                  <span key={c} className="lp-concept-chip">{c}</span>
                ))}
              </div>
              <div className="lp-kit-footer">
                <span>🔧 {kit.components.length} components</span>
                <span>📋 {kit.stages.length} stages</span>
              </div>
              <div className="lp-kit-cta-bar" style={{ background: kit.color }}>
                Start Building {kit.emoji} →
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ── LEARNING FLOW (PDF Section 4) ─── */}
      <section className="lp-flow-section">
        <div className="lp-section-head">
          <div className="lp-section-tag">📚 12-Stage Learning Flow</div>
          <h2 className="lp-section-title">How the AI Guides You</h2>
          <p className="lp-section-sub">Your AI mentor tracks exactly where you are and adjusts its guidance at every stage.</p>
        </div>
        <div className="lp-flow-track">
          {FLOW_STAGES.map((s, i) => (
            <div key={s.label} className="lp-flow-step">
              <div className="lp-flow-num">{String(i + 1).padStart(2, "0")}</div>
              <div className="lp-flow-icon">{s.icon}</div>
              <div className="lp-flow-label">{s.label}</div>
              <div className="lp-flow-desc">{s.desc}</div>
              {i < FLOW_STAGES.length - 1 && <div className="lp-flow-arrow">↓</div>}
            </div>
          ))}
        </div>
      </section>

      {/* ── AI ABILITIES ─── */}
      <section className="lp-abilities-section">
        <div className="lp-section-head">
          <div className="lp-section-tag">✨ AI Superpowers</div>
          <h2 className="lp-section-title">What Your Guide Can Do</h2>
        </div>
        <div className="lp-abilities-grid">
          {ABILITY_CARDS.map((card) => (
            <div key={card.title} className="lp-ability-card" style={{ "--ac": card.color }}>
              <div className="lp-ability-icon">{card.icon}</div>
              <h3 className="lp-ability-title">{card.title}</h3>
              <p className="lp-ability-desc">{card.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── DESIGN THINKING (PDF Section 1) ─── */}
      <section className="lp-dt-section">
        <div className="lp-section-head">
          <div className="lp-section-tag">🧠 Design Thinking Approach</div>
          <h2 className="lp-section-title">How Funobotz Teaches</h2>
        </div>
        <div className="lp-dt-steps">
          {[
            { icon: "👁️", title: "Observe", desc: "Spot the problem Quacky, Tiko, Hoot, or Hexi faces" },
            { icon: "💡", title: "Imagine", desc: "Think of solutions and how circuits or mechanisms could work" },
            { icon: "🏗️", title: "Create", desc: "Build the prototype using paper and electronic components" },
            { icon: "🧪", title: "Test", desc: "Flip the switch! Does it move, glow, or spin?" },
            { icon: "🔄", title: "Improve", desc: "Fix issues, balance, and make it even better" },
          ].map((s, i) => (
            <div key={s.title} className="lp-dt-step">
              <div className="lp-dt-icon">{s.icon}</div>
              <h3 className="lp-dt-title">{s.title}</h3>
              <p className="lp-dt-desc">{s.desc}</p>
              {i < 4 && <div className="lp-dt-arrow">→</div>}
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ─── */}
      <section className="lp-steps-section">
        <div className="lp-section-head">
          <h2 className="lp-section-title">How It Works 🎯</h2>
        </div>
        <div className="lp-steps-row">
          {[
            { num: "01", icon: "📦", title: "Unbox", desc: "Spread all parts on a flat surface — motor, battery, wires, paper." },
            { num: "02", icon: "🔑", title: "Enter Kit ID", desc: "Type the 5-char code from your box. We lock on to your exact robot." },
            { num: "03", icon: "💬", title: "Chat & Build", desc: "Ask questions by text, voice, or send a build photo. We handle all three!" },
            { num: "04", icon: "🎉", title: "It Moves!", desc: "Hit the switch. Watch the magic. Then decorate and make it yours!" },
          ].map((s, i) => (
            <div key={s.num} className="lp-how-step">
              <div className="lp-how-num">{s.num}</div>
              <div className="lp-how-icon">{s.icon}</div>
              <h3 className="lp-how-title">{s.title}</h3>
              <p className="lp-how-desc">{s.desc}</p>
              {i < 3 && <div className="lp-how-connector">→</div>}
            </div>
          ))}
        </div>
      </section>

      {/* ── BOTTOM CTA ─── */}
      <section className="lp-cta-section">
        <div className="lp-cta-box">
          <span className="lp-cta-emoji">🚀</span>
          <h2 className="lp-cta-title">Ready to Build Something Awesome?</h2>
          <p className="lp-cta-desc">Grab your kit, enter the ID, and let your robot guide lead the way!</p>
          <div className="lp-cta-actions">
            <button className="lp-cta-primary" onClick={() => document.querySelector(".lp-id-input")?.focus()}>
              🎯 Enter Kit ID
            </button>
            <a href="/lab" className="lp-cta-secondary">🔬 Explore the Lab</a>
          </div>
        </div>
      </section>

      <footer className="lp-footer">
        <p>© 2025 Funobotz · Making STEM Simple, Fun & Accessible for Every Child 🌍</p>
      </footer>
    </div>
  );
}
