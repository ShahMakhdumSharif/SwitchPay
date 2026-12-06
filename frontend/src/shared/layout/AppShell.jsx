import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { ROLES } from "../auth/roles.js";
import Logo from "../brand/Logo.jsx";
import Icon from "../brand/Icon.jsx";

const { BUYER, SELLER, ADMIN } = ROLES;

const ROLE_LABEL = { [BUYER]: "Personal", [SELLER]: "Business", [ADMIN]: "Bank staff" };

const NAV_GROUPS = [
  {
    label: null,
    items: [{ to: "/dashboard", label: "Overview", icon: "home", roles: [BUYER, SELLER, ADMIN] }],
  },
  {
    label: "Money",
    items: [
      { to: "/accounts", label: "Accounts", icon: "wallet", roles: [BUYER, SELLER] },
      { to: "/atm", label: "ATM", icon: "atm", roles: [BUYER] },
      { to: "/transfer", label: "Send money", icon: "send", roles: [BUYER] },
      { to: "/transactions", label: "Transactions", icon: "list", roles: [BUYER, ADMIN] },
    ],
  },
  {
    label: "Business",
    items: [
      { to: "/merchant", label: "Business profile", icon: "store", roles: [SELLER] },
      { to: "/checkout-sessions", label: "Payment links", icon: "link", roles: [SELLER] },
      { to: "/settlements", label: "Payouts", icon: "bank", roles: [SELLER, ADMIN] },
      { to: "/refunds", label: "Refunds", icon: "undo", roles: [SELLER, ADMIN] },
    ],
  },
  {
    label: "Operations",
    items: [
      { to: "/admin/ops", label: "Monitoring", icon: "pulse", roles: [ADMIN] },
      { to: "/admin/ledger", label: "Ledger", icon: "book", roles: [ADMIN] },
      { to: "/admin/adjustments", label: "Adjustments", icon: "sliders", roles: [ADMIN] },
      { to: "/admin/accounts", label: "Accounts", icon: "layers", roles: [ADMIN] },
      { to: "/admin/channels", label: "Channels", icon: "radio", roles: [ADMIN] },
      { to: "/admin/users", label: "Users", icon: "users", roles: [ADMIN] },
      { to: "/admin/audit", label: "Audit log", icon: "eye", roles: [ADMIN] },
    ],
  },
];

const ALL_ITEMS = NAV_GROUPS.flatMap((g) => g.items.map((i) => ({ ...i, group: g.label })));

function findCurrent(pathname) {
  if (pathname.startsWith("/pay/")) return { label: "Pay", group: "Money" };
  if (pathname.startsWith("/transactions/")) return { label: "Transaction", group: "Money" };
  return ALL_ITEMS.filter((i) => pathname === i.to || pathname.startsWith(`${i.to}/`)).sort(
    (a, b) => b.to.length - a.to.length
  )[0];
}

function initials(name, email) {
  const src = (name || email || "?").trim();
  const parts = src.split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "?";
}

function Sidebar({ onNavigate }) {
  const { user, roles, hasAnyRole, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link to="/dashboard" onClick={onNavigate} aria-label="SwitchPay overview">
          <Logo />
        </Link>
      </div>

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 pb-6 pt-2" aria-label="App">
        {NAV_GROUPS.map((group) => {
          const items = group.items.filter((i) => hasAnyRole(i.roles));
          if (items.length === 0) return null;
          return (
            <div key={group.label || "root"}>
              {group.label && <p className="eyebrow mb-2 px-3 text-[10px] text-slate-400">{group.label}</p>}
              <ul className="space-y-0.5">
                {items.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        `group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all duration-200 ${
                          isActive
                            ? "bg-white text-slate-950 shadow-soft ring-1 ring-slate-900/[0.06]"
                            : "text-slate-600 hover:bg-slate-900/[0.04] hover:text-slate-950"
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            name={item.icon}
                            className={`h-[17px] w-[17px] transition-colors ${isActive ? "text-slate-950" : "text-slate-400 group-hover:text-slate-700"}`}
                          />
                          {item.label}
                          {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-forest-600" />}
                        </>
                      )}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 p-3">
        <div className="flex items-center gap-3 rounded-xl p-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-forest-900 font-display text-xs font-semibold text-lime-300">
            {initials(user?.fullName, user?.email)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-slate-950">{user?.fullName || "Signed in"}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
          </div>
          <button
            type="button"
            disabled={loggingOut}
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
          >
            <Icon name="logout" className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-1 flex flex-wrap gap-1 px-2">
          {roles.map((role) => (
            <span key={role} className="rounded-full bg-slate-200/70 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600">
              {ROLE_LABEL[role] || role}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AppShell({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const current = findCurrent(location.pathname);

  useEffect(() => {
    setDrawerOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  useEffect(() => {
    document.title = current?.label ? `${current.label} · SwitchPay` : "SwitchPay";
  }, [current?.label]);

  return (
    <div className="min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-paper lg:block">
        <Sidebar />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 animate-fade-in bg-slate-950/30 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 w-72 animate-page-in border-r border-slate-200 bg-paper shadow-lift">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-paper/80 backdrop-blur-xl">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-8">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-700 lg:hidden"
              aria-label="Open menu"
            >
              <Icon name="menu" className="h-4 w-4" />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[13px]">
              <Link to="/dashboard" className="text-slate-400 transition hover:text-slate-900">
                SwitchPay
              </Link>
              {current?.group && (
                <>
                  <span className="text-slate-300">/</span>
                  <span className="text-slate-400">{current.group}</span>
                </>
              )}
              {current && current.to !== "/dashboard" && (
                <>
                  <span className="text-slate-300">/</span>
                  <span className="truncate font-medium text-slate-900">{current.label}</span>
                </>
              )}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              
              <Link
                to="/"
                className="hidden rounded-full px-3 py-1.5 text-[13px] font-medium text-slate-500 transition hover:text-slate-900 sm:inline-flex"
              >
                Website
              </Link>
            </div>
          </div>
        </header>

        <main className="px-4 py-8 sm:px-8 lg:py-10">
          <div key={location.pathname} className="mx-auto max-w-6xl animate-page-in">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}
