import React, { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../../shared/auth/AuthContext.jsx";
import { ROLES } from "../../../shared/auth/roles.js";
import { Button, ConfirmDialog, DataTable, MoneyText, PageHeader, StatusBadge, Toast } from "../../../shared/ui";
import { fetchSettlements, runSettlement } from "./api.js";

// /settlements: SELLER sees their own payouts, ADMIN sees all and can run settlement
export default function SettlementsPage() {
  const { hasAnyRole } = useAuth();
  const isAdmin = hasAnyRole([ROLES.ADMIN]);

  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const loadSettlements = useCallback(() => {
    setLoading(true);
    fetchSettlements()
      .then(setSettlements)
      .catch((err) => setToast({ type: "error", message: err.message }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadSettlements();
  }, [loadSettlements]);

  const handleRun = async () => {
    setConfirmOpen(false);
    setRunning(true);
    try {
      const done = await runSettlement();
      setToast({ type: "success", message: `${done.length} settlement(s) completed` });
      loadSettlements();
    } catch (err) {
      setToast({ type: "error", message: err.message });
    } finally {
      setRunning(false);
    }
  };

  const columns = [
    { key: "id", header: "ID" },
    ...(isAdmin ? [{ key: "merchantId", header: "Merchant" }] : []),
    { key: "periodDate", header: "Settled on", render: (row) => row.periodDate || "-" },
    { key: "items", header: "Payments", render: (row) => row.items.length },
    { key: "totalAmount", header: "Total", render: (row) => <MoneyText amount={row.totalAmount} /> },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settlements"
        subtitle="Payments from your links are collected here and paid into your business account at the daily payout"
        actions={
          <>
            <Button variant="secondary" onClick={loadSettlements} loading={loading}>
              Refresh
            </Button>
            {isAdmin && (
              <Button onClick={() => setConfirmOpen(true)} loading={running}>
                Run settlement
              </Button>
            )}
          </>
        }
      />

      <DataTable columns={columns} rows={settlements} loading={loading} emptyText="No settlements yet" />

      <ConfirmDialog
        open={confirmOpen}
        title="Run settlement?"
        message="Every PENDING payout will be credited to the business's own account."
        confirmText="Run"
        onConfirm={handleRun}
        onCancel={() => setConfirmOpen(false)}
      />

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}
