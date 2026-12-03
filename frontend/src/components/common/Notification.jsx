import { useChat } from "../../context/ChatContext.jsx";
import "./Notification.css";

export default function Notification() {
  const { notification, clearNotification } = useChat();
  if (!notification) return null;

  const icons = { success: "✅", error: "⚠️", info: "💡" };

  return (
    <div className={`nova-notif nova-notif-${notification.type || "info"} animate-slide-up`}>
      <span className="nova-notif-icon">{icons[notification.type] || "💡"}</span>
      <span className="nova-notif-text">{notification.message}</span>
      <button className="nova-notif-close" onClick={clearNotification}>✕</button>
    </div>
  );
}
