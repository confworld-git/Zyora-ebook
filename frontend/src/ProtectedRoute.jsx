
import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import axios from "axios";

const ProtectedRoute = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    let active = true;

    const verifyAdmin = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/admin/verify`,
          {
            withCredentials: true,
          }
        );

        if (active) {
          setIsAuthenticated(response.data.success === true);
        }
      } catch (error) {
        console.error(
          "Admin Verification Error:",
          error.response?.data || error.message
        );

        if (active) {
          setIsAuthenticated(false);
        }
      }
    };

    verifyAdmin();

    return () => {
      active = false;
    };
  }, []);

  if (isAuthenticated === null) {
    return <div>Verifying admin session...</div>;
  }

  return isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace />
  );
};

export default ProtectedRoute;
