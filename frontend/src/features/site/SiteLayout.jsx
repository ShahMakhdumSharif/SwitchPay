import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import Logo from "../../shared/brand/Logo.jsx";
import Icon from "../../shared/brand/Icon.jsx";
import { useAuth } from "../../shared/auth/AuthContext.jsx";

const LINKS = [
  { to: "/", label: "Product", end: true },
  { to: "/business", label: "Business" },
  { to: "/security", label: "Security" },
];

function SiteNav() {
  const { isAuthenticated } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={`transition-all duration-500 ease-out ${
          scrolled || open
            ? "border-b border-slate-200/80 bg-paper/85 backdrop-blur-xl"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <nav className="container-x flex h-16 items-center justify-between" aria-label="Main">
          <Link to="/" aria-label="SwitchPay home" className="shrink-0">
            <Logo />
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors duration-200 ${
                    isActive ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-900/[0.05] hover:text-slate-950"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="hidden items-center gap-2 md:flex">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary !py-2 text-[13px]">
                Open dashboard
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full px-4 py-2 text-[13px] font-medium text-slate-700 transition hover:text-slate-950"
                >
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary !py-2 text-[13px]">
                  Open account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-slate-300 text-slate-900 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
        </nav>

        {open && (
          <div className="container-x animate-fade-in pb-6 md:hidden">
            <div className="flex flex-col divide-y divide-slate-200 border-t border-slate-200">
              {LINKS.map((l) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.end}
                  className="flex items-center justify-between py-4 font-display text-2xl tracking-tight text-slate-950"
                >
                  {l.label}
                  <Icon name="arrowUpRight" className="h-5 w-5 text-slate-400" />
                </NavLink>
              ))}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {isAuthenticated ? (
                <Link to="/dashboard" className="btn-primary col-span-2">
                  Open dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost">
                    Sign in
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Open account
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

function SiteFooter() {
  const year = new Date().getFullYear();
  const cols = [
    {
      title: "Product",
      links: [
        { to: "/", label: "Overview" },
        { to: "/business", label: "Payment links" },
        { to: "/business", label: "Settlements" },
        { to: "/security", label: "Security" },
      ],
    },
    {
      title: "Customers",
      links: [
        { to: "/register", label: "Open a personal account" },
        { to: "/register?role=SELLER", label: "Open a business account" },
        { to: "/login", label: "Sign in" },
      ],
    },
    {
      title: "Channels",
      links: [
        { to: "/#channels", label: "ATM" },
        { to: "/#channels", label: "Mobile" },
        { to: "/#channels", label: "Web checkout" },
      ],
    },
  ];

  return (
    <footer className="relative overflow-hidden bg-forest-950 text-white">
      <div className="container-x grid gap-12 pb-10 pt-20 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <Logo tone="light" />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/50">
            A bank for everyday money and small business in Bangladesh. Accounts, ATMs, mobile banking and payment links, on one ledger.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5">
            <span className="text-[12px] text-white/60">ATM · Mobile · Web checkout</span>
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.title}>
            <p className="eyebrow text-white/40">{c.title}</p>
            <ul className="mt-4 space-y-3 text-sm">
              {c.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="link-underline text-white/70 transition hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="container-x">
        <p
          aria-hidden="true"
          className="select-none whitespace-nowrap font-display text-[19vw] font-semibold leading-[0.8] tracking-[-0.06em] text-white/[0.04] md:text-[17.5vw] xl:text-[220px]"
        >
          SwitchPay
        </p>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col gap-2 py-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono">© {year} SwitchPay. All amounts in BDT.</span>
          <span className="font-mono">Built in Bangladesh</span>
        </div>
      </div>
    </footer>
  );
}

const TITLES = {
  "/": "SwitchPay — Personal and business banking",
  "/business": "Business accounts · SwitchPay",
  "/security": "Security · SwitchPay",
};

export default function SiteLayout() {
  const location = useLocation();

  useEffect(() => {
    document.title = TITLES[location.pathname] || TITLES["/"];
  }, [location.pathname]);

  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen bg-paper">
      <SiteNav />
      <main key={location.pathname} className="animate-fade-in">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}
