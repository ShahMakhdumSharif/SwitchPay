import React, { useCallback, useEffect, useState } from "react";
import { Button, DataTable, Input, MoneyText, PageHeader, StatusBadge, Toast } from "../../../shared/ui";
import { createCheckoutSession, fetchCheckoutSessions } from "./api.js";

// the link the buyer opens to pay (HashRouter, so it has #)
function payLink(token) {
  return `${window.location.origin}${window.location.pathname}#/pay/${token}`;
}

// /checkout-sessions: seller creates a payment link and sees which ones were paid
export default function CheckoutSessionsPage() {
  const [sessions, setSessions] = useState([]);
  const [amount, setAmount] = useState("");
  const [expiresInMinutes, setExpiresInMinutes] = useState("30");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState(null);

  const loadSessions = useCallback(() => {
    setLoading(true);
    fetchCheckoutSessions()
      .then(setSessions)
      .catch((err) => setToast({ type: "error", message: err.message }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setCreating(true);
    setFieldErrors({});
    try {
      await createCheckoutSession({
        amount: Number(amount),
        expiresInMinutes: Number(expiresInMinutes),
      });
      setAmount("");
      setToast({ type: "success", message: "Checkout session created" });
      loadSessions();
    } catch (err) {
      setFieldErrors(err.fieldErrorMap || {});
      setToast({ type: "error", message: err.message });
    } finally {
      setCreating(false);
    }
  };

  const copyLink = async (token) => {
    try {
      await navigator.clipboard.writeText(payLink(token));
      setToast({ type: "success", message: "Payment link copied" });
    } catch {
      setToast({ type: "info", message: payLink(token) });
    }
  };

  const copyRef = async (ref) => {
    try {
      await navigator.clipboard.writeText(ref);
      setToast({ type: "success", message: "Transaction reference copied" });
    } catch {
      setToast({ type: "info", message: ref });
    }
  };

  const columns = [
    { key: "id", header: "ID" },
    { key: "amount", header: "Amount", render: (row) => <MoneyText amount={row.amount} /> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "expiresAt",
      header: "Expires",
      render: (row) => new Date(row.expiresAt).toLocaleString(),
    },
    {
      key: "link",
      header: "Payment link",
      render: (row) =>
        row.status === "CREATED" ? (
          <Button variant="secondary" onClick={() => copyLink(row.token)}>
            Copy link
          </Button>
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
    {
      // C6: once PAID the session shows the transaction that paid it.
      // Only the buyer and ADMIN may open that transaction, so the seller gets a copy button
      // (handy for the Refunds screen) instead of a link.
      key: "transactionRef",
      header: "Transaction",
      render: (row) =>
        row.transactionRef ? (
          <button
            type="button"
            title={row.transactionRef}
            onClick={() => copyRef(row.transactionRef)}
            className="font-mono text-indigo-600 hover:underline"
          >
            {row.transactionRef.slice(0, 8)}... (copy)
          </button>
        ) : (
          <span className="text-slate-400">-</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment links"
        subtitle="Create a payment link and send it to your customer"
        actions={
          <Button variant="secondary" onClick={loadSessions} loading={loading}>
            Refresh
          </Button>
        }
      />

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft grid grid-cols-1 sm:grid-cols-3 gap-4 items-end"
      >
        <Input
          id="amount"
          label="Amount (BDT)"
          type="number"
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={fieldErrors.amount}
          required
        />
        <Input
          id="expiresInMinutes"
          label="Expires in (minutes)"
          type="number"
          min="1"
          max="1440"
          value={expiresInMinutes}
          onChange={(e) => setExpiresInMinutes(e.target.value)}
          error={fieldErrors.expiresInMinutes}
        />
        <Button type="submit" loading={creating}>
          Create session
        </Button>
      </form>

      <DataTable columns={columns} rows={sessions} loading={loading} emptyText="No checkout sessions yet" />

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}
