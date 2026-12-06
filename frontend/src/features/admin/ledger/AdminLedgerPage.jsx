import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { formatBdt } from "../../../shared/config.js";
import {
  fetchAccountStatement,
  fetchEntriesByTransactionRef,
  fetchLedgerAccounts,
  fetchRecentTransactions,
} from "./api.js";

const ENTRY_STYLE = {
  DEBIT: "bg-sky-50 text-sky-700 border-sky-200",
  CREDIT: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function AdminLedgerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRef = searchParams.get("ref") || "";
  const initialAccount = searchParams.get("account") || "";

  const [tab, setTab] = useState(initialAccount ? "statement" : "transaction");

  // Quick-pick helpers from existing data
  const [recentTxns, setRecentTxns] = useState([]);
  const [accounts, setAccounts] = useState([]);

  // Transaction entries state
  const [txRef, setTxRef] = useState(initialRef);
  const [queriedRef, setQueriedRef] = useState("");
  const [entries, setEntries] = useState(null);
  const [loadingTx, setLoadingTx] = useState(false);
  const [txError, setTxError] = useState(null);

  // Account statement state
  const [accountNo, setAccountNo] = useState(initialAccount);
  const [statement, setStatement] = useState(null);
  const [loadingStmt, setLoadingStmt] = useState(false);
  const [stmtError, setStmtError] = useState(null);

  const runTransactionLookup = useCallback(async (refToLoad) => {
    const clean = (refToLoad || "").trim();
    if (!clean) return;
    setTxRef(clean);
    setQueriedRef(clean);
    setLoadingTx(true);
    setTxError(null);
    try {
      const data = await fetchEntriesByTransactionRef(clean);
      setEntries(Array.isArray(data) ? data : []);
    } catch (err) {
      setEntries(null);
      setTxError(err?.message || "Could not load ledger entries for that reference.");
    } finally {
      setLoadingTx(false);
    }
  }, []);

  const runStatementLookup = useCallback(async (accToLoad) => {
    const clean = (accToLoad || "").trim();
    if (!clean) return;
    setAccountNo(clean);
    setLoadingStmt(true);
    setStmtError(null);
    try {
      const data = await fetchAccountStatement(clean);
      setStatement(data);
    } catch (err) {
      setStatement(null);
      setStmtError(err?.message || "Could not load statement for that account.");
    } finally {
      setLoadingStmt(false);
    }
  }, []);

  useEffect(() => {
    fetchRecentTransactions(6).then(setRecentTxns).catch(() => setRecentTxns([]));
    fetchLedgerAccounts().then(setAccounts).catch(() => setAccounts([]));
  }, []);

  useEffect(() => {
    if (initialRef) {
      setTab("transaction");
      runTransactionLookup(initialRef);
    } else if (initialAccount) {
      setTab("statement");
      runStatementLookup(initialAccount);
    }
  }, [initialRef, initialAccount, runTransactionLookup, runStatementLookup]);

  const handleTxSubmit = (e) => {
    e.preventDefault();
    if (!txRef.trim()) return;
    setSearchParams({ ref: txRef.trim() });
    runTransactionLookup(txRef);
  };

  const handleStatementSubmit = (e) => {
    e.preventDefault();
    if (!accountNo.trim()) return;
    setSearchParams({ account: accountNo.trim() });
    runStatementLookup(accountNo);
  };

  const totalDebits = (entries || [])
    .filter((item) => item.entryType === "DEBIT")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const totalCredits = (entries || [])
    .filter((item) => item.entryType === "CREDIT")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  const variance = totalDebits - totalCredits;
  const isBalanced = entries && entries.length > 0 && Math.abs(variance) < 0.001;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Double-Entry Ledger</h1>
          <p className="mt-1 text-sm text-slate-600">
            Reconcile immutable debit and credit postings by transaction or account.
          </p>
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
          <button
            type="button"
            onClick={() => setTab("transaction")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              tab === "transaction"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            By Transaction
          </button>
          <button
            type="button"
            onClick={() => setTab("statement")}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              tab === "statement"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Account Statement
          </button>
        </div>
      </div>

      {/* Tab 1: Transaction Entries */}
      {tab === "transaction" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <form
              onSubmit={handleTxSubmit}
              className="flex flex-col sm:flex-row gap-3 sm:items-end"
            >
              <div className="flex-1">
                <label
                  htmlFor="ledger-tx-ref"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
                >
                  Transaction Reference
                </label>
                <input
                  id="ledger-tx-ref"
                  type="text"
                  value={txRef}
                  onChange={(e) => setTxRef(e.target.value)}
                  placeholder="Enter transaction reference (UUID or code)"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={loadingTx || !txRef.trim()}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {loadingTx ? "Loading..." : "Lookup Entries"}
              </button>
            </form>

            {recentTxns.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium text-slate-500">Recent:</span>
                {recentTxns.map((t) => (
                  <button
                    key={t.reference}
                    type="button"
                    onClick={() => {
                      setSearchParams({ ref: t.reference });
                      runTransactionLookup(t.reference);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors ${
                      queriedRef === t.reference
                        ? "bg-indigo-50 text-indigo-700 border-indigo-300 font-semibold"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {t.reference.length > 14 ? `${t.reference.slice(0, 12)}…` : t.reference}{" "}
                    <span className="text-slate-400">({t.status})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {txError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {txError}
            </div>
          )}

          {entries !== null && (
            <>
              {/* Reconciliation Summary Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Debits
                  </span>
                  <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                    {formatBdt(totalDebits)}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Credits
                  </span>
                  <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                    {formatBdt(totalCredits)}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Net Difference
                    </span>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                      {formatBdt(Math.abs(variance))}
                    </p>
                  </div>
                  {entries.length === 0 ? (
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                      No Postings
                    </span>
                  ) : isBalanced ? (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      Balanced
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 border border-red-200">
                      Imbalanced
                    </span>
                  )}
                </div>
              </div>

              {/* Entries Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-900">Journal Lines</span>
                    <span className="font-mono text-xs text-slate-500">{queriedRef}</span>
                  </div>
                  <Link
                    to={`/transactions/${encodeURIComponent(queriedRef)}`}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                  >
                    View Transaction &rarr;
                  </Link>
                </div>

                {entries.length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    No ledger lines were posted for this transaction.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                      <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-6 py-3">Entry</th>
                          <th className="px-6 py-3">Account</th>
                          <th className="px-6 py-3">Type</th>
                          <th className="px-6 py-3">Adjustment</th>
                          <th className="px-6 py-3">Timestamp</th>
                          <th className="px-6 py-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {entries.map((entry) => (
                          <tr key={entry.id} className="hover:bg-slate-50">
                            <td className="px-6 py-3.5 font-mono text-xs text-slate-500">
                              #{entry.id}
                            </td>
                            <td className="px-6 py-3.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setTab("statement");
                                  setSearchParams({ account: entry.accountNo });
                                  runStatementLookup(entry.accountNo);
                                }}
                                className="font-mono font-semibold text-indigo-600 hover:text-indigo-800 hover:underline"
                              >
                                {entry.accountNo || `Account #${entry.accountId}`}
                              </button>
                            </td>
                            <td className="px-6 py-3.5">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                  ENTRY_STYLE[entry.entryType] ||
                                  "bg-slate-100 text-slate-700 border-slate-200"
                                }`}
                              >
                                {entry.entryType}
                              </span>
                            </td>
                            <td className="px-6 py-3.5 text-xs font-mono text-slate-500">
                              {entry.adjustmentId ? `#${entry.adjustmentId}` : "Original"}
                            </td>
                            <td className="px-6 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                              {entry.createdAt
                                ? new Date(entry.createdAt).toLocaleString()
                                : "—"}
                            </td>
                            <td className="px-6 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                              {formatBdt(entry.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Tab 2: Account Statement */}
      {tab === "statement" && (
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <form
              onSubmit={handleStatementSubmit}
              className="flex flex-col sm:flex-row gap-3 sm:items-end"
            >
              <div className="flex-1">
                <label
                  htmlFor="statement-acc-no"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1"
                >
                  Account Number
                </label>
                <input
                  id="statement-acc-no"
                  type="text"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  placeholder="e.g. ACC-1001, SYS-CASH, SYS-MERCHANT-PAYABLE"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={loadingStmt || !accountNo.trim()}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {loadingStmt ? "Loading..." : "Load Statement"}
              </button>
            </form>

            {accounts.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-medium text-slate-500">Accounts:</span>
                {accounts.slice(0, 8).map((acc) => (
                  <button
                    key={acc.accountNo}
                    type="button"
                    onClick={() => {
                      setSearchParams({ account: acc.accountNo });
                      runStatementLookup(acc.accountNo);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors ${
                      statement?.accountNo === acc.accountNo
                        ? "bg-indigo-50 text-indigo-700 border-indigo-300 font-semibold"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {acc.accountNo}
                  </button>
                ))}
              </div>
            )}
          </div>

          {stmtError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {stmtError}
            </div>
          )}

          {statement && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Account
                  </span>
                  <p className="mt-1 text-lg font-bold font-mono text-slate-900">
                    {statement.accountNo}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Debits
                  </span>
                  <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                    {formatBdt(statement.totalDebits)}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Credits
                  </span>
                  <p className="mt-1 text-xl font-bold font-mono tabular-nums text-slate-900">
                    {formatBdt(statement.totalCredits)}
                  </p>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Net Change
                  </span>
                  <p
                    className={`mt-1 text-xl font-bold font-mono tabular-nums ${
                      Number(statement.netChange) >= 0 ? "text-emerald-700" : "text-red-700"
                    }`}
                  >
                    {formatBdt(statement.netChange)}
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-slate-900">
                    Ledger Postings ({(statement.entries || []).length})
                  </h2>
                </div>

                {(statement.entries || []).length === 0 ? (
                  <div className="p-8 text-center text-sm text-slate-500">
                    No ledger activity recorded for {statement.accountNo}.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-sm">
                      <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-6 py-3">Entry</th>
                          <th className="px-6 py-3">Transaction ID</th>
                          <th className="px-6 py-3">Type</th>
                          <th className="px-6 py-3">Adjustment</th>
                          <th className="px-6 py-3">Timestamp</th>
                          <th className="px-6 py-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 bg-white">
                        {statement.entries.map((entry) => (
                          <tr key={entry.id} className="hover:bg-slate-50">
                            <td className="px-6 py-3.5 font-mono text-xs text-slate-500">
                              #{entry.id}
                            </td>
                            <td className="px-6 py-3.5 font-mono text-xs text-slate-800">
                              #{entry.transactionId}
                            </td>
                            <td className="px-6 py-3.5">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                                  ENTRY_STYLE[entry.entryType] ||
                                  "bg-slate-100 text-slate-700 border-slate-200"
                                }`}
                              >
                                {entry.entryType}
                              </span>
                            </td>
                            <td className="px-6 py-3.5 text-xs font-mono text-slate-500">
                              {entry.adjustmentId ? `#${entry.adjustmentId}` : "Original"}
                            </td>
                            <td className="px-6 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                              {entry.createdAt
                                ? new Date(entry.createdAt).toLocaleString()
                                : "—"}
                            </td>
                            <td className="px-6 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                              {formatBdt(entry.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
