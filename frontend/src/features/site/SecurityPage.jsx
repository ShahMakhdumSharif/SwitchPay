import React from "react";
import { Link } from "react-router-dom";
import Icon from "../../shared/brand/Icon.jsx";
import useReveal from "../../shared/brand/useReveal.js";
import { SectionLabel } from "./parts.jsx";

const CONTROLS = [
  {
    icon: "key",
    title: "Signed, short-lived sessions",
    body: "You sign in once and get a signed token that expires on its own. It lives only in the tab you opened, so closing the tab signs you out.",
  },
  {
    icon: "radio",
    title: "One switch behind every payment",
    body: "ATM withdrawals, mobile transfers and link payments each enter through their own channel, then pass the same checks in our payment switch: is the account active, is there enough money, is it within the limit. Only then does money move.",
  },
  {
    icon: "users",
    title: "Roles checked on the server",
    body: "Personal customers, business customers and bank staff see different screens, but the real check happens on every request. Hiding a button is never the only lock.",
  },
  {
    icon: "refresh",
    title: "No double charges",
    body: "Every transfer, withdrawal and payment carries a unique request ID. If the network drops and you retry, the money moves once.",
  },
  {
    icon: "book",
    title: "Append-only ledger",
    body: "Balances come from a double-entry journal. Entries are never edited or deleted, and corrections are posted as reversals.",
  },
  {
    icon: "eye",
    title: "Full audit trail",
    body: "Sign-ins, role changes, adjustments and reversals are written to an audit log with who did it and when.",
  },
  {
    icon: "lock",
    title: "Passwords stored as hashes",
    body: "We never store your password in plain text. It is hashed with a slow, salted algorithm before it reaches the database.",
  },
];

export default function SecurityPage() {
  useReveal();

  return (
    <>
      <section className="relative overflow-hidden bg-paper pb-24 pt-32 sm:pt-40">
        <div className="container-x relative text-center">
          <span className="mx-auto grid h-14 w-14 animate-page-in place-items-center rounded-2xl bg-forest-900 text-lime-300">
            <Icon name="shield" className="h-6 w-6" />
          </span>
          <h1 className="display mx-auto mt-8 max-w-4xl animate-page-in text-[52px] text-slate-950 text-balance sm:text-[80px]" style={{ animationDelay: "80ms" }}>
            Safe by default.
            <br />
            <span className="text-forest-700">Not by setting.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-xl animate-page-in text-[18px] leading-relaxed text-slate-600" style={{ animationDelay: "160ms" }}>
            Moving money means getting the boring parts right every time. Here is what happens behind every tap,
            withdrawal and checkout.
          </p>
        </div>
      </section>

      <section className="py-28 sm:py-36">
        <div className="container-x">
          <div className="reveal">
            <SectionLabel index="01">Controls</SectionLabel>
            <h2 className="display mt-6 max-w-3xl text-[40px] text-slate-950 sm:text-[56px]">Six things we never skip.</h2>
          </div>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
            {CONTROLS.map((c, i) => (
              <div key={c.title} className="reveal group bg-white p-8 transition-colors duration-300 hover:bg-slate-50 sm:p-10" style={{ "--d": `${(i % 3) * 80}ms` }}>
                <span className="grid h-11 w-11 place-items-center rounded-2xl border border-slate-200 text-slate-900 transition-all duration-500 group-hover:border-forest-900 group-hover:bg-forest-900 group-hover:text-lime-300">
                  <Icon name={c.icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-8 font-display text-xl font-medium tracking-tight text-slate-950">{c.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-28 sm:pb-36">
        <div className="container-x grid gap-4 lg:grid-cols-2">
          <div className="reveal relative overflow-hidden rounded-2xl bg-forest-900 p-8 text-white sm:p-12">
            <SectionLabel index="02" tone="light">
              Your part
            </SectionLabel>
            <h3 className="mt-6 font-display text-3xl font-medium tracking-tighter">Three habits that help.</h3>
            <ol className="mt-8 space-y-5 text-[15px] text-white/70">
              {[
                "Use a password you do not use anywhere else.",
                "Check the business name and amount before you pay a link.",
                "Sign out on shared computers. Closing the tab also works.",
              ].map((t, i) => (
                <li key={t} className="flex gap-4">
                  <span className="font-mono text-lime-300">0{i + 1}</span>
                  {t}
                </li>
              ))}
            </ol>
          </div>
          <div className="reveal card flex flex-col p-8 sm:p-12" style={{ "--d": "100ms" }}>
            <SectionLabel index="03">Something wrong?</SectionLabel>
            <h3 className="mt-6 font-display text-3xl font-medium tracking-tighter text-slate-950">
              A payment you do not recognise?
            </h3>
            <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
              Open the transaction from your history and note its reference. Our operations team can trace it
              through the ledger and reverse it if it should not have happened.
            </p>
            <div className="mt-auto pt-8">
              <Link to="/login" className="btn-primary">
                Sign in to check
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
