import React from "react";

export function LogoMark({ className = "h-7 w-7", tone = "dark" }) {
  const bg = tone === "dark" ? "#0A0A0B" : "#1E1E20";
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill={bg} />
      <path
        d="M9 12h12.5l-3.2-3.2M23 20H10.5l3.2 3.2"
        stroke="#38E297"
        strokeWidth="2.6"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Logo({ tone = "dark", className = "" }) {
  const text = tone === "dark" ? "text-slate-950" : "text-white";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark tone={tone === "dark" ? "dark" : "light-on-dark"} />
      <span className={`font-display text-[17px] font-semibold tracking-tight ${text}`}>
        SwitchPay
      </span>
    </span>
  );
}
