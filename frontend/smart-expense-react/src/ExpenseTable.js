// frontend/src/ExpenseTable.js
import React from "react";

export default function ExpenseTable({ expenses, onDelete }) {
  const formatKES = (value) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 0
    }).format(Number(value || 0));

  return (
    <div className="tableWrap">
      <table className="table">
        <thead>
          <tr>
            <th scope="col">Title</th>
            <th scope="col">Category</th>
            <th scope="col">Amount</th>
            <th scope="col">Date</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {expenses.length === 0 ? (
            <tr>
              <td colSpan="5" className="muted emptyCell">
                No expenses found.
              </td>
            </tr>
          ) : (
            expenses.map((exp) => {
              const raw = exp.createdAt || exp.date;
              const date = raw ? new Date(raw) : null;
              const dateLabel =
                date && !Number.isNaN(date.valueOf())
                  ? date.toLocaleDateString()
                  : "—";

              return (
                <tr key={exp._id}>
                  <td>{exp.title}</td>
                  <td className="muted">{exp.category}</td>
                  <td>{formatKES(exp.amount)}</td>
                  <td className="muted">{dateLabel}</td>
                  <td>
                    <button
                      className="btn danger small"
                      type="button"
                      aria-label={`Delete ${exp.title}`}
                      onClick={() => onDelete(exp._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}
