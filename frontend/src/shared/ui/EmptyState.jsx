// Usage: <EmptyState title="No merchants yet" message="Register your shop to start." action={<Button>Register</Button>} />
import React from "react";

export default function EmptyState({ title, message, action }) {
  return (
    <div className="grid-lines-light rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
      <div className="mx-auto mb-4 grid h-10 w-10 place-items-center rounded-full border border-slate-200 bg-white text-slate-400">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M4 7h16M4 12h10M4 17h7" strokeLinecap="round" />
        </svg>
      </div>
      <p className="font-display text-base font-medium text-slate-900">{title}</p>
      {message && <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
