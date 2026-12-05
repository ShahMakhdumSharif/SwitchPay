import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useAuth } from "../../shared/auth/AuthContext.jsx";
import { ROLES } from "../../shared/auth/roles.js";
import { formatBdt } from "../../shared/config.js";
import { processRefund } from "./api.js";

export default function RefundsPage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole(ROLES.ADMIN);
  const [searchParams] = useSearchParams();

  const [transactionRef, setTransactionRef] = useState(searchParams.get("ref") || "");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [receipt, setReceipt] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setReceipt(null);
    setFieldErrors({});

    const parsedAmount = Number(amount);
    if (!transactionRef.trim()) {
      setError("Please enter a transaction reference.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("Refund amount must be greater than zero.");
      return;
    }
    if (!reason.trim()) {
      setError("Please enter a reason for this refund.");
      return;
    }

    setLoading(true);
    try {
      const result = await processRefund({
        transactionRef,
        amount: parsedAmount,
        reason,
      });
      setReceipt(result);
      setTransactionRef("");
      setAmount("");
      setReason("");
    } catch (err) {
      if (err.fieldErrorMap) {
        setFieldErrors(err.fieldErrorMap);
      }
      if (err.status === 422) {
        setError(
          err.message ||
            "Refund amount exceeds the remaining refundable balance for this transaction."
        );
      } else if (err.status === 404) {
        setError(err.message || "No payment found matching that transaction reference.");
      } else {
        setError(err.message || "Unable to complete the refund request.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Issue Refund</h1>
          <p className="mt-1 text-sm text-slate-600">
            Credit a buyer account in full or partially for a completed merchant payment.
          </p>
        </div>
        {isAdmin && (
          <Link
            to="/admin/adjustments"
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50"
          >
            Adjustment History
          </Link>
        )}
      </div>

      {/* Confirmation Receipt */}
      {receipt && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                Refund Recorded
              </p>
              <p className="mt-0.5 text-lg font-bold font-mono text-emerald-950">
                {formatBdt(receipt.amount)}
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
              {receipt.status || "COMPLETED"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-emerald-200/80 text-xs">
            <div>
              <span className="text-emerald-700 block">Adjustment ID</span>
              <span className="font-mono font-semibold text-emerald-950">#{receipt.id}</span>
            </div>
            <div>
              <span className="text-emerald-700 block">Transaction Ref</span>
              <span className="font-mono font-semibold text-emerald-950">
                {receipt.transactionRef}
              </span>
            </div>
            <div>
              <span className="text-emerald-700 block">Recorded At</span>
              <span className="font-medium text-emerald-950">
                {receipt.createdAt ? new Date(receipt.createdAt).toLocaleString() : "Just now"}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold">
            <Link
              to={`/transactions/${encodeURIComponent(receipt.transactionRef)}`}
              className="text-emerald-800 hover:underline"
            >
              View Transaction &rarr;
            </Link>
            {isAdmin && (
              <Link
                to={`/admin/ledger?ref=${encodeURIComponent(receipt.transactionRef)}`}
                className="text-indigo-700 hover:underline"
              >
                Inspect Reversing Ledger &rarr;
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 flex items-center justify-between gap-3"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-semibold text-red-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Refund Request Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="refund-tx-ref"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Transaction Reference
            </label>
            <input
              id="refund-tx-ref"
              type="text"
              value={transactionRef}
              onChange={(e) => setTransactionRef(e.target.value)}
              placeholder="UUID from paid checkout session"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                fieldErrors.transactionRef ? "border-red-500" : "border-slate-300"
              }`}
              required
            />
            {fieldErrors.transactionRef && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.transactionRef}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="refund-amount"
              className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
            >
              Amount (BDT)
            </label>
            <input
              id="refund-amount"
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className={`w-full rounded-lg border px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                fieldErrors.amount ? "border-red-500" : "border-slate-300"
              }`}
              required
            />
            {fieldErrors.amount && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.amount}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="refund-reason"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
          >
            Reason
          </label>
          <textarea
            id="refund-reason"
            rows={3}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="e.g. Damaged item returned by customer"
            className={`w-full rounded-lg border px-3.5 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
              fieldErrors.reason ? "border-red-500" : "border-slate-300"
            }`}
            required
          />
          {fieldErrors.reason && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.reason}</p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
          <button
            type="button"
            disabled={loading}
            onClick={() => {
              setTransactionRef("");
              setAmount("");
              setReason("");
              setError(null);
              setFieldErrors({});
            }}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Clear
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? "Processing..." : "Process Refund"}
          </button>
        </div>
      </form>
    </div>
  );
}
