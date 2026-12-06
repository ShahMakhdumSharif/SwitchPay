import React, { useEffect, useState } from "react";
import { Button, Input, PageHeader, StatusBadge, Toast } from "../../../shared/ui";
import { fetchMyMerchant, registerMerchant, updateMerchant } from "./api.js";

// /merchant: a seller registers their shop once, then can edit it
export default function MerchantPage() {
  const [merchant, setMerchant] = useState(null);
  const [businessName, setBusinessName] = useState("");
  const [settlementAccountNo, setSettlementAccountNo] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    fetchMyMerchant()
      .then((data) => {
        if (data) {
          setMerchant(data);
          setBusinessName(data.businessName);
          setSettlementAccountNo(data.settlementAccountNo);
        }
      })
      .catch((err) => setToast({ type: "error", message: err.message }))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    const body = { businessName, settlementAccountNo };
    try {
      const saved = merchant ? await updateMerchant(merchant.id, body) : await registerMerchant(body);
      setMerchant(saved);
      setToast({ type: "success", message: merchant ? "Merchant updated" : "Merchant registered" });
    } catch (err) {
      setFieldErrors(err.fieldErrorMap || {});
      setToast({ type: "error", message: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-500">Loading...</p>;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Business profile"
        subtitle={merchant ? "Your shop on SwitchPay" : "Register your shop to start taking payments"}
      />

      {merchant && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-soft text-sm space-y-1">
          <p>
            <span className="text-slate-500">Merchant ID:</span> {merchant.id}
          </p>
          <p>
            <span className="text-slate-500">Status:</span> <StatusBadge status={merchant.status} />
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-4 max-w-lg"
      >
        <Input
          id="businessName"
          label="Business name"
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          error={fieldErrors.businessName}
          required
        />
        <Input
          id="settlementAccountNo"
          label="Payout account number"
          hint="Your SwitchPay business account, for example ACC-8001. Payouts are credited here."
          value={settlementAccountNo}
          onChange={(e) => setSettlementAccountNo(e.target.value)}
          error={fieldErrors.settlementAccountNo}
          required
        />
        <Button type="submit" loading={saving}>
          {merchant ? "Save changes" : "Save business profile"}
        </Button>
      </form>

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}
