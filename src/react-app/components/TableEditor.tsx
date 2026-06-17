import React, { useState } from "react";
import type { TemplateSection } from "@/shared/dynamicTemplateTypes";
import type { TableData, TableCell } from "@/shared/dynamicTemplateTypes";

export default function TableEditor({ section, onChange }:
  { section: TemplateSection; onChange: (patch: Partial<TemplateSection>) => void }) {
  const table: TableData = section.table || { headers: ["Column 1"], rows: [[{ content: "" }]] } as any;

  function updateHeader(idx: number, value: string) {
    const headers = [...(table.headers || [])];
    headers[idx] = value;
    onChange({ table: { ...table, headers } });
  }

  function updateCell(r: number, c: number, value: string) {
    const rows = (table.rows || []).map((row) => row.map((cell) => ({ ...cell })));
    if (!rows[r]) return;
    rows[r][c] = { ...(rows[r][c] || { content: "" }), content: value };
    onChange({ table: { ...table, rows } });
  }

  function addColumn() {
    const headers = [...(table.headers || []), `Column ${table.headers.length + 1}`];
    const rows = (table.rows || []).map((row) => [...row, { content: "" }]);
    const columnWidths = [...(table.columnWidths || [])];
    onChange({ table: { ...table, headers, rows, columnWidths } });
  }

  function addRow() {
    const rows = (table.rows || []).concat([new Array(table.headers.length).fill(0).map(() => ({ content: "" }))]);
    onChange({ table: { ...table, rows } });
  }

  function removeColumn(colIndex: number) {
    const headers = (table.headers || []).filter((_, i) => i !== colIndex);
    const rows = (table.rows || []).map((row) => row.filter((_, i) => i !== colIndex));
    const columnWidths = (table.columnWidths || []).filter((_, i) => i !== colIndex);
    onChange({ table: { ...table, headers, rows, columnWidths } });
  }

  function removeRow(rowIndex: number) {
    const rows = (table.rows || []).filter((_, i) => i !== rowIndex);
    onChange({ table: { ...table, rows } });
  }

  function mergeRight(rowIndex: number, colIndex: number) {
    const rows = (table.rows || []).map((row) => row.map((c) => ({ ...c })));
    const cell = rows[rowIndex][colIndex];
    const next = rows[rowIndex][colIndex + 1];
    if (!next) return;
    // increase colspan and append next content
    cell.colspan = (cell.colspan || 1) + (next.colspan || 1);
    cell.content = `${cell.content || ""} ${next.content || ""}`.trim();
    // remove the next cell
    rows[rowIndex].splice(colIndex + 1, 1);
    onChange({ table: { ...table, rows } });
  }

  function splitCell(rowIndex: number, colIndex: number) {
    const rows = (table.rows || []).map((row) => row.map((c) => ({ ...c })));
    const cell = rows[rowIndex][colIndex];
    const colspan = cell.colspan || 1;
    if (colspan <= 1) return;
    // reduce colspan and insert empty cells after
    cell.colspan = 1;
    const inserts = new Array(colspan - 1).fill(0).map(() => ({ content: "" }));
    rows[rowIndex].splice(colIndex + 1, 0, ...inserts);
    onChange({ table: { ...table, rows } });
  }

  function setColumnWidth(idx: number, width: number) {
    const columnWidths = [...(table.columnWidths || [])];
    columnWidths[idx] = width;
    onChange({ table: { ...table, columnWidths } });
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <button className="btn" onClick={addColumn}>Add Column</button>
        <button className="btn" onClick={addRow}>Add Row</button>
      </div>

      <div className="overflow-x-auto rounded border">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr>
              {(table.headers || []).map((header, hIdx) => (
                <th key={`header-${hIdx}`} className="border p-1">
                  <div className="flex gap-1 items-center">
                    <input value={header} onChange={(e) => updateHeader(hIdx, e.target.value)} className="w-full p-1 border rounded" />
                    <button onClick={() => removeColumn(hIdx)} className="text-red-600 ml-1">×</button>
                    <input type="number" placeholder="w" value={(table.columnWidths && table.columnWidths[hIdx]) ?? ''} onChange={(e) => setColumnWidth(hIdx, Number(e.target.value || 0))} className="w-16 p-1 border rounded ml-2" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(table.rows || []).map((row, rIdx) => (
              <tr key={`row-${rIdx}`}>
                {row.map((cell, cIdx) => (
                  <td key={`cell-${rIdx}-${cIdx}`} className="border p-1 align-top">
                    <div className="flex gap-1 mb-1">
                      <button onClick={() => mergeRight(rIdx, cIdx)} className="text-xs">Merge→</button>
                      <button onClick={() => splitCell(rIdx, cIdx)} className="text-xs">Split</button>
                      <button onClick={() => removeRow(rIdx)} className="text-xs text-red-600">DelRow</button>
                    </div>
                    <textarea value={cell.content || ""} onChange={(e) => updateCell(rIdx, cIdx, e.target.value)} className="w-full p-1 border rounded" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
