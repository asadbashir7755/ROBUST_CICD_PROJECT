import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { UserContext } from "../Context/UserContext";
import { Spin } from "antd";

const ProtectedRoute = () => {
  const { user, loading } = useContext(UserContext);

  if (loading) {
    return (
      <div style={{ minHeight: "80vh", display: "flex", justifyContent: "center", alignItems: "center" }}>
        <Spin size="large" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Only allow admins to access these routes
  if (user.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
