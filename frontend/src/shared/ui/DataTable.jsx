// Usage: <DataTable columns={[{ key: "code", header: "Code" }]} page={springPage} onPageChange={setPageNo} loading={loading} />
import React from "react";
import EmptyState from "./EmptyState";

/*
 * Works with the Spring Page JSON (C3):
 * { content: [...], number, size, totalElements, totalPages }
 * A plain array also works (no pagination shown).
 * A column can have render(row) for custom cells, e.g. render: row => <StatusBadge status={row.status} />
 */
export default function DataTable({ columns, page, rows, onPageChange, loading = false, emptyText = "No data yet" }) {
  const data = rows || page?.content || [];
  const pageNumber = page?.number ?? 0;
  const totalPages = page?.totalPages ?? 1;

  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4 border-b border-slate-100 px-5 py-4 last:border-0">
            <div className="h-3 w-1/4 animate-pulse rounded-full bg-slate-100" />
            <div className="h-3 w-1/3 animate-pulse rounded-full bg-slate-100" />
            <div className="ml-auto h-3 w-16 animate-pulse rounded-full bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return <EmptyState title={emptyText} />;
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/60">
              {columns.map((column) => (
                <th key={column.key} scope="col" className="px-5 py-3 text-left">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((row, index) => (
              <tr key={row.id ?? index} className="transition-colors hover:bg-slate-50/70">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-3.5 text-slate-800">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {page && totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 px-5 py-3 text-xs text-slate-500">
          <span className="font-mono">
            {pageNumber + 1} / {totalPages} · {page.totalElements} items
          </span>
          <div className="flex gap-2">
            <button
              className="rounded-full border border-slate-300 px-3 py-1.5 font-medium text-slate-700 transition hover:border-slate-900 disabled:opacity-40"
              disabled={pageNumber === 0}
              onClick={() => onPageChange(pageNumber - 1)}
            >
              Previous
            </button>
            <button
              className="rounded-full border border-slate-300 px-3 py-1.5 font-medium text-slate-700 transition hover:border-slate-900 disabled:opacity-40"
              disabled={pageNumber + 1 >= totalPages}
              onClick={() => onPageChange(pageNumber + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
