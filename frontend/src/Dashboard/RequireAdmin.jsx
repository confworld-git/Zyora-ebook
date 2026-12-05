import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import adminApi from "../utils/adminApi.js";

const RequireAdmin = ({ children }) => {
  const [status, setStatus] = useState("checking");
  const location = useLocation();

  useEffect(() => {
    let active = true;

    adminApi
      .get("/auth/session")
      .then(() => {
        if (active) setStatus("authenticated");
      })
      .catch((error) => {
        if (active) {
          setStatus(
            error.response?.status === 401 ? "unauthenticated" : "error",
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  if (status === "checking") {
    return (
      <main className="admin-auth-state" role="status">
        Verifying admin session…
      </main>
    );
  }

  if (status === "unauthenticated") {
    return <Navigate to="/Login" replace state={{ from: location }} />;
  }

  if (status === "error") {
    return (
      <main className="admin-auth-state" role="alert">
        <p>Unable to verify your admin session. Check your connection and retry.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Retry
        </button>
      </main>
    );
  }

  return children;
};

export default RequireAdmin;
