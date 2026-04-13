import React, { useCallback, useEffect, useRef, useState } from "react";
import { api } from "./api";

export default function LoanTable({ loans, refreshLoans }) {
  const [paymentAmount, setPaymentAmount] = useState({});
  const [notice, setNotice] = useState(null);
  const noticeTimeoutRef = useRef(null);

  const pushNotice = useCallback((tone, message) => {
    setNotice({ tone: tone || "good", message: String(message || "") });
    window.clearTimeout(noticeTimeoutRef.current);
    noticeTimeoutRef.current = window.setTimeout(() => setNotice(null), 3200);
  }, []);

  useEffect(() => {
    return () => window.clearTimeout(noticeTimeoutRef.current);
  }, []);

  const handlePayment = async (loanId) => {
    const amount = Number(paymentAmount[loanId]);

    if (!Number.isFinite(amount) || amount <= 0) {
      pushNotice("bad", "Enter a valid payment amount greater than zero.");
      return;
    }

    try {
      await api.post(`/api/loans/${loanId}/payment`, {
        amount
      });

      refreshLoans();
      setPaymentAmount({ ...paymentAmount, [loanId]: "" });
      pushNotice("good", "Payment saved.");
    } catch (err) {
      console.error(err);
      pushNotice("bad", "Payment failed. Please try again.");
    }
  };

  const formatKES = (value) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 0
    }).format(Number(value || 0));

  return (
    <div>
      {notice ? (
        <div
          className={`alert ${notice.tone || ""}`}
          role={notice.tone === "bad" ? "alert" : "status"}
          style={{ marginBottom: 10 }}
        >
          {notice.message}
        </div>
      ) : null}

      <div className="tableWrap">
        <table className="table">
        <thead>
          <tr>
            <th>Lender</th>
            <th>Amount</th>
            <th>Remaining</th>
            <th>Interest %</th>
            <th>Due date</th>
            <th>Status</th>
            <th>Payment</th>
          </tr>
        </thead>
        <tbody>
          {loans.length === 0 ? (
            <tr>
              <td colSpan="7" className="muted emptyCell">
                No loans yet.
              </td>
            </tr>
          ) : (
            loans.map((loan) => {
              const remaining = Number(loan.remainingAmount ?? loan.amount ?? 0);
              const due = loan.dueDate ? new Date(loan.dueDate) : null;
              const dueLabel =
                due && !Number.isNaN(due.valueOf()) ? due.toLocaleDateString() : "—";
              const status = String(loan.status || "active");
              const tone =
                status === "paid"
                  ? "good"
                  : status === "overdue"
                    ? "bad"
                    : "warn";
              const payValue = paymentAmount[loan._id] || "";
              const canPay =
                status !== "paid" && Number.isFinite(Number(payValue)) && Number(payValue) > 0;

              return (
                <tr key={loan._id}>
                  <td>{loan.lender}</td>
                  <td>{formatKES(loan.amount)}</td>
                  <td>{formatKES(remaining)}</td>
                  <td className="muted">{Number(loan.interestRate || 0)}%</td>
                  <td className="muted">{dueLabel}</td>
                  <td>
                    <span className={`pill ${tone}`}>{status}</span>
                  </td>
                  <td>
                    <div className="row tight" style={{ gap: 8 }}>
                      <input
                        className="control"
                        style={{ width: 120 }}
                        type="number"
                        inputMode="decimal"
                        value={payValue}
                        onChange={(e) =>
                          setPaymentAmount({
                            ...paymentAmount,
                            [loan._id]: e.target.value
                          })
                        }
                        placeholder="Amount"
                        min="0"
                        step="0.01"
                        disabled={status === "paid"}
                        aria-label={`Payment amount for ${loan.lender}`}
                      />
                      <button
                        className="btn small"
                        type="button"
                        onClick={() => handlePayment(loan._id)}
                        disabled={!canPay}
                      >
                        Pay
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      </div>
    </div>
  );
}
