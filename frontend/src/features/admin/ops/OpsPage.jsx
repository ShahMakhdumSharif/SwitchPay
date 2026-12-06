import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CHANNEL_CODES } from "../../../shared/config.js";
import { Button, DataTable, Input, MoneyText, PageHeader, Select, StatusBadge, Toast } from "../../../shared/ui";
import {
  fetchFailedTransactions,
  fetchOpsSummary,
  fetchOpsTransactions,
  fetchStuckTransactions,
} from "./api.js";

const STATUSES = ["PENDING", "APPROVED", "DECLINED", "FAILED", "SETTLED", "REFUNDED", "REVERSED"];

const transactionColumns = [
  {
    key: "reference",
    header: "Reference",
    render: (row) => (
      <Link to={`/transactions/${row.reference}`} className="text-indigo-600 hover:underline">
        {row.reference.slice(0, 8)}...
      </Link>
    ),
  },
  { key: "type", header: "Type" },
  { key: "channelCode", header: "Channel" },
  { key: "amount", header: "Amount", render: (row) => <MoneyText amount={row.amount} /> },
  { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  { key: "declineReason", header: "Reason", render: (row) => row.declineReason || "-" },
  { key: "createdAt", header: "Created", render: (row) => new Date(row.createdAt).toLocaleString() },
];

function SummaryCard({ label, value, highlight = false }) {
  return (
    <div
      className={`rounded-xl border p-4 shadow-sm ${
        highlight ? "border-red-200 bg-red-50" : "border-slate-200 bg-white"
      }`}
    >
      <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
      <p className="mt-2 font-display font-medium tracking-tight tabular-nums text-[28px] text-slate-950">{value}</p>
    </div>
  );
}

// the <input type="datetime-local"> value has no timezone, the backend wants an ISO instant
function toInstant(localValue) {
  return localValue ? new Date(localValue).toISOString() : "";
}

// /admin/ops: summary cards, a filterable transaction list, failed and stuck tables
export default function OpsPage() {
  const [summary, setSummary] = useState(null);
  const [failed, setFailed] = useState([]);
  const [stuck, setStuck] = useState([]);
  const [stuckMinutes, setStuckMinutes] = useState("15");
  const [filters, setFilters] = useState({ status: "", channel: "", from: "", to: "" });
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [toast, setToast] = useState(null);

  const showError = (err) => setToast({ type: "error", message: err.message });

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [summaryData, failedData, stuckData] = await Promise.all([
        fetchOpsSummary(),
        fetchFailedTransactions(),
        fetchStuckTransactions(Number(stuckMinutes) || 15),
      ]);
      setSummary(summaryData);
      setFailed(failedData);
      setStuck(stuckData);
    } catch (err) {
      showError(err);
    } finally {
      setLoading(false);
    }
  }, [stuckMinutes]);

  const search = useCallback(async () => {
    setSearching(true);
    try {
      const data = await fetchOpsTransactions({
        status: filters.status,
        channel: filters.channel,
        from: toInstant(filters.from),
        to: toInstant(filters.to),
        page: 0,
        size: 50,
      });
      setResults(data);
    } catch (err) {
      showError(err);
    } finally {
      setSearching(false);
    }
  }, [filters]);

  useEffect(() => {
    loadDashboard();
    search();
    // load once when the page opens, after that the buttons reload
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setFilter = (name) => (event) => setFilters({ ...filters, [name]: event.target.value });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Operational Monitoring"
        subtitle="Live view of every transaction that went through the switch"
        actions={
          <Button variant="secondary" onClick={loadDashboard} loading={loading}>
            Refresh
          </Button>
        }
      />

      {/* summary cards, the numbers come straight from GET /api/ops/summary */}
      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <SummaryCard label="Total" value={summary.totalTransactions} />
          {Object.entries(summary.countByStatus).map(([status, count]) => (
            <SummaryCard key={status} label={status} value={count} highlight={status === "FAILED" && count > 0} />
          ))}
          <SummaryCard label="Stuck PENDING" value={summary.stuckPending} highlight={summary.stuckPending > 0} />
        </div>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-display font-medium tracking-tight text-slate-950">Search transactions</h2>
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-soft grid grid-cols-1 sm:grid-cols-5 gap-4 items-end">
          <Select
            id="ops-status"
            label="Status"
            placeholder="Any status"
            value={filters.status}
            onChange={setFilter("status")}
            options={STATUSES.map((s) => ({ value: s, label: s }))}
          />
          <Select
            id="ops-channel"
            label="Channel"
            placeholder="Any channel"
            value={filters.channel}
            onChange={setFilter("channel")}
            options={CHANNEL_CODES.map((c) => ({ value: c, label: c }))}
          />
          <Input id="ops-from" label="From" type="datetime-local" value={filters.from} onChange={setFilter("from")} />
          <Input id="ops-to" label="To" type="datetime-local" value={filters.to} onChange={setFilter("to")} />
          <Button onClick={search} loading={searching}>
            Search
          </Button>
        </div>
        <DataTable columns={transactionColumns} rows={results} loading={searching} emptyText="No matching transactions" />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-display font-medium tracking-tight text-slate-950">Failed transactions</h2>
        <DataTable columns={transactionColumns} rows={failed} loading={loading} emptyText="No failed transactions" />
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <h2 className="text-lg font-display font-medium tracking-tight text-slate-950 mr-auto">Stuck PENDING transactions</h2>
          <Input
            id="stuck-minutes"
            label="Older than (minutes)"
            type="number"
            min="1"
            value={stuckMinutes}
            onChange={(e) => setStuckMinutes(e.target.value)}
          />
          <Button variant="secondary" onClick={loadDashboard} loading={loading}>
            Check
          </Button>
        </div>
        <DataTable columns={transactionColumns} rows={stuck} loading={loading} emptyText="Nothing is stuck" />
      </section>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}
