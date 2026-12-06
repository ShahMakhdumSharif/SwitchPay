// Usage: <StatusBadge status="APPROVED" />
import React from "react";

// the text is always shown so colour is never the only signal
const tones = {
  good: "bg-emerald-50 text-emerald-800 ring-emerald-600/15 [--dot:theme(colors.emerald.500)]",
  warn: "bg-amber-50 text-amber-800 ring-amber-600/20 [--dot:theme(colors.amber.500)]",
  bad: "bg-red-50 text-red-700 ring-red-600/15 [--dot:theme(colors.red.500)]",
  info: "bg-sky-50 text-sky-800 ring-sky-600/15 [--dot:theme(colors.sky.500)]",
  muted: "bg-slate-100 text-slate-700 ring-slate-500/15 [--dot:theme(colors.slate.400)]",
  violet: "bg-violet-50 text-violet-800 ring-violet-600/15 [--dot:theme(colors.violet.500)]",
};

const map = {
  APPROVED: "good",
  ACTIVE: "good",
  PAID: "good",
  DECLINED: "warn",
  EXPIRED: "warn",
  FAILED: "bad",
  PENDING: "muted",
  CREATED: "muted",
  INACTIVE: "muted",
  CANCELLED: "muted",
  REVERSED: "muted",
  SETTLED: "info",
  COMPLETED: "info",
  REFUNDED: "violet",
};

export default function StatusBadge({ status }) {
  const tone = tones[map[status] || "muted"];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ring-1 ring-inset ${tone}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--dot)]" aria-hidden="true" />
      {status}
    </span>
  );
}
