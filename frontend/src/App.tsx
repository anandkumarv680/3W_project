import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Navbar } from "./components/Navbar";
import { BottomNavigation } from "./components/BottomNavigation";
import { Signup } from "./pages/Signup";
import { VerifyOTP } from "./pages/VerifyOTP";
import { Login } from "./pages/Login";
import { SocialFeed } from "./pages/SocialFeed";
import { Profile } from "./pages/Profile";
import { useAuth } from "./context/AuthContext";

import "./styles/global.css";
import "./App.css";

export default function App() {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div className="route-loader">
        <div className="spinner spinner-lg" />
      </div>
    );
  }

  return (
    <div className="app-shell">
      {user && <Navbar />}

      <main className="app-main">
        <Routes>
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/feed"
            element={
              <ProtectedRoute>
                <SocialFeed />
              </ProtectedRoute>
            }
          />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/feed" replace />} />
        </Routes>
      </main>

      {user && <BottomNavigation />}
    </div>
  );
}
