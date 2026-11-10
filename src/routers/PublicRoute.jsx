import { Navigate } from "react-router-dom";
import { useAuth } from "../context/authContext";

const PublicRoute = ({ children }) => {
  const { isLoggedIn, role, authLoading } = useAuth();
  if (authLoading) return <div className="customer-loading">Đang tải...</div>;
  if (isLoggedIn) {
    if (role === "ADMIN") {
      return <Navigate to="/admin" replace />;
    }
    if (role === "STAFF") return <Navigate to="/staff" replace />;
    if (role === "CUSTOMER") {
      return <Navigate to="/" replace />;
    }
  }
  return children;
};
export default PublicRoute;
