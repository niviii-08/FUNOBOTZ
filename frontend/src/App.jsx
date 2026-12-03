import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ChatProvider } from "./context/ChatContext.jsx";
import Topbar from "./components/common/Topbar.jsx";
import Notification from "./components/common/Notification.jsx";
import FloatingWidget from "./components/widget/FloatingWidget.jsx";
import LaunchPad from "./pages/LaunchPad.jsx";
import BuildStation from "./pages/BuildStation.jsx";
import RobotLab from "./pages/RobotLab.jsx";
import HelpDesk from "./pages/HelpDesk.jsx";

export default function App() {
  const [selectedKitId, setSelectedKitId] = useState(null);

  return (
    <ChatProvider>
      <BrowserRouter>
        <Topbar kitId={selectedKitId} onClearKit={() => setSelectedKitId(null)} />
        <Notification />
        <Routes>
          <Route path="/" element={<LaunchPad onSelectKit={setSelectedKitId} />} />
          <Route
            path="/build"
            element={
              selectedKitId
                ? <BuildStation kitId={selectedKitId} onClearKit={() => setSelectedKitId(null)} />
                : <Navigate to="/" replace />
            }
          />
          <Route path="/lab" element={<RobotLab kitId={selectedKitId} />} />
          <Route path="/help" element={<HelpDesk kitId={selectedKitId} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <FloatingWidget />
      </BrowserRouter>
    </ChatProvider>
  );
}
