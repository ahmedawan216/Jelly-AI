// src/components/auth/ProtectedRoute.jsx
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="flex items-end gap-1.5">
          <div className="w-1.5 h-6 bg-amber rounded-full animate-wave-1" />
          <div className="w-1.5 h-6 bg-amber rounded-full animate-wave-2" />
          <div className="w-1.5 h-6 bg-amber rounded-full animate-wave-3" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;

  return children;
}
