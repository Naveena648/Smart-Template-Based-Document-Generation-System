import React from 'react';

interface DynamicTableProps {
  columns: string[];
  rows: any[];
  setRows: (rows: any[]) => void;
}

export default function DynamicTable({ columns, rows, setRows }: DynamicTableProps) {
  const addRow = () => setRows([...rows, {}]);
  const updateCell = (i: number, key: string, value: any) => {
    const newRows = [...rows];
    newRows[i] = { ...newRows[i], [key]: value };
    setRows(newRows);
  };

  return (
    <div>
      <table className="min-w-full border">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} className="border px-2 py-1">{c}</th>
            ))}
            <th className="border px-2 py-1">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={idx}>
              {columns.map((c) => (
                <td key={c} className="border px-2 py-1">
                  <input
                    className="w-full"
                    value={row[c] || ''}
                    onChange={(e) => updateCell(idx, c, e.target.value)}
                  />
                </td>
              ))}
              <td className="border px-2 py-1">
                <button
                  className="text-red-500"
                  onClick={() => setRows(rows.filter((_, j) => j !== idx))}
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={addRow} className="mt-2 px-3 py-1 bg-blue-500 text-white">Add row</button>
    </div>
  );
}
