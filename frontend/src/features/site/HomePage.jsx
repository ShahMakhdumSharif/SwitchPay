import React from "react";
import { Link } from "react-router-dom";
import Icon from "../../shared/brand/Icon.jsx";
import useReveal from "../../shared/brand/useReveal.js";
import { CheckItem, HeroScene, SectionLabel, TAccount } from "./parts.jsx";

const CHANNELS = [
  {
    code: "ATM",
    title: "Cash when you need it",
    body: "Withdraw cash or check your balance at any SwitchPay ATM. The balance check, the withdrawal and the ledger entry happen in one step, so a dropped connection never leaves cash unaccounted for.",
    meta: ["Balance inquiry", "Withdraw"],
    tone: "from-amber-200/70",
  },
  {
    code: "MOBILE",
    title: "Mobile banking",
    body: "Send money to any SwitchPay account in seconds. Pressing send twice on a slow network still moves the money once.",
    meta: ["Transfers", "Receipts", "History"],
    tone: "from-sky-200/70",
  },
  {
    code: "WEB",
    title: "Pay by link",
    body: "Business customers create a payment link and share it. The customer signs in, picks an account and pays. The business sees PAID in the same second, and the money reaches its business account at the daily payout.",
    meta: ["Payment links", "Refunds", "Daily payout"],
    tone: "from-lime-200",
  },
];

const TICKER = [
  "ATM withdrawals",
  "Mobile transfers",
  "Web checkout",
  "Merchant settlement",
  "Refunds",
  "Reversals",
  "Double-entry ledger",
  "Audit trail",
  "Role-based access",
];

export default function HomePage() {
  useReveal();

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-paper pb-20 pt-28 sm:pt-32">
        <div className="container-x relative">
          <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-[1.05fr_1fr]">
            <div>
              <Link
                to="/business"
                className="group inline-flex animate-page-in items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pl-1 pr-3 text-[13px] text-slate-600 transition hover:border-slate-400"
              >
                <span className="rounded-full bg-lime-300 px-2 py-0.5 text-[11px] font-semibold text-forest-950">New</span>
                Payment links for merchants
                <Icon name="arrow" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </Link>

              <h1
                className="display mt-7 animate-page-in text-[52px] text-slate-950 text-balance sm:text-[72px] lg:text-[88px]"
                style={{ animationDelay: "80ms" }}
              >
                Every taka.
                <br />
                One bank.
                <br />
                <span className="text-forest-700">One ledger.</span>
              </h1>

              <p
                className="mt-7 max-w-[30rem] animate-page-in text-[18px] leading-relaxed text-slate-600"
                style={{ animationDelay: "160ms" }}
              >
                SwitchPay is a bank for personal and business customers. ATM withdrawals, mobile transfers and
                payment links all run through our own payment switch, which writes every payment to a
                double-entry ledger before it says yes.
              </p>

              <div className="mt-9 flex animate-page-in flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
                <Link to="/register" className="btn-primary !px-6 !py-3">
                  Open an account
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
                <Link to="/register?role=SELLER" className="btn-ghost !px-6 !py-3">
                  Open a business account
                </Link>
              </div>

              <dl
                className="mt-14 grid max-w-md animate-page-in grid-cols-3 gap-6 border-t border-slate-200 pt-6"
                style={{ animationDelay: "320ms" }}
              >
                {[
                  ["3", "ways to pay"],
                  ["BDT", "taka, end to end"],
                  ["0.00", "books out of balance"],
                ].map(([v, k]) => (
                  <div key={k}>
                    <dt className="sr-only">{k}</dt>
                    <dd className="font-display text-2xl font-medium tracking-tight">{v}</dd>
                    <dd className="mt-1 text-[13px] text-slate-500">{k}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="animate-page-in" style={{ animationDelay: "200ms" }}>
              <HeroScene />
            </div>
          </div>
        </div>
      </section>

      {/* TICKER */}
      <div className="overflow-hidden border-b border-slate-200 bg-white py-5">
        <div className="mask-fade-x">
          <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
            {[...TICKER, ...TICKER].map((t, i) => (
              <span key={i} className="eyebrow flex items-center gap-10 text-slate-500">
                {t}
                <span className="h-1 w-1 rounded-full bg-slate-300" />
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* CHANNELS */}
      <section id="channels" className="scroll-mt-20 py-28 sm:py-36">
        <div className="container-x">
          <div className="reveal grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-end">
            <div>
              <SectionLabel index="01">Channels</SectionLabel>
              <h2 className="display mt-6 text-[40px] text-slate-950 sm:text-[56px]">
                Three ways in.
                <br />
                <span className="text-slate-400">The same rules.</span>
              </h2>
            </div>
            <p className="max-w-lg text-[17px] leading-relaxed text-slate-600 lg:justify-self-end">
              A withdrawal at a machine, a transfer from a phone and a checkout on a website all go through the
              same checks, the same limits and the same ledger. Nothing is special-cased.
            </p>
          </div>

          <div className="mt-16 grid gap-4 md:grid-cols-3">
            {CHANNELS.map((c, i) => (
              <article
                key={c.code}
                className="reveal group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-7 transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-lift"
                style={{ "--d": `${i * 90}ms` }}
              >
                <div
                  className={`pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b ${c.tone} to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100`}
                />
                <div className="relative flex items-center justify-between">
                  <span className="rounded-full border border-slate-900/10 bg-white/70 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-900 backdrop-blur">
                    {c.code}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">0{i + 1}</span>
                </div>
                <h3 className="relative mt-24 font-display text-[26px] font-medium tracking-tighter text-slate-950">
                  {c.title}
                </h3>
                <p className="relative mt-3 text-[15px] leading-relaxed text-slate-600">{c.body}</p>
                <div className="relative mt-8 flex flex-wrap gap-1.5 border-t border-slate-100 pt-5">
                  {c.meta.map((m) => (
                    <span key={m} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">
                      {m}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* BUYERS & SELLERS */}
      <section className="pb-28 sm:pb-36">
        <div className="container-x">
          <div className="reveal">
            <SectionLabel index="02">Personal & business</SectionLabel>
            <h2 className="display mt-6 max-w-3xl text-[40px] text-slate-950 sm:text-[56px]">
              Built for both sides of the counter.
            </h2>
          </div>

          <div className="mt-14 grid gap-4 lg:grid-cols-2">
            <div className="reveal card flex flex-col p-8 sm:p-10">
              <p className="eyebrow text-slate-500">Personal account</p>
              <h3 className="mt-4 font-display text-3xl font-medium tracking-tighter text-slate-950">
                Your money, where you are.
              </h3>
              <ul className="mt-8 space-y-4 text-[15px] text-slate-700">
                <CheckItem>See your balance in real time, in taka.</CheckItem>
                <CheckItem>Send to another account from your phone in a few taps.</CheckItem>
                <CheckItem>Pay a business by link and get a receipt with a reference number.</CheckItem>
                <CheckItem>See every payment with its status, channel and timestamp.</CheckItem>
              </ul>
              <div className="mt-auto pt-10">
                <Link to="/register" className="btn-primary">
                  Open a personal account
                  <Icon name="arrow" className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div
              className="reveal relative flex flex-col overflow-hidden rounded-2xl bg-forest-900 p-8 text-white sm:p-10"
              style={{ "--d": "100ms" }}
            >
                            <p className="eyebrow relative text-white/45">Business account</p>
              <h3 className="relative mt-4 font-display text-3xl font-medium tracking-tighter">
                Get paid by link. See it in your account.
              </h3>
              <ul className="relative mt-8 space-y-4 text-[15px] text-white/75">
                <CheckItem tone="light">Create a payment link with an amount and share it.</CheckItem>
                <CheckItem tone="light">See it turn PAID as soon as the customer pays.</CheckItem>
                <CheckItem tone="light">Refunds go in full or in part straight back to the customer.</CheckItem>
                <CheckItem tone="light">A daily payout credits your business account, and you see the balance.</CheckItem>
              </ul>
              <div className="relative mt-auto flex flex-wrap gap-3 pt-10">
                <Link to="/register?role=SELLER" className="btn-light">
                  Register a business
                </Link>
                <Link to="/business" className="btn-ghost-dark">
                  How it works
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LEDGER */}
      <section className="relative overflow-hidden bg-forest-900 py-28 text-white sm:py-36">
        <div className="container-x relative grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
          <div className="reveal">
            <SectionLabel index="03" tone="light">
              The ledger
            </SectionLabel>
            <h2 className="display mt-6 text-[40px] sm:text-[56px]">
              Nothing is approved until both sides post.
            </h2>
            <p className="mt-6 max-w-lg text-[17px] leading-relaxed text-white/60">
              Every payment becomes a journal entry with matching debits and credits. If the books would not
              balance, the payment does not go through. Mistakes are corrected with a reversal, never an edit.
            </p>
            <div className="mt-10 grid max-w-lg grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10">
              {[
                ["Append-only", "Entries are never updated or deleted."],
                ["Reversible", "Corrections post a new opposite entry."],
                ["Traceable", "Every line points back to its payment."],
                ["Reconciled", "Statements rebuild from the journal."],
              ].map(([t, d]) => (
                <div key={t} className="bg-forest-900 p-5">
                  <p className="font-display text-[15px] font-medium">{t}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-white/50">{d}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="reveal" style={{ "--d": "120ms" }}>
            <TAccount className="mx-auto max-w-md rotate-[-2deg] transition-transform duration-700 ease-out hover:rotate-0" />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-28 sm:py-36">
        <div className="container-x">
          <div className="reveal flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <SectionLabel index="04">Getting started</SectionLabel>
              <h2 className="display mt-6 text-[40px] text-slate-950 sm:text-[56px]">Ready in a minute.</h2>
            </div>
            <Link to="/security" className="link-underline self-start text-sm font-medium text-slate-900 md:self-auto">
              Read how we keep it safe →
            </Link>
          </div>

          <ol className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 md:grid-cols-3">
            {[
              ["Create your account", "Choose Personal or Business, add your name and email, set a strong password."],
              ["Get your account", "SwitchPay opens your account with your opening deposit. Business customers add their account to their business profile for payouts."],
              ["Move money", "Withdraw, transfer, pay a link or share one. Every step leaves a receipt."],
            ].map(([t, d], i) => (
              <li key={t} className="reveal bg-white p-8 sm:p-10" style={{ "--d": `${i * 90}ms` }}>
                <span className="font-mono text-sm text-slate-400">0{i + 1}</span>
                <h3 className="mt-10 font-display text-xl font-medium tracking-tight text-slate-950">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-28 sm:pb-36">
        <div className="container-x">
          <div className="reveal relative overflow-hidden rounded-[32px] bg-lime-300 px-8 py-20 text-center text-forest-950 sm:px-16 sm:py-28">
            <h2 className="display relative mx-auto max-w-3xl text-[40px] sm:text-[64px]">
              Open an account.
              <br />
              <span className="text-forest-700">Move your first taka today.</span>
            </h2>
            <div className="relative mt-10 flex flex-wrap justify-center gap-3">
              <Link to="/register" className="btn-primary !px-6 !py-3">
                Get started
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-ghost !border-forest-950/25 !px-6 !py-3">
                I already have an account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
