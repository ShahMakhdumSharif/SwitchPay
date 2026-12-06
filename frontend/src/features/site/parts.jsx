import React from "react";
import Icon from "../../shared/brand/Icon.jsx";
import { LogoMark } from "../../shared/brand/Logo.jsx";

/* ------------------------------------------------------------------ */
/* Physical props used across the site: a phone, a printed slip,       */
/* a notification and a paper ledger. Built in CSS, no images.         */
/* ------------------------------------------------------------------ */

export function Phone({ children, className = "" }) {
  return (
    <div
      className={`relative w-[260px] rounded-[44px] bg-[#1b1b1d] p-[9px] shadow-[0_50px_80px_-30px_rgba(0,0,0,0.55),inset_0_0_0_1.5px_rgba(255,255,255,0.08)] ${className}`}
    >
      <div className="relative h-[540px] overflow-hidden rounded-[36px] bg-white">
        <div className="absolute left-1/2 top-2.5 z-10 h-[22px] w-[84px] -translate-x-1/2 rounded-full bg-[#1b1b1d]" />
        <div className="flex items-center justify-between px-7 pt-3.5 text-[11px] font-semibold text-slate-900">
          <span>9:41</span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-[2px] border border-slate-900" />
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Phone screen: the receipt a buyer sees right after paying a link. */
export function PaidScreen() {
  return (
    <div className="flex h-full flex-col px-5 pb-6 pt-8">
      <div className="flex items-center justify-between">
        <Icon name="close" className="h-4 w-4 text-slate-400" />
        <span className="text-[12px] font-medium text-slate-500">Receipt</span>
        <Icon name="arrowUpRight" className="h-4 w-4 text-slate-400" />
      </div>

      <div className="mt-8 flex flex-col items-center text-center">
        <span className="grid h-14 w-14 place-items-center rounded-full bg-forest-900 text-lime-300">
          <Icon name="check" className="h-6 w-6" strokeWidth={2.4} />
        </span>
        <p className="mt-4 text-[13px] text-slate-500">You paid Nobo Fashion</p>
        <p className="mt-1 font-display text-[38px] font-medium tracking-tighter text-slate-950">৳2,340</p>
        <p className="text-[12px] text-slate-400">Today, 7:42 pm</p>
      </div>

      <dl className="mt-7 space-y-3 rounded-2xl bg-slate-50 p-4 text-[12px]">
        {[
          ["From", "Savings ··0042"],
          ["Order", "#2291"],
          ["Reference", "TXN-8F21C5"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between">
            <dt className="text-slate-500">{k}</dt>
            <dd className="font-medium text-slate-900">{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-auto space-y-2">
        <div className="rounded-full bg-slate-950 py-3 text-center text-[13px] font-medium text-white">Done</div>
        <div className="py-1 text-center text-[12px] font-medium text-slate-500">Share receipt</div>
      </div>
    </div>
  );
}

/** Phone screen: the checkout page a buyer opens from a payment link. */
export function CheckoutScreen() {
  return (
    <div className="flex h-full flex-col px-5 pb-6 pt-8">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#F3E6D8] font-display text-[13px] font-semibold text-[#8A4B1F]">
          NF
        </span>
        <div>
          <p className="text-[13px] font-medium text-slate-950">Nobo Fashion</p>
          <p className="text-[11px] text-slate-400">Order #2291</p>
        </div>
      </div>

      <p className="mt-8 text-[12px] text-slate-500">Amount due</p>
      <p className="font-display text-[40px] font-medium leading-none tracking-tighter text-slate-950">৳2,340.00</p>

      <p className="mt-7 text-[12px] font-medium text-slate-700">Pay from</p>
      <div className="mt-2 space-y-2">
        <div className="flex items-center gap-3 rounded-2xl border-2 border-slate-950 p-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-forest-900 text-lime-300">
            <Icon name="wallet" className="h-4 w-4" />
          </span>
          <div className="flex-1">
            <p className="text-[12px] font-medium text-slate-950">Savings ··0042</p>
            <p className="text-[11px] text-slate-400">৳18,420.00 available</p>
          </div>
          <span className="grid h-4 w-4 place-items-center rounded-full bg-slate-950">
            <span className="h-1.5 w-1.5 rounded-full bg-white" />
          </span>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-500">
            <Icon name="wallet" className="h-4 w-4" />
          </span>
          <div className="flex-1">
            <p className="text-[12px] font-medium text-slate-950">Current ··1187</p>
            <p className="text-[11px] text-slate-400">৳4,105.50 available</p>
          </div>
          <span className="h-4 w-4 rounded-full border border-slate-300" />
        </div>
      </div>

      <div className="mt-auto">
        <div className="rounded-full bg-slate-950 py-3 text-center text-[13px] font-medium text-white">Pay ৳2,340.00</div>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
          <Icon name="lock" className="h-3 w-3" />
          Secured by SwitchPay
        </p>
      </div>
    </div>
  );
}

/** A thermal ATM slip with a torn bottom edge. */
export function AtmSlip({ className = "" }) {
  const rows = [
    ["DATE", "06 DEC 2026"],
    ["TIME", "19:38"],
    ["TERMINAL", "MPR-10-02"],
    ["CARD", "**** 0042"],
  ];
  return (
    <div
      className={`w-[210px] bg-[#FBFAF6] px-5 pb-8 pt-5 font-mono text-[10px] uppercase leading-relaxed text-[#3a3833] shadow-[0_30px_50px_-20px_rgba(0,0,0,0.45)] ${className}`}
      style={{
        WebkitMaskImage:
          "linear-gradient(#000,#000), conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg)",
        WebkitMaskSize: "100% calc(100% - 8px), 12px 8px",
        WebkitMaskPosition: "top, bottom",
        WebkitMaskRepeat: "no-repeat, repeat-x",
        maskImage:
          "linear-gradient(#000,#000), conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg)",
        maskSize: "100% calc(100% - 8px), 12px 8px",
        maskPosition: "top, bottom",
        maskRepeat: "no-repeat, repeat-x",
      }}
    >
      <p className="text-center text-[11px] font-semibold tracking-[0.2em]">SwitchPay</p>
      <p className="text-center">Mirpur 10 · Dhaka</p>
      <div className="my-3 border-t border-dashed border-[#3a3833]/40" />
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between">
          <span>{k}</span>
          <span>{v}</span>
        </div>
      ))}
      <div className="my-3 border-t border-dashed border-[#3a3833]/40" />
      <p className="font-semibold">Cash withdrawal</p>
      <div className="flex justify-between text-[12px] font-semibold">
        <span>Amount</span>
        <span>৳5,000.00</span>
      </div>
      <div className="flex justify-between">
        <span>Balance</span>
        <span>৳18,420.00</span>
      </div>
      <div className="my-3 border-t border-dashed border-[#3a3833]/40" />
      <p className="text-center">Ref TXN-8F21C4</p>
      <p className="mt-1 text-center">Thank you</p>
    </div>
  );
}

/** The push a merchant gets when a link is paid. */
export function PaidNotice({ className = "" }) {
  return (
    <div
      className={`flex w-[270px] items-center gap-3 rounded-[22px] bg-white/85 p-3 pr-4 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.35)] ring-1 ring-black/5 backdrop-blur-xl ${className}`}
    >
      <LogoMark className="h-9 w-9 shrink-0" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between">
          <p className="text-[12px] font-semibold text-slate-950">Payment received</p>
          <p className="text-[10px] text-slate-400">now</p>
        </div>
        <p className="truncate text-[12px] text-slate-600">৳2,340.00 from Tania R. · Order #2291</p>
      </div>
    </div>
  );
}

/** The green stage the props sit on. */
export function Stage({ children, className = "" }) {
  return (
    <div className={`relative overflow-hidden rounded-[36px] bg-forest-900 ${className}`}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_70%_0%,rgba(191,234,94,0.20),transparent_60%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/25 to-transparent" />
      {children}
    </div>
  );
}

/** Hero composition: phone receipt, ATM slip behind, merchant notice in front. */
export function HeroScene() {
  return (
    <Stage className="h-[560px] sm:h-[620px]">
      <div className="absolute left-1/2 top-12 -translate-x-[78%] rotate-[-8deg] sm:-translate-x-[95%]">
        <div className="animate-float [animation-delay:-2s]">
          <AtmSlip />
        </div>
      </div>
      <div className="absolute left-1/2 top-10 -translate-x-[30%] rotate-[4deg] sm:-translate-x-[20%]">
        <Phone>
          <PaidScreen />
        </Phone>
      </div>
      <div className="absolute bottom-10 left-1/2 -translate-x-[70%] sm:-translate-x-[85%]">
        <div className="animate-float">
          <PaidNotice />
        </div>
      </div>
    </Stage>
  );
}

/** A paper T-account: debits left, credits right, totals equal. */
export function TAccount({ className = "" }) {
  const debits = [["Buyer savings ··0042", "2,340.00"]];
  const credits = [["Nobo Fashion settlement", "2,340.00"]];
  return (
    <div
      className={`rounded-[28px] bg-[#FBFAF6] p-7 text-[#26241f] shadow-[0_40px_60px_-30px_rgba(0,0,0,0.6)] sm:p-9 ${className}`}
      style={{
        backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 31px, rgba(38,36,31,0.07) 31px 32px)",
      }}
    >
      <div className="flex items-baseline justify-between">
        <p className="font-display text-xl font-medium tracking-tight">Journal entry</p>
        <p className="font-mono text-[11px] text-[#26241f]/50">TXN-8F21C5</p>
      </div>
      <p className="mt-1 text-[13px] text-[#26241f]/55">Checkout · Order #2291 · 6 Dec 2026</p>

      <div className="mt-8 grid grid-cols-2 border-t-2 border-[#26241f]">
        <div className="border-r-2 border-[#26241f] pr-4 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#26241f]/55">Debit</p>
          {debits.map(([a, v]) => (
            <div key={a} className="mt-4">
              <p className="text-[13px]">{a}</p>
              <p className="font-mono text-[15px] font-medium">{v}</p>
            </div>
          ))}
        </div>
        <div className="pl-4 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#26241f]/55">Credit</p>
          {credits.map(([a, v]) => (
            <div key={a} className="mt-4">
              <p className="text-[13px]">{a}</p>
              <p className="font-mono text-[15px] font-medium">{v}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-[#26241f]/20 pt-4">
        <p className="text-[13px] text-[#26241f]/60">Difference</p>
        <p className="flex items-center gap-2 font-mono text-[15px] font-medium">
          0.00
          <span className="grid h-5 w-5 place-items-center rounded-full bg-forest-900 text-lime-300">
            <Icon name="check" className="h-3 w-3" strokeWidth={2.6} />
          </span>
        </p>
      </div>
    </div>
  );
}

export function SectionLabel({ index, children, tone = "dark" }) {
  return (
    <div className={`eyebrow flex items-center gap-3 ${tone === "dark" ? "text-slate-500" : "text-white/50"}`}>
      <span className={tone === "dark" ? "text-slate-900" : "text-lime-300"}>{index}</span>
      <span className={`h-px w-8 ${tone === "dark" ? "bg-slate-300" : "bg-white/20"}`} />
      {children}
    </div>
  );
}

export function CheckItem({ children, tone = "dark" }) {
  return (
    <li className="flex gap-3">
      <span
        className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full ${
          tone === "dark" ? "bg-forest-900 text-lime-300" : "bg-lime-300 text-forest-950"
        }`}
      >
        <Icon name="check" className="h-3 w-3" strokeWidth={2.4} />
      </span>
      <span>{children}</span>
    </li>
  );
}
