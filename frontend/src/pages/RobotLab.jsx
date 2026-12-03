import { useState } from "react";
import { useNavigate } from "react-router-dom";
import KITS from "../data/kits.js";
import "./RobotLab.css";

const TABS = [
  { id: "overview", icon: "🤖", label: "Overview" },
  { id: "steps", icon: "📋", label: "Build Steps" },
  { id: "parts", icon: "🔧", label: "Components" },
  { id: "concepts", icon: "🧠", label: "Concepts" },
  { id: "troubleshoot", icon: "🚨", label: "Fix It" },
];

const SEV_COLOR = { critical: "#FF1744", high: "#FF6D00", medium: "#FFEC00", low: "#39FF14" };
const SEV_LABEL = { critical: "🚨 Critical", high: "🔴 High", medium: "🟡 Medium", low: "🟢 Low" };

const TROUBLESHOOT_SEV = {
  QK101: ["high", "medium", "critical", "low", "medium", "low", "low"],
  TK201: ["high", "medium", "high", "low", "medium"],
  HT301: ["high", "medium", "medium", "critical", "medium"],
  HX401: ["high", "high", "medium", "critical", "high"],
};

export default function RobotLab({ kitId }) {
  // If a kit is selected (via Kit ID entry), lock to that kit; otherwise default to QK101
  const lockedToKit = !!kitId;
  const [activeKit, setActiveKit] = useState(kitId || "QK101");
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedTrouble, setExpandedTrouble] = useState(null);
  const navigate = useNavigate();

  const kit = KITS[activeKit];
  const sevList = TROUBLESHOOT_SEV[activeKit] || [];

  return (
    <div className="lab-page">
      {/* Header */}
      <div className="lab-header">
        <div className="lab-header-inner">
          <div className="lab-section-tag">🔬 Robot Knowledge Base</div>
          <h1 className="lab-title">The Robot <span className="shimmer-text">Lab</span></h1>
          {lockedToKit ? (
            <p className="lab-subtitle">
              Showing details for your kit: <strong style={{ color: kit.color }}>{kit.emoji} {kit.name} ({activeKit})</strong>
            </p>
          ) : (
            <p className="lab-subtitle">Every detail about every kit — parts, steps, concepts, and fixes.</p>
          )}
        </div>
      </div>

      <div className="lab-layout">
        {/* Kit selector sidebar — shown always but highlights active kit */}
        <aside className="lab-sidebar">
          <div className="lab-sidebar-title">
            {lockedToKit ? "Your Kit" : "Select Robot"}
          </div>
          {Object.values(KITS).map(k => (
            <button
              key={k.id}
              className={`lab-kit-btn ${activeKit === k.id ? "active" : ""} ${lockedToKit && k.id !== activeKit ? "lab-kit-btn--dimmed" : ""}`}
              style={{ "--kc": k.color }}
              onClick={() => !lockedToKit && setActiveKit(k.id)}
              title={lockedToKit && k.id !== activeKit ? "Enter a different Kit ID on the home page to switch kits" : ""}
            >
              <span className="lab-kit-btn-emoji">{k.emoji}</span>
              <div className="lab-kit-btn-info">
                <span className="lab-kit-btn-name">{k.name}</span>
                <span className="lab-kit-btn-id">{k.id}</span>
              </div>
              <span className="lab-kit-btn-level" style={{ color: k.color }}>
                {k.level === "Beginner" ? "🟢" : "🟣"}
              </span>
              {lockedToKit && k.id === activeKit && (
                <span style={{ fontSize: "10px", color: k.color, marginLeft: 4 }}>✓ YOUR KIT</span>
              )}
            </button>
          ))}

          <div className="lab-sidebar-divider" />

          {lockedToKit ? (
            <>
              <button className="lab-build-btn" style={{ background: kit.color }} onClick={() => navigate("/build")}>
                {kit.emoji} Continue Building →
              </button>
              <button
                className="lab-build-btn"
                style={{ background: "transparent", border: `1px solid ${kit.color}55`, color: kit.color, marginTop: 8 }}
                onClick={() => navigate("/")}
              >
                ← Change Kit
              </button>
            </>
          ) : (
            <button className="lab-build-btn" style={{ background: kit.color }} onClick={() => navigate("/")}>
              {kit.emoji} Start Building →
            </button>
          )}
        </aside>

        {/* Main content */}
        <div className="lab-main">
          {/* Kit hero */}
          <div className="lab-kit-hero" style={{ "--kc": kit.color }}>
            <div className="lab-kit-hero-glow" style={{ background: kit.color }} />
            <div className="lab-kit-hero-left">
              <div className="lab-kit-hero-emoji">{kit.emoji}</div>
              <div>
                <h2 className="lab-kit-hero-name">{kit.name}</h2>
                <div className="lab-kit-hero-meta">
                  <span className="lab-badge" style={{ color: kit.color, borderColor: kit.color + "44" }}>
                    {kit.id}
                  </span>
                  <span className="lab-badge">
                    {kit.level === "Beginner" ? "🟢" : "🟣"} {kit.level}
                  </span>
                  <span className="lab-badge">🔧 {kit.components.length} parts</span>
                  <span className="lab-badge">📋 {kit.stages.length} stages</span>
                </div>
                <p className="lab-kit-hero-tagline">{kit.tagline}</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="lab-tabs">
            {TABS.map(tab => (
              <button
                key={tab.id}
                className={`lab-tab ${activeTab === tab.id ? "active" : ""}`}
                style={activeTab === tab.id ? { borderBottomColor: kit.color, color: kit.color } : {}}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <div className="lab-content">
            {/* OVERVIEW */}
            {activeTab === "overview" && (
              <div className="lab-overview">
                <div className="lab-overview-grid">
                  <div className="lab-info-card">
                    <h3 className="lab-info-title">📖 Learning Focus</h3>
                    <p className="lab-info-text">{kit.tagline}</p>
                    <p className="lab-info-sub" style={{ marginTop: 8 }}>
                      This kit teaches students through hands-on building — connecting real circuits,
                      attaching motors, and testing their creation step by step.
                    </p>
                  </div>
                  <div className="lab-info-card">
                    <h3 className="lab-info-title">🌟 The Mission Story</h3>
                    <p className="lab-info-text">{kit.story}</p>
                    <p className="lab-info-sub" style={{ marginTop: 8 }}>
                      Story-based learning keeps students emotionally engaged throughout the build.
                    </p>
                  </div>
                  <div className="lab-info-card">
                    <h3 className="lab-info-title">🎯 Skills Developed</h3>
                    <div className="lab-skills-list">
                      {kit.learningConcepts.map(c => (
                        <span key={c} className="lab-skill-tag" style={{ borderColor: kit.color + "44", color: kit.color }}>
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="lab-info-card">
                    <h3 className="lab-info-title">📋 Build Stages</h3>
                    <div className="lab-stages-overview">
                      {kit.stages.map((s, i) => (
                        <div key={i} className="lab-stage-overview-item">
                          <span className="lab-stage-num" style={{ background: kit.color + "22", color: kit.color }}>
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* BUILD STEPS */}
            {activeTab === "steps" && (
              <div className="lab-steps">
                <p className="lab-section-desc">
                  Follow these {kit.buildSteps.length} stages in order. The AI guide will help you through each one!
                </p>
                {kit.buildSteps.map((step, i) => (
                  <div key={i} className="lab-step-card" style={{ "--kc": kit.color }}>
                    <div className="lab-step-num" style={{ background: kit.color, color: "#fff" }}>
                      {String(step.stage).padStart(2, "0")}
                    </div>
                    <div className="lab-step-body">
                      <h3 className="lab-step-title">{step.title}</h3>
                      <p className="lab-step-desc">{step.activity}</p>
                    </div>
                    <div className="lab-step-icon">
                      {kit.stages[i] ? kit.stages[i].split(" ").pop() : "📌"}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* COMPONENTS */}
            {activeTab === "parts" && (
              <div className="lab-parts">
                <p className="lab-section-desc">
                  These are all the components in your {kit.name} kit. Tap any to learn what it does!
                </p>
                <div className="lab-parts-grid">
                  {kit.components.map((c, i) => (
                    <div key={c} className="lab-part-card">
                      <div className="lab-part-num" style={{ color: kit.color }}>#{String(i + 1).padStart(2, "0")}</div>
                      <div className="lab-part-icon" style={{ background: kit.color + "15", color: kit.color }}>
                        {i === 0 ? "⚙️" : i === 1 ? "🔋" : i === 2 ? "🔘" : i === 3 ? "🧵" : i === 4 ? "📄" : "🔌"}
                      </div>
                      <h3 className="lab-part-name">{c}</h3>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* CONCEPTS */}
            {activeTab === "concepts" && (
              <div className="lab-concepts">
                <p className="lab-section-desc">
                  These are the STEM concepts you'll learn while building {kit.name}.
                </p>
                <div className="lab-concepts-grid">
                  {kit.learningConcepts.map((c, i) => (
                    <div key={c} className="lab-concept-card">
                      <div className="lab-concept-icon" style={{ background: kit.color + "15" }}>
                        {["⚡", "🔄", "🔋", "🔘", "🚀", "💡", "🤖"][i % 7]}
                      </div>
                      <h3 className="lab-concept-name" style={{ color: kit.color }}>{c}</h3>
                      <p className="lab-concept-desc">
                        {c === "Battery polarity" && "Batteries have a + and - side. Connecting them wrong stops electricity from flowing."}
                        {c === "Circuit completion" && "Electricity needs a complete loop from battery + through components and back to -."}
                        {c === "Motor rotation" && "When electricity flows through a motor, it creates a magnetic field that spins the axle."}
                        {c === "ON/OFF control" && "A switch opens or closes the circuit — like a door that lets electricity through or blocks it."}
                        {c === "Movement systems" && "Motors convert electrical energy into physical movement via rotating axles and wheels."}
                        {c === "Cause and effect" && "Every action in a circuit has a reaction. Flip the switch → motor spins → wheels move!"}
                        {c === "Basic robotics flow" && "Build the body → connect the circuit → test it → troubleshoot → improve!"}
                        {c === "LED polarity (long leg = positive)" && "LEDs only light up in one direction. Long leg = positive (+). Short leg = negative (-)."}
                        {c === "Circuit flow" && "Electricity flows from positive terminal, through components, to negative terminal."}
                        {c === "Thread mechanism design" && "A string tied to a motor spool creates mechanical movement — the thread pulls connected parts."}
                        {c === "Rotational motion" && "Spinning objects need proper balance to rotate smoothly without wobbling."}
                        {!["Battery polarity","Circuit completion","Motor rotation","ON/OFF control","Movement systems","Cause and effect","Basic robotics flow","LED polarity (long leg = positive)","Circuit flow","Thread mechanism design","Rotational motion"].includes(c) && "A key concept you'll master by building this robot!"}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="lab-common-q">
                  <h3 className="lab-section-subtitle">💬 Common Student Questions</h3>
                  <div className="lab-q-list">
                    {kit.commonQuestions.map((q, i) => (
                      <div key={i} className="lab-q-item">
                        <span className="lab-q-icon">❓</span>
                        <span className="lab-q-text">"{q}"</span>
                      </div>
                    ))}
                  </div>
                  <p className="lab-q-note">These are handled automatically by the AI chatbot guide!</p>
                </div>
              </div>
            )}

            {/* TROUBLESHOOT */}
            {activeTab === "troubleshoot" && (
              <div className="lab-troubleshoot">
                <p className="lab-section-desc">
                  Common problems and their solutions for the {kit.name} kit.
                </p>
                {kit.troubleshooting.map((t, i) => {
                  const sev = sevList[i] || "medium";
                  return (
                    <div
                      key={i}
                      className={`lab-trouble-card ${expandedTrouble === i ? "expanded" : ""}`}
                      style={{ "--sc": SEV_COLOR[sev] }}
                      onClick={() => setExpandedTrouble(expandedTrouble === i ? null : i)}
                    >
                      <div className="lab-trouble-header">
                        <div className="lab-trouble-left">
                          <span className="lab-trouble-sev" style={{ color: SEV_COLOR[sev], background: SEV_COLOR[sev] + "18", borderColor: SEV_COLOR[sev] + "44" }}>
                            {SEV_LABEL[sev]}
                          </span>
                          <h3 className="lab-trouble-title">{t.problem}</h3>
                        </div>
                        <span className="lab-trouble-toggle">{expandedTrouble === i ? "▲" : "▼"}</span>
                      </div>
                      {expandedTrouble === i && (
                        <div className="lab-trouble-body">
                          <div className="lab-trouble-reason">
                            <span className="lab-trouble-label">Why it happens:</span>
                            <span>{t.reason}</span>
                          </div>
                          <div className="lab-trouble-fix">
                            <span className="lab-trouble-label">Bot response:</span>
                            <span className="lab-trouble-fix-text">"{t.fix}"</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                <div className="lab-bot-behavior">
                  <h3 className="lab-section-subtitle">🤖 How the AI Guides Through Issues</h3>
                  <div className="lab-bot-rules">
                    {[
                      { icon: "❓", rule: "Asks diagnostic questions instead of giving direct answers" },
                      { icon: "🐢", rule: "Gives one instruction at a time — never overloads with info" },
                      { icon: "💪", rule: "Encourages retrying — 'Let's try again together!'" },
                      { icon: "🌟", rule: "Celebrates every small win during troubleshooting" },
                      { icon: "😊", rule: "Never blames the student when mistakes happen" },
                      { icon: "📖", rule: `Uses story context: 'Let's help ${kit.name} together!'` },
                    ].map(r => (
                      <div key={r.rule} className="lab-bot-rule">
                        <span>{r.icon}</span>
                        <span>{r.rule}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
