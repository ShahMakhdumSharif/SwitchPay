import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatBdt } from "../../../shared/config.js";
import ConfirmDialog from "../../../shared/ui/ConfirmDialog.jsx";
import { fetchAdjustments, processReversal } from "./api.js";

const TYPE_STYLES = {
  REVERSAL: "bg-slate-200 text-slate-800 border-slate-300",
  REFUND: "bg-purple-100 text-purple-800 border-purple-200",
};

const STATUS_STYLES = {
  COMPLETED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  APPROVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  PENDING: "bg-slate-100 text-slate-700 border-slate-300",
  FAILED: "bg-red-100 text-red-800 border-red-200",
};

export default function AdminAdjustmentsPage() {
  const [adjustments, setAdjustments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState(null);

  const [typeFilter, setTypeFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  // Reversal form state
  const [reverseTxRef, setReverseTxRef] = useState("");
  const [reverseReason, setReverseReason] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [reversing, setReversing] = useState(false);
  const [reversalError, setReversalError] = useState(null);
  const [reversalSuccess, setReversalSuccess] = useState(null);

  const loadAdjustments = useCallback(async () => {
    setLoading(true);
    setListError(null);
    try {
      const data = await fetchAdjustments();
      setAdjustments(data);
    } catch (err) {
      setListError(err?.message || "Failed to load adjustment records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdjustments();
  }, [loadAdjustments]);

  const handleOpenConfirm = (e) => {
    e.preventDefault();
    setReversalError(null);
    setReversalSuccess(null);

    if (!reverseTxRef.trim() || !reverseReason.trim()) {
      setReversalError("Enter both the transaction reference and a reversal reason.");
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmReversal = async () => {
    setReversing(true);
    setReversalError(null);
    try {
      const result = await processReversal({
        transactionRef: reverseTxRef,
        reason: reverseReason,
      });
      setReversalSuccess(result);
      setReverseTxRef("");
      setReverseReason("");
      setConfirmOpen(false);
      loadAdjustments();
    } catch (err) {
      setConfirmOpen(false);
      if (err.status === 409) {
        setReversalError(
          err.message || "This transaction has already been reversed or cannot be reversed."
        );
      } else if (err.status === 404) {
        setReversalError(err.message || "Transaction reference was not found.");
      } else {
        setReversalError(err.message || "Unable to complete reversal.");
      }
    } finally {
      setReversing(false);
    }
  };

  const refundCount = adjustments.filter((a) => a.type === "REFUND").length;
  const reversalCount = adjustments.filter((a) => a.type === "REVERSAL").length;

  const filtered = adjustments.filter((item) => {
    if (typeFilter !== "ALL" && item.type !== typeFilter) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.transactionRef || "").toLowerCase().includes(q) ||
      (item.reason || "").toLowerCase().includes(q) ||
      String(item.id).includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Adjustments & Reversals</h1>
          <p className="mt-1 text-sm text-slate-600">
            Reverse unsettled transactions and review completed refunds across the switch.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/refunds"
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Issue Refund
          </Link>
          <button
            type="button"
            onClick={loadAdjustments}
            disabled={loading}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Adjustments
          </span>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {adjustments.length}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Refunds
          </span>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {refundCount}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Reversals
          </span>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {reversalCount}
          </p>
        </div>
      </div>

      {/* Reversal Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Reverse Transaction</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Applies once to approved transactions that have not yet been settled.
          </p>
        </div>

        {reversalSuccess && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 flex flex-wrap items-center justify-between gap-3">
            <span>
              Transaction{" "}
              <span className="font-mono font-semibold">
                {reversalSuccess.transactionRef}
              </span>{" "}
              reversed ({formatBdt(reversalSuccess.amount)} restored).
            </span>
            <Link
              to={`/admin/ledger?ref=${encodeURIComponent(reversalSuccess.transactionRef)}`}
              className="text-xs font-semibold text-indigo-700 hover:underline"
            >
              Inspect Reversing Ledger &rarr;
            </Link>
          </div>
        )}

        {reversalError && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-3"
          >
            <span>{reversalError}</span>
            <button
              type="button"
              onClick={() => setReversalError(null)}
              className="text-xs font-semibold text-red-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        <form
          onSubmit={handleOpenConfirm}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          <div className="md:col-span-5">
            <label
              htmlFor="rev-ref"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Transaction Reference
            </label>
            <input
              id="rev-ref"
              type="text"
              value={reverseTxRef}
              onChange={(e) => setReverseTxRef(e.target.value)}
              placeholder="e.g. ATM or Transfer UUID"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="rev-reason"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Reason
            </label>
            <input
              id="rev-reason"
              type="text"
              value={reverseReason}
              onChange={(e) => setReverseReason(e.target.value)}
              placeholder="e.g. ATM cash dispense fault"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="md:col-span-3 flex">
            <button
              type="submit"
              disabled={!reverseTxRef.trim() || !reverseReason.trim() || reversing}
              className="w-full px-4 py-2.5 rounded-lg text-sm font-semibold bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
            >
              Reverse Transaction
            </button>
          </div>
        </form>
      </div>

      {/* History Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
            {["ALL", "REFUND", "REVERSAL"].map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setTypeFilter(option)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  typeFilter === option
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {option === "ALL" ? "All" : option}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference or reason..."
            className="w-full sm:w-64 rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        {listError && (
          <div className="p-4">
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {listError}
            </div>
          </div>
        )}

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading adjustment records...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No adjustments match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">ID</th>
                  <th className="px-5 py-3">Transaction Ref</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Reason</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Timestamp</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {filtered.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      #{row.id}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs">
                      {row.transactionRef ? (
                        <Link
                          to={`/admin/ledger?ref=${encodeURIComponent(row.transactionRef)}`}
                          className="font-semibold text-indigo-600 hover:underline"
                        >
                          {row.transactionRef}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          TYPE_STYLES[row.type] ||
                          "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {row.type}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 max-w-xs truncate">
                      {row.reason || "—"}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          STATUS_STYLES[row.status] ||
                          "bg-slate-100 text-slate-700 border-slate-200"
                        }`}
                      >
                        {row.status || "COMPLETED"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                      {formatBdt(row.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Confirm Reversal"
        message={`Reverse transaction ${reverseTxRef.trim()}? This voids the transaction, restores account funds, and posts opposing ledger entries.`}
        confirmText="Reverse Transaction"
        loading={reversing}
        onConfirm={handleConfirmReversal}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
