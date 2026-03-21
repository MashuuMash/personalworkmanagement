import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import WorkspacePage from "./pages/workspace/WorkspacePage";
import ReminderLandingPage from "./pages/landing/ReminderLandingPage";
import AuthPage from "./pages/auth/AuthPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Landing and auth flow */}
        <Route path="/" element={<ReminderLandingPage />} />
        <Route path="/login" element={<AuthPage />} />

        {/* Workspace system */}
        <Route path="/workspace" element={<WorkspacePage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate replace to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;