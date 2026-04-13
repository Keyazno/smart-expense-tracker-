import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

import ExpenseForm from "./ExpenseForm";
import ExpenseTable from "./ExpenseTable";
import ExpenseChart from "./ExpenseChart";
import LoanForm from "./LoanForm";
import LoanTable from "./LoanTable";
import { api } from "./api";
import TableSkeleton from "./TableSkeleton";

function formatKES(value, { maximumFractionDigits = 0 } = {}) {
  const num = Number(value || 0);
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits
  }).format(Number.isFinite(num) ? num : 0);
}

function pickInsight({ income, totalSpent, totalLoans, totalInterest, netWorth, profit }) {
  if (!income) {
    return { tone: "warn", message: "Add income to start tracking your financial health." };
  }
  if (totalSpent > income) {
    return { tone: "bad", message: "You are spending more than you earn. Consider cutting a few categories." };
  }
  if (totalLoans > income) {
    return { tone: "warn", message: "Loans are high compared to income. Plan repayments to reduce risk." };
  }
  if (netWorth < 0) {
    return { tone: "bad", message: "Negative net worth detected. Focus on reducing debt and expenses." };
  }
  if (profit < income * 0.2) {
    return { tone: "warn", message: "Low profit margin. Reduce expenses or increase income where possible." };
  }
  if (totalLoans > 0 && totalInterest > totalLoans * 0.3) {
    return { tone: "warn", message: "High interest burden. Consider refinancing or faster repayments." };
  }
  return { tone: "good", message: "Your finances look stable. Keep tracking consistently." };
}

function StatCard({ label, value, tone, hint, icon }) {
  const getIcon = (label) => {
    const icons = {
      'Income': '💰',
      'Spent': '💸',
      'Profit': '📈',
      'Loans (remaining)': '🏦',
      'Interest (est.)': '📊',
      'Net worth': '💎'
    };
    return icons[label] || '📊';
  };

  const getGradient = (tone) => {
    const gradients = {
      'good': 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      'bad': 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
      'warn': 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'
    };
    return gradients[tone] || 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)';
  };

  return (
    <div className={`card col4 stat-card ${tone || 'default'}`}>
      <div className="stat-header">
        <div className="stat-icon" style={{ background: getGradient(tone) }}>
          {icon || getIcon(label)}
        </div>
        {hint ? <div className={`pill ${tone || ""}`}>{hint}</div> : null}
      </div>
      <div className="stat-content">
        <div className="statValue">{value}</div>
        <div className="statLabel">{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard({ user, theme, setTheme, onLogout }) {
  const userId = user?._id ? String(user._id) : "";
  const [budget, setBudget] = useState(0);
  const [savings, setSavings] = useState(0);
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState([]);
  const [loans, setLoans] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState({ expenses: false, loans: false });
  const [error, setError] = useState({ expenses: "", loans: "" });
  const [toast, setToast] = useState(null);
  const toastTimeoutRef = useRef(null);

  const pushToast = useCallback((tone, message) => {
    setToast({ tone: tone || "good", message: String(message || "") });
    window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(toastTimeoutRef.current);
  }, []);

  const [moneyDraft, setMoneyDraft] = useState({
    income: "",
    budget: "",
    savings: ""
  });

  useEffect(() => {
    const storedBudget = localStorage.getItem("budget");
    const storedSavings = localStorage.getItem("savings");
    const storedIncome = localStorage.getItem("income");

    if (storedBudget) setBudget(Number(storedBudget));
    if (storedSavings) setSavings(Number(storedSavings));
    if (storedIncome) setIncome(Number(storedIncome));
  }, []);

  useEffect(() => {
    localStorage.setItem("budget", String(budget || 0));
    localStorage.setItem("savings", String(savings || 0));
    localStorage.setItem("income", String(income || 0));
  }, [budget, savings, income]);

  useEffect(() => {
    setMoneyDraft({
      income: income ? String(income) : "",
      budget: budget ? String(budget) : "",
      savings: savings ? String(savings) : ""
    });
  }, [income, budget, savings]);

  useEffect(() => {
    let cancelled = false;

    async function fetchExpenses() {
      setLoading((p) => ({ ...p, expenses: true }));
      setError((p) => ({ ...p, expenses: "" }));
      try {
        const data = await api.get("/api/expenses/all");
        if (!cancelled) setExpenses(Array.isArray(data) ? data : []);
      } catch (e) {
        if (!cancelled) setError((p) => ({ ...p, expenses: "Failed to load expenses." }));
      } finally {
        if (!cancelled) setLoading((p) => ({ ...p, expenses: false }));
      }
    }

    fetchExpenses();
    return () => {
      cancelled = true;
    };
  }, []);

  const fetchLoans = useCallback(async () => {
    setLoading((p) => ({ ...p, loans: true }));
    setError((p) => ({ ...p, loans: "" }));

    try {
      const url = userId
        ? `/api/loans/user/${encodeURIComponent(userId)}`
        : "/api/loans/all";
      const data = await api.get(url);
      setLoans(Array.isArray(data) ? data : []);
    } catch (e) {
      setError((p) => ({ ...p, loans: "Failed to load loans." }));
    } finally {
      setLoading((p) => ({ ...p, loans: false }));
    }
  }, [userId]);

  useEffect(() => {
    fetchLoans();
  }, [fetchLoans]);

  const totalSpent = useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses]
  );

  const profit = income - totalSpent;

  const totalLoans = useMemo(
    () => loans.reduce((sum, l) => sum + Number(l.remainingAmount ?? l.amount ?? 0), 0),
    [loans]
  );

  const totalInterest = useMemo(
    () =>
      loans.reduce(
        (sum, l) =>
          sum +
          (Number(l.remainingAmount ?? l.amount ?? 0) * Number(l.interestRate || 0)) /
            100,
        0
      ),
    [loans]
  );

  const netWorth = income - totalSpent - totalLoans - totalInterest;

  const insight = useMemo(
    () => pickInsight({ income, totalSpent, totalLoans, totalInterest, netWorth, profit }),
    [income, totalSpent, totalLoans, totalInterest, netWorth, profit]
  );

  const filteredExpenses = useMemo(() => {
    if (filter === "all") return expenses;

    const cutoff = new Date();
    if (filter === "week") cutoff.setDate(cutoff.getDate() - 7);
    if (filter === "month") cutoff.setMonth(cutoff.getMonth() - 1);

    return expenses.filter((exp) => {
      const raw = exp.createdAt || exp.date;
      const date = raw ? new Date(raw) : null;
      return date && !Number.isNaN(date.valueOf()) ? date >= cutoff : true;
    });
  }, [expenses, filter]);

  const handleAddExpense = async (expense) => {
    try {
      const data = await api.post("/api/expenses/add", expense);
      setExpenses((prev) => [data, ...prev]);
      pushToast("good", "Expense added.");
      return data;
    } catch {
      throw new Error("Failed to add expense");
    }
  };

  const handleDeleteExpense = async (id) => {
    if (!window.confirm("Delete this expense?")) return;

    try {
      await api.del(`/api/expenses/delete/${id}`);
      setExpenses((prev) => prev.filter((e) => e._id !== id));
      pushToast("good", "Expense deleted.");
    } catch {
      pushToast("bad", "Could not delete expense. Please try again.");
    }
  };

  const applyMoney = (e) => {
    e.preventDefault();

    const nextIncome = Number(moneyDraft.income || 0);
    const nextBudget = Number(moneyDraft.budget || 0);
    const nextSavings = Number(moneyDraft.savings || 0);

    setIncome(Number.isFinite(nextIncome) ? nextIncome : 0);
    setBudget(Number.isFinite(nextBudget) ? nextBudget : 0);
    setSavings(Number.isFinite(nextSavings) ? nextSavings : 0);
  };

  const budgetRemaining = Math.max(0, budget - totalSpent);
  const budgetUsedPct = budget > 0 ? Math.min(100, Math.round((totalSpent / budget) * 100)) : 0;

  return (
    <div>
      <div className="topbar">
        <div className="topbarInner">
          <div className="brand">
            <div className="logo" />
            <div className="brandTitle">
              <strong>Smart Expense Tracker</strong>
              <span className="muted">{user?.email || "Dashboard"}</span>
            </div>
          </div>

          <div className="actions">
            <span className={`pill ${insight.tone}`}>{insight.message}</span>
            <button
              className="btn ghost"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              type="button"
              aria-pressed={theme === "dark"}
            >
              {theme === "light" ? "Dark mode" : "Light mode"}
            </button>
            <button className="btn danger" onClick={onLogout} type="button">
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="container">
        {toast ? (
          <div
            className={`alert ${toast.tone || ""}`}
            role={toast.tone === "bad" ? "alert" : "status"}
          >
            {toast.message}
          </div>
        ) : null}

        <div className="grid" style={{ marginBottom: 14 }}>
          <div className="card col8">
            <div className="cardHeader">
              <h2>Overview</h2>
              <span className="subtle">Quick summary of your finances.</span>
            </div>
            <div className="grid" style={{ gap: 12 }}>
              <StatCard label="Income" value={formatKES(income)} />
              <StatCard label="Spent" value={formatKES(totalSpent)} />
              <StatCard label="Profit" value={formatKES(profit)} tone={profit < 0 ? "bad" : "good"} hint={profit < 0 ? "Below zero" : "Positive"} />
              <StatCard label="Loans (remaining)" value={formatKES(totalLoans)} />
              <StatCard label="Interest (est.)" value={formatKES(totalInterest, { maximumFractionDigits: 2 })} />
              <StatCard
                label="Net worth"
                value={formatKES(netWorth, { maximumFractionDigits: 2 })}
                tone={netWorth < 0 ? "bad" : "good"}
                hint={netWorth < 0 ? "At risk" : "Healthy"}
              />
            </div>
          </div>

          <div className="card col4">
            <div className="cardHeader">
              <h3>Controls</h3>
              <span className="subtle">Keep values up to date.</span>
            </div>

            <form onSubmit={applyMoney} className="stack">
              <div className="field">
                <label htmlFor="dashIncome">Income</label>
                <input
                  id="dashIncome"
                  className="control"
                  type="number"
                  inputMode="decimal"
                  value={moneyDraft.income}
                  onChange={(e) => setMoneyDraft((p) => ({ ...p, income: e.target.value }))}
                  placeholder="e.g. 80000"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="field">
                <label htmlFor="dashBudget">Monthly budget</label>
                <input
                  id="dashBudget"
                  className="control"
                  type="number"
                  inputMode="decimal"
                  value={moneyDraft.budget}
                  onChange={(e) => setMoneyDraft((p) => ({ ...p, budget: e.target.value }))}
                  placeholder="e.g. 40000"
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="field">
                <label htmlFor="dashSavings">Savings</label>
                <input
                  id="dashSavings"
                  className="control"
                  type="number"
                  inputMode="decimal"
                  value={moneyDraft.savings}
                  onChange={(e) => setMoneyDraft((p) => ({ ...p, savings: e.target.value }))}
                  placeholder="e.g. 12000"
                  min="0"
                  step="0.01"
                />
              </div>

              <button className="btn primary" type="submit">
                Save
              </button>

              {budget > 0 ? (
                <div className="callout">
                  <h3>Budget</h3>
                  <p>
                    {budgetUsedPct}% used • Remaining {formatKES(budgetRemaining)}
                  </p>
                </div>
              ) : (
                <div className="callout">
                  <h3>Set a budget</h3>
                  <p>Adding a budget helps you spot overspending early.</p>
                </div>
              )}
            </form>
          </div>
        </div>

        <div className="sectionTitle">Expenses</div>
        <div className="grid" style={{ marginBottom: 14 }}>
          <div className="card col4">
            <div className="cardHeader">
              <h3>Add expense</h3>
              <span className="subtle">Keep your tracking current.</span>
            </div>
            <ExpenseForm onAdd={handleAddExpense} />
          </div>

          <div className="card col8">
            <div className="cardHeader">
              <h3>Recent expenses</h3>
              <div className="row tight">
                <select
                  className="control"
                  style={{ width: 190 }}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  aria-label="Expense date filter"
                >
                  <option value="all">All time</option>
                  <option value="week">Last 7 days</option>
                  <option value="month">Last 30 days</option>
                </select>
                <button className="btn" type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                  Back to top
                </button>
              </div>
            </div>

            {error.expenses ? (
              <div className="alert bad" role="alert" style={{ marginBottom: 10 }}>
                {error.expenses}
              </div>
            ) : null}
            {loading.expenses ? (
              <TableSkeleton columns={5} ariaLabel="Loading expenses" />
            ) : (
              <ExpenseTable expenses={filteredExpenses} onDelete={handleDeleteExpense} />
            )}
          </div>
        </div>

        <div className="sectionTitle">Spending analysis</div>
        <div className="card" style={{ marginBottom: 14 }}>
          <ExpenseChart expenses={filteredExpenses} />
        </div>

        <div className="sectionTitle">Loans</div>
        <div className="grid">
          <div className="card col4">
            <div className="cardHeader">
              <h3>Add loan</h3>
              <span className="subtle">Track outstanding amounts.</span>
            </div>
            <LoanForm
              userId={userId}
              onLoanAdded={(loan) => setLoans((prev) => [loan, ...prev])}
            />
          </div>

          <div className="card col8">
            <div className="cardHeader">
              <h3>Loan list</h3>
              <button className="btn" type="button" onClick={fetchLoans} disabled={loading.loans}>
                {loading.loans ? "Refreshing…" : "Refresh"}
              </button>
            </div>

            {error.loans ? (
              <div className="alert bad" role="alert" style={{ marginBottom: 10 }}>
                {error.loans}
              </div>
            ) : null}
            {loading.loans ? (
              <TableSkeleton columns={7} ariaLabel="Loading loans" />
            ) : (
              <LoanTable loans={loans} refreshLoans={fetchLoans} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
