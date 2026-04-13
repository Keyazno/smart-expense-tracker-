import React, { useState, useEffect } from "react";
import { api } from "./api";

export default function ExpenseFilter({ setExpenses }) {
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("latest");

  const fetchExpenses = async () => {
    try {
      const params = new URLSearchParams({ category, sortBy });
      const data = await api.get(`/api/expenses?${params.toString()}`);
      setExpenses(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  // Refetch expenses whenever category or sort changes
  useEffect(() => {
    fetchExpenses();
  }, [category, sortBy]);

  return (
    <div className="row tight" style={{ marginBottom: 15 }}>
      <select className="control" value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="All">All Categories</option>
        <option value="Food">Food</option>
        <option value="Transport">Transport</option>
        <option value="Bills">Bills</option>
        <option value="Shopping">Shopping</option>
      </select>

      <select className="control" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
        <option value="latest">Latest First</option>
        <option value="oldest">Oldest First</option>
        <option value="highest">Highest Amount</option>
        <option value="lowest">Lowest Amount</option>
      </select>
    </div>
  );
}
