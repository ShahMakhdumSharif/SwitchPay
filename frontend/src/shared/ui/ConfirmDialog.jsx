// Usage: <ConfirmDialog open={open} title="Close merchant?" message="This cannot be undone." onConfirm={close} onCancel={() => setOpen(false)} />
import React, { useEffect } from "react";
import Button from "./Button";

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  onConfirm,
  onCancel,
  loading = false,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && !loading && onCancel?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex animate-fade-in items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-sm animate-pop-in rounded-3xl bg-white p-6 shadow-lift"
      >
        <h2 id="confirm-title" className="font-display text-lg font-medium tracking-tight text-slate-950">
          {title}
        </h2>
        {message && <p className="mt-2 text-sm leading-relaxed text-slate-600">{message}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {confirmText}
          </Button>
        </div>
      </div>
    </div>
  );
}
