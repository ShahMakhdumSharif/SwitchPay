import React, { useCallback, useEffect, useState } from "react";
import { CHANNEL_CODES } from "../../../shared/config.js";
import { Button, ConfirmDialog, DataTable, Input, PageHeader, Select, StatusBadge, Toast } from "../../../shared/ui";
import { createChannel, deactivateChannel, fetchChannels, updateChannel } from "./api.js";

const EMPTY_FORM = { code: "", type: "ATM", name: "", location: "", status: "ACTIVE" };

// /admin/channels: ADMIN adds, edits, deactivates and re-activates channels (F1)
export default function AdminChannelsPage() {
  const [channels, setChannels] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toDeactivate, setToDeactivate] = useState(null);
  const [toast, setToast] = useState(null);

  const loadChannels = useCallback(() => {
    setLoading(true);
    fetchChannels()
      .then(setChannels)
      .catch((err) => setToast({ type: "error", message: err.message }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadChannels();
  }, [loadChannels]);

  const setField = (name) => (event) => setForm({ ...form, [name]: event.target.value });

  const startEdit = (channel) => {
    setEditingId(channel.id);
    setForm({
      code: channel.code,
      type: channel.type,
      name: channel.name,
      location: channel.location || "",
      status: channel.status,
    });
    setFieldErrors({});
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFieldErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    const body = { ...form, code: form.code.trim().toUpperCase() };
    try {
      if (editingId) {
        await updateChannel(editingId, body);
        setToast({ type: "success", message: "Channel updated" });
      } else {
        await createChannel(body);
        setToast({ type: "success", message: "Channel created" });
      }
      resetForm();
      loadChannels();
    } catch (err) {
      setFieldErrors(err.fieldErrorMap || {});
      setToast({ type: "error", message: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    const channel = toDeactivate;
    setToDeactivate(null);
    try {
      await deactivateChannel(channel.id);
      setToast({ type: "success", message: `${channel.code} deactivated` });
      loadChannels();
    } catch (err) {
      setToast({ type: "error", message: err.message });
    }
  };

  const handleActivate = async (channel) => {
    try {
      await updateChannel(channel.id, {
        code: channel.code,
        type: channel.type,
        name: channel.name,
        location: channel.location || "",
        status: "ACTIVE",
      });
      setToast({ type: "success", message: `${channel.code} activated` });
      loadChannels();
    } catch (err) {
      setToast({ type: "error", message: err.message });
    }
  };

  const columns = [
    { key: "code", header: "Code" },
    { key: "type", header: "Type" },
    { key: "name", header: "Name" },
    { key: "location", header: "Location", render: (row) => row.location || "-" },
    { key: "status", header: "Status", render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      header: "Actions",
      render: (row) => (
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => startEdit(row)}>
            Edit
          </Button>
          {row.status === "ACTIVE" ? (
            <Button variant="danger" onClick={() => setToDeactivate(row)}>
              Deactivate
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => handleActivate(row)}>
              Activate
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Channels"
        subtitle="The ATM, mobile and web entry points into the switch. Payments through an inactive channel are declined."
        actions={
          <Button variant="secondary" onClick={loadChannels} loading={loading}>
            Refresh
          </Button>
        }
      />

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-6 shadow-soft space-y-4"
      >
        <h2 className="text-lg font-display font-medium tracking-tight text-slate-950">
          {editingId ? `Edit channel #${editingId}` : "New channel"}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            id="channel-code"
            label="Code"
            placeholder="ATM-DHK-01"
            value={form.code}
            onChange={setField("code")}
            error={fieldErrors.code}
            required
          />
          <Select
            id="channel-type"
            label="Type"
            value={form.type}
            onChange={setField("type")}
            options={CHANNEL_CODES.map((c) => ({ value: c, label: c }))}
            error={fieldErrors.type}
          />
          <Input
            id="channel-name"
            label="Name"
            value={form.name}
            onChange={setField("name")}
            error={fieldErrors.name}
            required
          />
          <Input
            id="channel-location"
            label="Location"
            value={form.location}
            onChange={setField("location")}
            error={fieldErrors.location}
          />
          <Select
            id="channel-status"
            label="Status"
            value={form.status}
            onChange={setField("status")}
            options={[
              { value: "ACTIVE", label: "ACTIVE" },
              { value: "INACTIVE", label: "INACTIVE" },
            ]}
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" loading={saving}>
            {editingId ? "Save changes" : "Create channel"}
          </Button>
          {editingId && (
            <Button variant="secondary" onClick={resetForm}>
              Cancel
            </Button>
          )}
        </div>
      </form>

      <DataTable columns={columns} rows={channels} loading={loading} emptyText="No channels yet" />

      <ConfirmDialog
        open={toDeactivate !== null}
        title={`Deactivate ${toDeactivate?.code}?`}
        message="Transactions through this channel will be rejected until it is activated again."
        confirmText="Deactivate"
        onConfirm={handleDeactivate}
        onCancel={() => setToDeactivate(null)}
      />

      {toast && <Toast type={toast.type} message={toast.message} onClose={() => setToast(null)} />}
    </div>
  );
}
