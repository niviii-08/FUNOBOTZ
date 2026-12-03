import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Topbar.css";

export default function Topbar({ kitId, onClearKit }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const nav = [
    { to: "/", label: "🚀 Launch", exact: true },
    { to: "/build", label: "🔨 Build Station", disabled: !kitId },
    { to: "/lab", label: "🔬 Robot Lab" },
    { to: "/help", label: "💡 Help Desk" },
  ];

  return (
    <header className="topbar">
      <div className="topbar-inner">
        {/* Logo */}
        <NavLink to="/" className="topbar-logo" onClick={() => { onClearKit?.(); }}>
          <div className="topbar-logo-icon">⚙️</div>
          <div className="topbar-logo-text">
            <span className="topbar-logo-brand">Funobotz</span>
            <span className="topbar-logo-sub">AI Learning Platform</span>
          </div>
        </NavLink>

        {/* Nav */}
        <nav className={`topbar-nav ${menuOpen ? "open" : ""}`}>
          {nav.map(item => (
            item.disabled ? (
              <span key={item.to} className="topbar-nav-link disabled" title="Enter a Kit ID first">
                {item.label}
              </span>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) => `topbar-nav-link ${isActive ? "active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </NavLink>
            )
          ))}
        </nav>

        {/* Right side */}
        <div className="topbar-right">
          {kitId && (
            <div className="topbar-kit-chip">
              <span className="topbar-kit-dot" />
              <span>{kitId}</span>
              <button className="topbar-kit-clear" onClick={onClearKit} title="Change kit">✕</button>
            </div>
          )}
          <button
            className="topbar-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>
    </header>
  );
}
