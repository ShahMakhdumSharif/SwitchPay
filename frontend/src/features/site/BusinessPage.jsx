import React from "react";
import { Link } from "react-router-dom";
import Icon from "../../shared/brand/Icon.jsx";
import useReveal from "../../shared/brand/useReveal.js";
import { CheckItem, CheckoutScreen, PaidNotice, Phone, SectionLabel, Stage } from "./parts.jsx";

function CheckoutScene() {
  return (
    <Stage className="h-[600px]">
      <div className="absolute left-1/2 top-10 -translate-x-1/2 rotate-[-3deg]">
        <Phone>
          <CheckoutScreen />
        </Phone>
      </div>
      <div className="absolute bottom-12 left-1/2 -translate-x-[15%] sm:translate-x-[-5%]">
        <div className="animate-float">
          <PaidNotice />
        </div>
      </div>
    </Stage>
  );
}

export default function BusinessPage() {
  useReveal();

  return (
    <>
      <section className="relative overflow-hidden bg-paper pb-20 pt-28 sm:pt-32">
        <div className="container-x relative grid grid-cols-1 items-center gap-16 lg:grid-cols-2">
          <div>
            <p className="eyebrow animate-page-in text-forest-700">SwitchPay business account</p>
            <h1 className="display mt-6 animate-page-in text-[52px] text-slate-950 text-balance sm:text-[76px]" style={{ animationDelay: "80ms" }}>
              Get paid by link.
              <br />
              <span className="text-forest-700">Settled on time.</span>
            </h1>
            <p className="mt-7 max-w-md animate-page-in text-[18px] leading-relaxed text-slate-600" style={{ animationDelay: "160ms" }}>
              No terminal to rent and no code to write. Create a payment link, send it by SMS, chat or email,
              watch it turn green when the customer pays, and see the money in your business account.
            </p>
            <div className="mt-9 flex animate-page-in flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
              <Link to="/register?role=SELLER" className="btn-primary !px-6 !py-3">
                Open a business account
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
              <Link to="/login" className="btn-ghost !px-6 !py-3">
                Seller sign in
              </Link>
            </div>
          </div>
          <div className="animate-page-in" style={{ animationDelay: "200ms" }}>
            <CheckoutScene />
          </div>
        </div>
      </section>

      <section className="py-28 sm:py-36">
        <div className="container-x">
          <div className="reveal">
            <SectionLabel index="01">The flow</SectionLabel>
            <h2 className="display mt-6 max-w-3xl text-[40px] text-slate-950 sm:text-[56px]">
              From link to payout in four steps.
            </h2>
          </div>
          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["store", "Open your account", "SwitchPay opens your business account. Add it to your business profile as your payout account."],
              ["link", "Share a link", "Set an amount and how long it stays open. Each payment gets its own link."],
              ["check", "Get paid", "The customer signs in and pays from their account. You see PAID and the reference number."],
              ["bank", "Daily payout", "Paid links are added up and credited to your business account, where you see the balance."],
            ].map(([icon, t, d], i) => (
              <div
                key={t}
                className="reveal card group p-7 transition-all duration-500 ease-out hover:-translate-y-1 hover:shadow-lift"
                style={{ "--d": `${i * 80}ms` }}
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-900 text-lime-300 transition-transform duration-500 group-hover:rotate-[-6deg]">
                    <Icon name={icon} className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-xs text-slate-400">0{i + 1}</span>
                </div>
                <h3 className="mt-10 font-display text-xl font-medium tracking-tight text-slate-950">{t}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-28 sm:pb-36">
        <div className="container-x grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="reveal card p-8 sm:p-12">
            <SectionLabel index="02">Refunds</SectionLabel>
            <h3 className="mt-6 font-display text-3xl font-medium tracking-tighter text-slate-950 sm:text-4xl">
              Refunds that go back the way they came.
            </h3>
            <ul className="mt-8 space-y-4 text-[15px] text-slate-700">
              <CheckItem>Refund the full amount or only part of it.</CheckItem>
              <CheckItem>Add a reason, so your team and the customer both know why.</CheckItem>
              <CheckItem>Each refund is its own ledger entry linked to the original payment.</CheckItem>
            </ul>
          </div>
          <div className="reveal relative overflow-hidden rounded-2xl bg-forest-900 p-8 text-white sm:p-12" style={{ "--d": "100ms" }}>
                        <SectionLabel index="03" tone="light">
              Daily payout
            </SectionLabel>
            <p className="relative mt-10 font-display text-6xl font-medium tracking-tighter">1 payout</p>
            <p className="relative mt-3 max-w-xs text-[15px] leading-relaxed text-white/60">
              Each payout pays everything owed to you as one credit to your business account, and lists every
              payment it covers.
            </p>
          </div>
        </div>
      </section>

      <section className="pb-28 sm:pb-36">
        <div className="container-x">
          <div className="reveal flex flex-col items-start justify-between gap-8 rounded-[32px] border border-slate-200 bg-white p-10 sm:p-14 md:flex-row md:items-center">
            <div>
              <h2 className="display text-[36px] text-slate-950 sm:text-[48px]">Start selling today.</h2>
              <p className="mt-3 text-[15px] text-slate-600">Free to register. Your first payment link takes a minute.</p>
            </div>
            <Link to="/register?role=SELLER" className="btn-primary !px-6 !py-3">
              Register your business
              <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
