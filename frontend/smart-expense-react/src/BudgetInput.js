import React, { useState } from "react";

function BudgetInput({ setBudget }) {
  const [budgetInput, setBudgetInput] = useState("");
  const [feedback, setFeedback] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!budgetInput || Number(budgetInput) <= 0) return setFeedback("Enter a valid budget");

    setBudget(Number(budgetInput));
    setBudgetInput("");
    setFeedback("Budget updated.");

    setTimeout(() => setFeedback(""), 3000); // clear after 3s
  };

  const inputStyle = { padding: "5px 10px", marginRight: "10px" };
  const buttonStyle = { padding: "5px 10px", cursor: "pointer", borderRadius: "5px", border: "none" };

  return (
    <form onSubmit={handleSubmit} style={{ textAlign: "center" }}>
      <input
        type="number"
        placeholder="Set budget"
        value={budgetInput}
        onChange={(e) => setBudgetInput(e.target.value)}
        style={inputStyle}
      />
      <button type="submit" style={buttonStyle}>Update</button>
      {feedback && <p style={{ color: "green", marginTop: "5px" }}>{feedback}</p>}
    </form>
  );
}

export default BudgetInput;
