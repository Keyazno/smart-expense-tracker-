// frontend/src/ExpenseForm.js
import React, { useState } from "react";

function ExpenseForm({ onAdd }) {
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Rent");
  const [customCategory, setCustomCategory] = useState("");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanedTitle = String(title || "").trim();
    const cleanedAmount = Number(amount);
    const resolvedCategory =
      category === "Other" ? String(customCategory || "").trim() : category;

    if (!cleanedTitle) return setError("Add a short title for this expense.");
    if (!resolvedCategory) return setError("Choose a category.");
    if (!amount || !Number.isFinite(cleanedAmount) || cleanedAmount <= 0) {
      return setError("Enter a valid amount greater than zero.");
    }

    setError("");
    setSubmitting(true);
    try {
      await Promise.resolve(
        onAdd({
          title: cleanedTitle,
          amount: cleanedAmount,
          category: resolvedCategory
        })
      );
      setTitle("");
      setAmount("");
      setCustomCategory("");
      setCategory("Rent");
    } catch {
      setError("Could not add expense. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="stack">
      <div className="field">
        <label htmlFor="expenseTitle">Title</label>
        <input
          id="expenseTitle"
          className="control"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. April rent"
          autoComplete="off"
          required
        />
      </div>

      <div className="field">
        <label htmlFor="expenseCategory">Category</label>
        <select
          id="expenseCategory"
          className="control"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          required
        >
          <option value="Rent">Rent</option>
          <option value="Stock">Stock</option>
          <option value="Electricity Bill">Electricity Bill</option>
          <option value="Transport">Transport</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {category === "Other" ? (
        <div className="field">
          <label htmlFor="expenseCustomCategory">Custom category</label>
          <input
            id="expenseCustomCategory"
            className="control"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            placeholder="e.g. Groceries"
            autoComplete="off"
            required
          />
        </div>
      ) : null}

      <div className="field">
        <label htmlFor="expenseAmount">Amount</label>
        <input
          id="expenseAmount"
          className="control"
          type="number"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="Enter amount"
          min="0"
          step="0.01"
          required
        />
      </div>

      {error ? (
        <p className="errorText" role="alert">
          {error}
        </p>
      ) : null}

      <button className="btn primary" type="submit" disabled={submitting} aria-busy={submitting}>
        {submitting ? "Adding…" : "Add expense"}
      </button>
    </form>
  );
}

export default ExpenseForm;
