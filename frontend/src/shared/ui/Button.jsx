// Usage: <Button onClick={save} loading={saving}>Save</Button>
import React from "react";

const variants = {
  primary: "bg-ink-600 text-white hover:bg-ink-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]",
  secondary: "bg-white text-slate-900 border border-slate-300 hover:border-slate-900",
  danger: "bg-red-600 text-white hover:bg-red-700",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100",
};

function Spinner() {
  return (
    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function Button({
  children,
  variant = "primary",
  type = "button",
  loading = false,
  disabled = false,
  className = "",
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium
        transition-all duration-200 ease-out active:scale-[0.98]
        focus:outline-none focus-visible:ring-4 focus-visible:ring-signal-400/30
        disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${variants[variant]} ${className}`}
      {...rest}
    >
      {loading && <Spinner />}
      {loading ? "Working..." : children}
    </button>
  );
}
