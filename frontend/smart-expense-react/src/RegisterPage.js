import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Auth.css";
import { registerLocalUser } from "./localAuth";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();

    const cleanedEmail = String(email || "").trim();

    if (!cleanedEmail || !password || !confirmPassword) {
      setError("Fill in all fields.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Use at least 8 characters.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await registerLocalUser(cleanedEmail, password);
      navigate("/login", { replace: true });
    } catch (e) {
      setError(e?.message || "Could not register. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="authPage">
      <div className="authShell">
          <div className="authHero">
            <div>
              <h1>Start tracking in minutes.</h1>
              <p>
                Create an account to keep your dashboard consistent across
                sessions on this device.
              </p>
            </div>
          <div className="pill">Demo register (local)</div>
          </div>

        <div className="authBox">
          <h2>Create account</h2>
          <p className="subtle">Register to continue.</p>

          <form onSubmit={handleRegister} className="stack" style={{ marginTop: 14 }}>
            <div className="field">
              <label htmlFor="registerEmail">Email</label>
              <input
                id="registerEmail"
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
              <label htmlFor="registerPassword">Password</label>
              <input
                id="registerPassword"
                className="control"
                type="password"
                placeholder="Create a password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="registerConfirmPassword">Confirm password</label>
              <input
                id="registerConfirmPassword"
                className="control"
                type="password"
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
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
                {submitting ? "Creating…" : "Register"}
              </button>
              <Link className="btn ghost" to="/login" role="button">
                Back to login
              </Link>
            </div>
          </form>

          <div className="authFooter">
            Already have an account? <Link to="/login">Login</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
