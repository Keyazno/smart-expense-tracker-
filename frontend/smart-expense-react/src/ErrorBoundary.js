import React from "react";
import "./Auth.css";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // eslint-disable-next-line no-console
    console.error("UI crashed:", error, errorInfo);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="authPage">
        <div className="authShell" style={{ gridTemplateColumns: "1fr" }}>
          <div className="authBox">
            <h2>Something went wrong</h2>
            <p className="subtle">
              Refresh the page. If the problem continues, check the browser
              console for details.
            </p>
            <div className="row tight" style={{ marginTop: 14 }}>
              <button className="btn primary" type="button" onClick={() => window.location.reload()}>
                Refresh
              </button>
            </div>
            {process.env.NODE_ENV !== "production" && this.state.error ? (
              <pre
                style={{
                  marginTop: 14,
                  padding: 12,
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  background: "var(--surface-2)",
                  overflow: "auto",
                  fontSize: 12
                }}
              >
                {String(this.state.error?.stack || this.state.error?.message || this.state.error)}
              </pre>
            ) : null}
          </div>
        </div>
      </div>
    );
  }
}
