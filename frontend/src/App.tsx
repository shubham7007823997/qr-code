import { Navigate, Route, Routes } from "react-router-dom";
import { AdminDashboard } from "./pages/AdminDashboard";
import { LoginPage } from "./pages/LoginPage";
import { VehiclePublicPage } from "./pages/VehiclePublicPage";

export const App = () => (
  <Routes>
    <Route path="/" element={<Navigate to="/login" replace />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/admin" element={<AdminDashboard />} />
    <Route path="/vehicle/:id" element={<VehiclePublicPage />} />
  </Routes>
);
