import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import WorkspacePage from "./pages/workspace/WorkspacePage";
import ReminderLandingPage from "./pages/landing/ReminderLandingPage";
import AuthPage from "./pages/auth/AuthPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<ReminderLandingPage />} />
        <Route path="/login" element={<AuthPage />} />

        <Route path="/workspace" element={<WorkspacePage />} />

        <Route path="*" element={<Navigate replace to="/" />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;