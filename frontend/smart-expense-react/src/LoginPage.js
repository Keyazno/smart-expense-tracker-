import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";
import { hasAnyRegisteredUsers, verifyLocalUser } from "./localAuth";

function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanedEmail = String(email || "").trim();
    const normalizedEmail = cleanedEmail.toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Enter your email and password.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      if (hasAnyRegisteredUsers()) {
        const result = await verifyLocalUser(normalizedEmail, password);
        if (!result.ok) {
          setError(
            result.reason === "not_found"
              ? "No account found for that email. Create an account first."
              : "Invalid email or password."
          );
          return;
        }
      }

      onLogin({
        _id: normalizedEmail,
        email: normalizedEmail
      });
      navigate("/", { replace: true });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="authPage">
      <div className="authShell">
        <div className="authHero">
          <div>
            <h1>Your money, always in focus.</h1>
            <p>
              Track expenses, understand your spending, and keep an eye on loans
              in one place.
            </p>
          </div>
          <div className="pill">Demo sign-in (local)</div>
        </div>

        <div className="authBox">
          <h2>Welcome back</h2>
          <p className="subtle">Sign in to your dashboard.</p>

          <form onSubmit={handleSubmit} className="stack" style={{ marginTop: 14 }}>
            <div className="field">
              <label htmlFor="loginEmail">Email</label>
              <input
                id="loginEmail"
                className="control"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="field">
              <label htmlFor="loginPassword">Password</label>
              <input
                id="loginPassword"
                className="control"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            {error ? (
              <p className="errorText" role="alert">
                {error}
              </p>
            ) : null}

            <div className="row tight">
              <button className="btn primary" type="submit" disabled={submitting} aria-busy={submitting}>
                {submitting ? "Signing in…" : "Sign in"}
              </button>
              <Link className="btn ghost" to="/register" role="button">
                Create account
              </Link>
            </div>
          </form>

          <div className="authFooter">
            Don&apos;t have an account? <Link to="/register">Register</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
