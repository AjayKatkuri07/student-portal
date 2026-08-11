import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/**
 * Wraps a route so it requires authentication.
 * If `allowedRoles` is passed, it also enforces authorization
 * (e.g. only "admin" can view the admin panel).
 */
function ProtectedRoute({ children, allowedRoles }) {
  const { isAuthenticated, authLoading, user } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <div className="page-loader">Checking session...</div>;
  }

  if (!isAuthenticated) {
    // remember where they were headed so we could redirect back after login
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}

export default ProtectedRoute;
