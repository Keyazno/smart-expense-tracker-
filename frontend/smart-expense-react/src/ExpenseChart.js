import React from "react";
import { Pie, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement
);

export default function ExpenseChart({ expenses }) {
  if (!expenses || expenses.length === 0) {
    return <p className="muted">No data yet. Add a few expenses to see charts.</p>;
  }

  const theme =
    typeof window !== "undefined" ? getComputedStyle(document.body) : null;
  const cssVar = (name, fallback) =>
    theme ? theme.getPropertyValue(name)?.trim() || fallback : fallback;

  const textColor = cssVar("--text", "#0f172a");
  const gridColor = cssVar("--border", "rgba(148, 163, 184, 0.22)");
  const primary = cssVar("--primary", "#2563eb");
  const secondary = cssVar("--secondary", "#6366f1");
  const accent = cssVar("--accent", "#8b5cf6");
  const success = cssVar("--success", "#10b981");
  const warning = cssVar("--warning", "#f59e0b");
  const danger = cssVar("--danger", "#ef4444");

  // Category Pie Data
  const categoryData = {};
  expenses.forEach((e) => {
    categoryData[e.category] = (categoryData[e.category] || 0) + Number(e.amount);
  });

  const pieData = {
    labels: Object.keys(categoryData),
    datasets: [
      {
        label: "Expenses by Category",
        data: Object.values(categoryData),
        backgroundColor: [primary, secondary, accent, success, warning, danger]
      }
    ]
  };

  // Monthly Bar Data (YYYY-MM) for sorting
  const monthlyData = new Map();
  expenses.forEach((e) => {
    const raw = e.createdAt || e.date;
    const d = raw ? new Date(raw) : null;
    if (!d || Number.isNaN(d.valueOf())) return;

    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    monthlyData.set(key, (monthlyData.get(key) || 0) + Number(e.amount));
  });

  const monthlyKeys = [...monthlyData.keys()].sort();
  const monthlyLabels = monthlyKeys.map((k) => {
    const [year, month] = k.split("-");
    const d = new Date(Number(year), Number(month) - 1, 1);
    return d.toLocaleString("default", { month: "short" });
  });

  const barData = {
    labels: monthlyLabels,
    datasets: [
      {
        label: "Expenses per Month",
        data: monthlyKeys.map((k) => monthlyData.get(k)),
        backgroundColor: primary
      }
    ]
  };

  return (
    <div className="charts">
      <div className="chartPanel">
        <h4>Category breakdown</h4>
        <Pie
          data={pieData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: textColor } } }
          }}
        />
      </div>
      <div className="chartPanel">
        <h4>Monthly expenses</h4>
        <Bar
          data={barData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: textColor } } },
            scales: {
              x: {
                ticks: { color: textColor },
                grid: { color: gridColor }
              },
              y: {
                ticks: { color: textColor },
                grid: { color: gridColor }
              }
            }
          }}
        />
      </div>
    </div>
  );
}
