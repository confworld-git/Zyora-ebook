import "./Login.css";
import Antigravity from "./Antigravity.jsx";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import adminApi from "../utils/adminApi.js";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.border = "0";
    return () => {
      document.body.style.border = "";
    };
  }, []);

  const handleSubmit = async (e) => {
  e.preventDefault();

  setSubmitting(true);
  setLoginError("");

  try {
    const formData = new FormData(e.currentTarget);
    const email = formData.get("email");
    const password = formData.get("password");
    const response = await adminApi.post("/api/admin/login", {
      email,
      password,
    });
    if (response.data.success) {
      const verifyResponse = await adminApi.get("/api/admin/verify");
      if (verifyResponse.data.success) {
        navigate("/dashboard");
      }
    }
  } catch (error) {
    console.error("Admin Login Error:", error);

    setLoginError(
      error.response?.data?.message ||
        "Unable to login. Please check your connection and try again."
    );
  } finally {
    setSubmitting(false);
  }
};

  return (
    <main className="login-page">
      <div className="login-background" aria-hidden="true">
        <Antigravity
          count={1000}
          colors={["#ff4a12", "#ffc400", "#f7a5bc"]}
          colorMode="radial"
          particleSize={1.1}
          opacity={0.75}
          interactive={true}
          clickBurst={true}
        />
      </div>

      <div className="login-content">
        <div className="login-layout">
          <section className="login-intro" aria-labelledby="login-welcome">
            <h1 id="login-welcome">
              The Zyora Ebook
              <br />
              Administration
            </h1>
            <p className="login-intro-copy">
              Catalogue, readers and royalties, kept in order.
            </p>
          </section>

          <section className="login-card" aria-labelledby="login-title">
            <div className="login-card-heading">
              <h2 id="login-title">Sign in</h2>
              <p>Enter your email and password to continue.</p>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              <label className="login-field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                />
              </label>

              <div className="login-field">
                <label htmlFor="login-password">Password</label>
                <span className="login-password-control">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    className="login-password-toggle"
                    type="button"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </span>
              </div>

              <button
                className="login-submit"
                type="submit"
                disabled={submitting}
              >
                {submitting ? "Signing in…" : "Sign in"}
                {!submitting && <span aria-hidden="true">→</span>}
              </button>
              {loginError && (
                <p className="login-notice login-notice-error" role="alert">
                  {loginError}
                </p>
              )}
            </form>
          </section>
        </div>
      </div>
    </main>
  );
};

export default Login;
