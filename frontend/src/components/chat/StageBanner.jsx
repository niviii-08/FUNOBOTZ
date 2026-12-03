import { useChat } from "../../context/ChatContext.jsx";
import "./StageBanner.css";

export default function StageBanner({ kitColor }) {
  const { stageSuggestion, setStage, dismissStageSuggestion } = useChat();
  if (!stageSuggestion) return null;

  return (
    <div className="stage-banner animate-slide-up" style={{ "--sb-color": kitColor || "var(--neon-cyan)" }}>
      <span className="sb-icon">🚀</span>
      <div className="sb-content">
        <p className="sb-title">Level Up Unlocked!</p>
        <p className="sb-msg">{stageSuggestion.message}</p>
      </div>
      <div className="sb-btns">
        <button className="sb-accept" onClick={() => setStage(stageSuggestion.nextStage)}>
          Yes! Level Up 🌟
        </button>
        <button className="sb-dismiss" onClick={dismissStageSuggestion}>
          Not yet
        </button>
      </div>
      <button className="sb-close" onClick={dismissStageSuggestion}>✕</button>
    </div>
  );
}
