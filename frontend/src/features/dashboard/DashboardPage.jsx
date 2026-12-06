import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../shared/auth/AuthContext.jsx";
import { ROLES } from "../../shared/auth/roles.js";
import { formatBdt } from "../../shared/config.js";
import Icon from "../../shared/brand/Icon.jsx";
import { TransactionStatusBadge } from "../buyer/transactions/BuyerTransactionsPage.jsx";
import { fetchBuyerDashboardData } from "./api.js";

const ACTIONS = {
  [ROLES.BUYER]: [
    { to: "/transfer", icon: "send", title: "Send money", body: "Transfer to any account" },
    { to: "/atm", icon: "atm", title: "ATM", body: "Withdraw cash or check balance" },
    { to: "/accounts", icon: "wallet", title: "Accounts", body: "Balances and inquiry" },
    { to: "/transactions", icon: "list", title: "History", body: "Every payment, with status" },
  ],
  [ROLES.SELLER]: [
    { to: "/checkout-sessions", icon: "link", title: "Payment links", body: "Create and share a checkout" },
    { to: "/merchant", icon: "store", title: "Business profile", body: "Name and payout account" },
    { to: "/settlements", icon: "bank", title: "Payouts", body: "Daily payouts to your account" },
    { to: "/refunds", icon: "undo", title: "Refunds", body: "Money sent back to customers" },
  ],
  [ROLES.ADMIN]: [
    { to: "/admin/ops", icon: "pulse", title: "Monitoring", body: "Failures and stuck payments" },
    { to: "/admin/ledger", icon: "book", title: "Ledger", body: "Journal and statements" },
    { to: "/admin/adjustments", icon: "sliders", title: "Adjustments", body: "Reversals and refunds" },
    { to: "/admin/users", icon: "users", title: "Users", body: "Roles and access" },
    { to: "/admin/accounts", icon: "layers", title: "Accounts", body: "Open, freeze, close" },
    { to: "/admin/channels", icon: "radio", title: "Channels", body: "ATM, mobile and web" },
    { to: "/settlements", icon: "bank", title: "Payouts", body: "Run the daily business payout" },
    { to: "/admin/audit", icon: "eye", title: "Audit log", body: "Who did what, and when" },
  ],
};

const SECTION_TITLE = {
  [ROLES.BUYER]: "Personal",
  [ROLES.SELLER]: "Business",
  [ROLES.ADMIN]: "Operations",
};

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function ActionGrid({ items }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((a, i) => (
        <Link
          key={a.to + a.title}
          to={a.to}
          className="group relative animate-page-in overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lift"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <div className="flex items-start justify-between">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700 transition-colors duration-300 group-hover:bg-forest-900 group-hover:text-lime-300">
              <Icon name={a.icon} className="h-[18px] w-[18px]" />
            </span>
            <Icon
              name="arrowUpRight"
              className="h-4 w-4 text-slate-300 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-slate-900"
            />
          </div>
          <p className="mt-6 text-[15px] font-medium text-slate-950">{a.title}</p>
          <p className="mt-0.5 text-[13px] text-slate-500">{a.body}</p>
        </Link>
      ))}
    </div>
  );
}

function Panel({ title, action, children }) {
  return (
    <div className="card flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <h3 className="font-display text-[15px] font-medium tracking-tight text-slate-950">{title}</h3>
        {action}
      </div>
      <div className="flex-1 px-6 py-2">{children}</div>
    </div>
  );
}

function SkeletonRows({ n = 3 }) {
  return (
    <div className="space-y-4 py-4" aria-busy="true">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <div className="h-9 w-9 animate-pulse rounded-xl bg-slate-100" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 animate-pulse rounded-full bg-slate-100" />
            <div className="h-2.5 w-1/4 animate-pulse rounded-full bg-slate-100" />
          </div>
          <div className="h-3 w-20 animate-pulse rounded-full bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

function PanelLink({ to, children }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-1 text-[13px] font-medium text-slate-500 transition hover:text-slate-950">
      {children}
      <Icon name="arrow" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

const channelIcon = { ATM: "atm", MOBILE: "send", WEB: "link" };

export default function DashboardPage() {
  const { user, roles, hasRole } = useAuth();
  const isBuyer = hasRole(ROLES.BUYER);
  const isSeller = hasRole(ROLES.SELLER);
  const hasBankAccounts = isBuyer || isSeller;

  const [buyerWidgets, setBuyerWidgets] = useState({
    loading: false,
    accounts: [],
    accountsError: null,
    recentTransactions: [],
    transactionsError: null,
  });

  const loadBuyerWidgets = useCallback(async () => {
    if (!hasBankAccounts) return;
    setBuyerWidgets((prev) => ({ ...prev, loading: true }));
    const data = await fetchBuyerDashboardData({ withTransactions: isBuyer });
    setBuyerWidgets({ loading: false, ...data });
  }, [hasBankAccounts, isBuyer]);

  useEffect(() => {
    loadBuyerWidgets();
  }, [loadBuyerWidgets]);

  const firstName = (user?.fullName || "").split(" ")[0];
  const total = buyerWidgets.accounts.reduce((sum, a) => sum + Number(a.balance || 0), 0);
  const today = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  return (
    <div className="space-y-10">
      {/* Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow text-slate-500">{today}</p>
          <h1 className="mt-3 font-display text-[34px] font-medium leading-tight tracking-tighter text-slate-950 sm:text-[40px]">
            {greeting()}
            {firstName ? `, ${firstName}` : ""}.
          </h1>
        </div>
        <div className="flex gap-2">
          {hasRole(ROLES.BUYER) && (
            <Link to="/transfer" className="btn-primary">
              <Icon name="send" className="h-4 w-4" />
              Send money
            </Link>
          )}
          {hasRole(ROLES.SELLER) && (
            <Link to="/checkout-sessions" className="btn-primary">
              <Icon name="link" className="h-4 w-4" />
              New payment link
            </Link>
          )}
          {hasRole(ROLES.ADMIN) && !hasRole(ROLES.BUYER) && !hasRole(ROLES.SELLER) && (
            <Link to="/admin/ops" className="btn-primary">
              <Icon name="pulse" className="h-4 w-4" />
              Open monitoring
            </Link>
          )}
        </div>
      </div>

      {/* Balance hero: personal or business */}
      {hasBankAccounts && (
        <section className="relative overflow-hidden rounded-3xl bg-forest-900 p-7 text-white sm:p-9">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_120%_at_100%_0%,rgba(191,234,94,0.18),transparent_55%)]" />
          <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="eyebrow text-white/45">{isBuyer ? "Total balance" : "Business balance"}</p>
              {buyerWidgets.loading ? (
                <div className="mt-4 h-12 w-64 animate-pulse rounded-xl bg-white/10" />
              ) : (
                <p className="mt-3 font-display text-[44px] font-medium leading-none tracking-tighter sm:text-[56px]">
                  {formatBdt(total)}
                </p>
              )}
              <p className="mt-3 text-sm text-white/50">
                {isBuyer
                  ? `Across ${buyerWidgets.accounts.length} account${buyerWidgets.accounts.length === 1 ? "" : "s"}`
                  : "Payments reach this account at the daily payout"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {isBuyer ? (
                <Link to="/atm" className="btn-ghost-dark">
                  <Icon name="atm" className="h-4 w-4" />
                  ATM
                </Link>
              ) : (
                <Link to="/settlements" className="btn-ghost-dark">
                  <Icon name="bank" className="h-4 w-4" />
                  Payouts
                </Link>
              )}
              <Link to="/accounts" className="btn-light">
                <Icon name="wallet" className="h-4 w-4" />
                Accounts
              </Link>
            </div>
          </div>
        </section>
      )}

      {roles
        .filter((r) => ACTIONS[r])
        .map((r) => (
          <section key={r}>
            <h2 className="eyebrow mb-4 text-slate-500">{SECTION_TITLE[r]}</h2>
            <ActionGrid items={ACTIONS[r]} />
          </section>
        ))}

      {hasBankAccounts && (
        <section className={`grid gap-4 ${isBuyer ? "lg:grid-cols-[1fr_1.3fr]" : "lg:max-w-xl"}`}>
          <Panel title="Accounts" action={<PanelLink to="/accounts">All accounts</PanelLink>}>
            {buyerWidgets.loading ? (
              <SkeletonRows />
            ) : buyerWidgets.accountsError ? (
              <div className="py-6 text-sm text-slate-500">
                <p>{buyerWidgets.accountsError}</p>
                <Link to="/accounts" className="mt-2 inline-block font-medium text-slate-900 underline underline-offset-4">
                  Go to balance inquiry
                </Link>
              </div>
            ) : buyerWidgets.accounts.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-medium text-slate-700">
                  {isBuyer ? "You don't have an account yet." : "You don't have a business account yet."}
                </p>
                <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                  SwitchPay opens it for you with your opening deposit. It will show up here as soon as it's ready.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {buyerWidgets.accounts.map((acc) => {
                  const no = acc.accountNo || acc.account_no;
                  return (
                    <li key={acc.id || no} className="flex items-center gap-4 py-4">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-600">
                        <Icon name="wallet" className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-mono text-[13px] font-medium text-slate-950">{no}</p>
                        <p className="text-xs text-slate-500">
                          {acc.type || "SAVINGS"} · {acc.status || "ACTIVE"}
                        </p>
                      </div>
                      <span className="font-mono text-[14px] font-medium text-slate-950">{formatBdt(acc.balance)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          {isBuyer && (
          <Panel title="Recent activity" action={<PanelLink to="/transactions">View all</PanelLink>}>
            {buyerWidgets.loading ? (
              <SkeletonRows n={4} />
            ) : buyerWidgets.transactionsError ? (
              <div className="my-4 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700">
                <span>{buyerWidgets.transactionsError}</span>
                <button type="button" onClick={loadBuyerWidgets} className="font-medium underline underline-offset-4">
                  Retry
                </button>
              </div>
            ) : buyerWidgets.recentTransactions.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-500">No payments yet. Your activity will show up here.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {buyerWidgets.recentTransactions.map((txn) => (
                  <li key={txn.reference}>
                    <Link
                      to={`/transactions/${txn.reference}`}
                      className="group -mx-3 flex items-center gap-4 rounded-xl px-3 py-3.5 transition-colors hover:bg-slate-50"
                    >
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-600 transition-colors group-hover:bg-forest-900 group-hover:text-lime-300">
                        <Icon name={channelIcon[txn.channelCode] || "pulse"} className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-slate-950">
                          {(txn.type || "PAYMENT").replace(/_/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase())}
                        </p>
                        <p className="truncate font-mono text-[11px] text-slate-400">
                          {txn.channelCode || "SWITCH"} · {txn.reference}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        <span className="font-mono text-[13px] font-medium text-slate-950">{formatBdt(txn.amount)}</span>
                        <TransactionStatusBadge status={txn.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          )}
        </section>
      )}
    </div>
  );
}
