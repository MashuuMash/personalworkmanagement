import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import WorkspacePage from "./pages/workspace/WorkspacePage";
import ReminderLandingPage from "./pages/landing/ReminderLandingPage";
import AuthPage from "./pages/auth/AuthPage";
import HomePage from "./pages/auth/HomePage";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Auth flow */}
        <Route path="/" element={<AuthPage />} />
        <Route path="/home" element={<HomePage />} />

        {/* Reminder app */}
        <Route path="/reminder" element={<ReminderLandingPage />} />

        {/* Workspace system */}
        <Route path="/workspace" element={<WorkspacePage />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate replace to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;