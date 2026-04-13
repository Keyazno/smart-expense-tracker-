import React from "react";

export default function TableSkeleton({ columns = 5, rows = 6, ariaLabel = "Loading" }) {
  const colCount = Math.max(1, Number(columns) || 1);
  const rowCount = Math.max(1, Number(rows) || 1);

  return (
    <div className="tableWrap" role="status" aria-label={ariaLabel} aria-busy="true">
      <table className="table" aria-hidden="true">
        <thead>
          <tr>
            {Array.from({ length: colCount }).map((_, i) => (
              <th key={i} scope="col">
                <div className="skeleton text" style={{ marginBottom: 0 }} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rowCount }).map((_, r) => (
            <tr key={r}>
              {Array.from({ length: colCount }).map((_, c) => (
                <td key={c}>
                  <div className="skeleton text" style={{ marginBottom: 0 }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
