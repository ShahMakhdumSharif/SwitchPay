// Usage: <Toast type="success" message="Merchant saved" onClose={() => setToast(null)} />
import React, { useEffect } from "react";

const dots = {
  success: "bg-lime-300",
  error: "bg-red-400",
  info: "bg-slate-300",
};

export default function Toast({ message, type = "info", onClose, duration = 4000 }) {
  useEffect(() => {
    if (!message) return undefined;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div
      role="status"
      className="fixed bottom-5 right-5 z-50 flex max-w-sm animate-pop-in items-center gap-3 rounded-2xl bg-forest-950 px-4 py-3 text-sm text-white shadow-lift ring-1 ring-white/10"
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${dots[type] || dots.info}`} aria-hidden="true" />
      <span className="flex-1">{message}</span>
      <button
        onClick={onClose}
        aria-label="Close message"
        className="rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
