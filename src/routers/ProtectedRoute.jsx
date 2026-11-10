import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isLoggedIn, role, authLoading } = useAuth();

  if (authLoading) return <div className="customer-loading">Đang tải...</div>;
  if (!isLoggedIn) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    if (role === "ADMIN") {
      return <Navigate to="/admin" replace />;
    }
    if (role === "STAFF") {
      return <Navigate to="/staff" replace />;
    }
    if (role === "CUSTOMER") {
      return <Navigate to="/" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
