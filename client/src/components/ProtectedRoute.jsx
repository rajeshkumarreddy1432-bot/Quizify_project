import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Wraps pages that require authentication (and optionally admin privileges).
export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <div className="container page-section">
        <div className="card">Loading your QUIZIFY session...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
