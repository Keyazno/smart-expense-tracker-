import React, { useState } from "react";
import { api } from "./api";

export default function LoanForm({ userId, onLoanAdded }) {
  const [form, setForm] = useState({
    lender: "",
    amount: "",
    interestRate: "",
    dueDate: ""
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanedLender = String(form.lender || "").trim();
    const amount = Number(form.amount);
    const interestRate = Number(form.interestRate);

    if (!cleanedLender || !form.amount || !form.interestRate || !form.dueDate) {
      setError("All fields are required.");
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }
    if (!Number.isFinite(interestRate) || interestRate < 0) {
      setError("Enter a valid interest rate.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const data = await api.post("/api/loans/add", {
        ...form,
        lender: cleanedLender,
        userId: userId || undefined,
        amount,
        interestRate
      });

      onLoanAdded(data);

      setForm({
        lender: "",
        amount: "",
        interestRate: "",
        dueDate: ""
      });

    } catch (err) {
      console.error("Loan error:", err?.payload || err?.message);
      setError("Could not add loan. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stack">
      <div className="field">
        <label htmlFor="loanLender">Lender</label>
        <input
          id="loanLender"
          className="control"
          name="lender"
          placeholder="e.g. Bank / Friend"
          value={form.lender}
          onChange={handleChange}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="loanAmount">Amount</label>
        <input
          id="loanAmount"
          className="control"
          name="amount"
          type="number"
          inputMode="decimal"
          placeholder="e.g. 25000"
          value={form.amount}
          onChange={handleChange}
          min="0"
          step="0.01"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="loanInterest">Interest rate (%)</label>
        <input
          id="loanInterest"
          className="control"
          name="interestRate"
          type="number"
          inputMode="decimal"
          placeholder="e.g. 12"
          value={form.interestRate}
          onChange={handleChange}
          min="0"
          step="0.01"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="loanDueDate">Due date</label>
        <input
          id="loanDueDate"
          className="control"
          name="dueDate"
          type="date"
          value={form.dueDate}
          onChange={handleChange}
          required
        />
      </div>

      {error ? (
        <p className="errorText" role="alert">
          {error}
        </p>
      ) : null}

      <button className="btn primary" type="submit" disabled={submitting} aria-busy={submitting}>
        {submitting ? "Adding…" : "Add loan"}
      </button>
    </form>
  );
}
