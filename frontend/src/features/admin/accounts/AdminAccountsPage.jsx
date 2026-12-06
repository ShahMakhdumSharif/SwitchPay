import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatBdt } from "../../../shared/config.js";
import ConfirmDialog from "../../../shared/ui/ConfirmDialog.jsx";
import {
  closeAccount,
  createAccount,
  fetchAllAccounts,
  fetchUsersList,
  updateAccountStatus,
} from "./api.js";

const STATUS_BADGE = {
  ACTIVE: "bg-emerald-100 text-emerald-800 border-emerald-200",
  FROZEN: "bg-amber-100 text-amber-800 border-amber-200",
  CLOSED: "bg-slate-200 text-slate-700 border-slate-300",
};

export default function AdminAccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  // Create account form
  const [accountNo, setAccountNo] = useState("");
  const [userId, setUserId] = useState("");
  const [type, setType] = useState("SAVINGS");
  const [initialBalance, setInitialBalance] = useState("0");
  const [creating, setCreating] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  // Confirm status dialog
  const [confirmAction, setConfirmAction] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const accountList = await fetchAllAccounts();
      setAccounts(Array.isArray(accountList) ? accountList : []);
      try {
        const userList = await fetchUsersList();
        setUsers(Array.isArray(userList) ? userList : []);
      } catch {
        setUsers([]);
      }
    } catch (err) {
      setError(err?.message || "Failed to load banking accounts.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setFieldErrors({});

    if (!accountNo.trim() || !userId || Number(initialBalance) < 0) {
      setError("Enter an account number, owner user, and a non-negative balance.");
      return;
    }

    setCreating(true);
    try {
      const created = await createAccount({ accountNo, userId, type, initialBalance });
      setSuccessMsg(`Account ${created.accountNo} created.`);
      setAccountNo("");
      setInitialBalance("0");
      setShowCreate(false);
      await loadData();
    } catch (err) {
      if (err.fieldErrorMap) {
        setFieldErrors(err.fieldErrorMap);
      }
      if (err.status === 409) {
        setError(`Account "${accountNo.trim()}" already exists.`);
      } else {
        setError(err?.message || "Could not create account.");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleConfirmStatusChange = async () => {
    if (!confirmAction) return;
    setUpdating(true);
    setError(null);
    setSuccessMsg(null);
    try {
      if (confirmAction.action === "CLOSE") {
        await closeAccount(confirmAction.accountNo);
        setSuccessMsg(`Account ${confirmAction.accountNo} closed.`);
      } else {
        const nextStatus = confirmAction.action === "FREEZE" ? "FROZEN" : "ACTIVE";
        await updateAccountStatus(confirmAction.accountNo, nextStatus);
        setSuccessMsg(`Account ${confirmAction.accountNo} is now ${nextStatus}.`);
      }
      setConfirmAction(null);
      await loadData();
    } catch (err) {
      setConfirmAction(null);
      setError(err?.message || "Failed to update account status.");
    } finally {
      setUpdating(false);
    }
  };

  const userEmailById = {};
  for (const u of users) {
    userEmailById[u.id] = u.email;
  }

  const activeCount = accounts.filter((a) => a.status === "ACTIVE").length;
  const frozenCount = accounts.filter((a) => a.status === "FROZEN").length;
  const closedCount = accounts.filter((a) => a.status === "CLOSED").length;

  const filteredAccounts = accounts.filter((acc) => {
    if (statusFilter !== "ALL" && acc.status !== statusFilter) {
      return false;
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const email = (userEmailById[acc.userId] || "").toLowerCase();
    return (
      (acc.accountNo || "").toLowerCase().includes(q) ||
      email.includes(q) ||
      String(acc.userId || "").includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[28px] font-medium leading-tight tracking-tighter text-slate-950 sm:text-[32px]">Accounts</h1>
          <p className="mt-1 text-sm text-slate-600">
            Provision customer accounts and manage freeze or closure controls.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            disabled={loading}
            className="btn-ghost !py-2 text-[13px]"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
          <button
            type="button"
            onClick={() => setShowCreate((prev) => !prev)}
            className="btn-primary"
          >
            {showCreate ? "Close Form" : "+ New Account"}
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {successMsg && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 flex items-center justify-between gap-3"
        >
          <span>{successMsg}</span>
          <button
            type="button"
            onClick={() => setSuccessMsg(null)}
            className="text-xs font-semibold text-emerald-700 hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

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

      {/* Collapsible Create Form */}
      {showCreate && (
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-4"
        >
          <h2 className="text-base font-display font-medium tracking-tight text-slate-950">Provision Account</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label
                htmlFor="acc-no"
                className="label"
              >
                Account No
              </label>
              <input
                id="acc-no"
                type="text"
                value={accountNo}
                onChange={(e) => setAccountNo(e.target.value)}
                placeholder="ACC-3001"
                className={`w-full rounded-lg border px-3 py-2 text-sm font-mono text-slate-900 focus:border-indigo-600 focus:outline-none ${
                  fieldErrors.accountNo ? "border-red-500" : "border-slate-300"
                }`}
                required
              />
              {fieldErrors.accountNo && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.accountNo}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="acc-user"
                className="label"
              >
                Owner
              </label>
              {users.length > 0 ? (
                <select
                  id="acc-user"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="field"
                  required
                >
                  <option value="">Select user...</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      #{u.id} - {u.email}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id="acc-user"
                  type="number"
                  min="1"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="User ID"
                  className="field"
                  required
                />
              )}
            </div>

            <div>
              <label
                htmlFor="acc-type"
                className="label"
              >
                Type
              </label>
              <select
                id="acc-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="field"
              >
                <option value="SAVINGS">SAVINGS</option>
                <option value="CURRENT">CURRENT</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="acc-balance"
                className="label"
              >
                Initial Balance (BDT)
              </label>
              <input
                id="acc-balance"
                type="number"
                step="0.01"
                min="0"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className="field font-mono"
                required
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="btn-primary"
            >
              {creating ? "Creating..." : "Create Account"}
            </button>
          </div>
        </form>
      )}

      {/* Accounts Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap rounded-full bg-slate-100 p-1">
            {[
              { key: "ALL", label: `All (${accounts.length})` },
              { key: "ACTIVE", label: `Active (${activeCount})` },
              { key: "FROZEN", label: `Frozen (${frozenCount})` },
              { key: "CLOSED", label: `Closed (${closedCount})` },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setStatusFilter(item.key)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  statusFilter === item.key
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by account no or email..."
            className="field sm:w-64"
          />
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading banking accounts...
          </div>
        ) : filteredAccounts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No accounts match the current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/60 text-left">
                <tr>
                  <th className="px-6 py-3">Account No</th>
                  <th className="px-6 py-3">Owner</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Balance</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAccounts.map((acc) => {
                  const badge =
                    STATUS_BADGE[acc.status] ||
                    "bg-slate-100 text-slate-700 border-slate-200";
                  return (
                    <tr key={acc.accountNo} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-6 py-3.5 font-mono font-semibold text-slate-900 whitespace-nowrap">
                        {acc.accountNo}
                      </td>
                      <td className="px-6 py-3.5 text-xs text-slate-600">
                        {acc.userId == null ? (
                          <span className="font-medium text-slate-500">System Account</span>
                        ) : userEmailById[acc.userId] ? (
                          <>
                            <span className="font-medium text-slate-800">
                              {userEmailById[acc.userId]}
                            </span>{" "}
                            <span className="text-slate-400">#{acc.userId}</span>
                          </>
                        ) : (
                          `User #${acc.userId}`
                        )}
                      </td>
                      <td className="px-6 py-3.5 text-xs font-medium text-slate-600">
                        {acc.type}
                      </td>
                      <td className="px-6 py-3.5 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badge}`}
                        >
                          {acc.status}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        {formatBdt(acc.balance)}
                      </td>
                      <td className="px-6 py-3.5 text-right whitespace-nowrap space-x-2">
                        <Link
                          to={`/admin/ledger?account=${encodeURIComponent(acc.accountNo)}`}
                          className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-200 text-slate-700 hover:bg-slate-100"
                        >
                          Statement
                        </Link>
                        {acc.status !== "CLOSED" && (
                          <>
                            {acc.status === "ACTIVE" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    accountNo: acc.accountNo,
                                    action: "FREEZE",
                                  })
                                }
                                className="px-2.5 py-1 rounded-md text-xs font-semibold border border-amber-200 text-amber-800 hover:bg-amber-50"
                              >
                                Freeze
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmAction({
                                    accountNo: acc.accountNo,
                                    action: "ACTIVATE",
                                  })
                                }
                                className="px-2.5 py-1 rounded-md text-xs font-semibold border border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                              >
                                Activate
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmAction({
                                  accountNo: acc.accountNo,
                                  action: "CLOSE",
                                })
                              }
                              className="px-2.5 py-1 rounded-md text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50"
                            >
                              Close
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(confirmAction)}
        title={
          confirmAction?.action === "CLOSE"
            ? "Close Account"
            : confirmAction?.action === "FREEZE"
            ? "Freeze Account"
            : "Activate Account"
        }
        message={
          confirmAction?.action === "CLOSE"
            ? `Close account ${confirmAction?.accountNo}? Closed accounts cannot process further debits or credits.`
            : confirmAction?.action === "FREEZE"
            ? `Freeze account ${confirmAction?.accountNo}? Transactions will be blocked until reactivated.`
            : `Reactivate account ${confirmAction?.accountNo}?`
        }
        confirmText={
          confirmAction?.action === "CLOSE"
            ? "Close Account"
            : confirmAction?.action === "FREEZE"
            ? "Freeze"
            : "Activate"
        }
        loading={updating}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setConfirmAction(null)}
      />
    </div>
  );
}
