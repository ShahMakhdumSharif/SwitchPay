import React from "react";
import { Link } from "react-router-dom";
import Logo from "../../shared/brand/Logo.jsx";
import Icon from "../../shared/brand/Icon.jsx";
import { PaidNotice, Stage, TAccount } from "../site/parts.jsx";

export function PasswordField({ id, label, value, onChange, autoComplete, error, hint }) {
  const [show, setShow] = React.useState(false);
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name="password"
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          required
          value={value}
          onChange={onChange}
          placeholder="••••••••"
          aria-invalid={error ? "true" : "false"}
          className={`field pr-12 ${error ? "!border-red-500" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
          aria-label={show ? "Hide password" : "Show password"}
        >
          <Icon name={show ? "eyeOff" : "eye"} className="h-4 w-4" />
        </button>
      </div>
      {error ? (
        <p className="mt-1.5 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-slate-500">{hint}</p>
      ) : null}
    </div>
  );
}

export function Notice({ tone = "info", children }) {
  const tones = {
    info: "border-amber-200 bg-amber-50 text-amber-900",
    ok: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-red-200 bg-red-50 text-red-800",
  };
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`mb-6 animate-pop-in rounded-xl border px-4 py-3 text-[13px] ${tones[tone]}`}>
      {children}
    </div>
  );
}

export default function AuthLayout({ title, subtitle, children, footer }) {
  React.useEffect(() => {
    document.title = `${title} · SwitchPay`;
  }, [title]);

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1fr_1.05fr]">
      {/* Form side */}
      <div className="flex flex-col px-6 py-6 sm:px-12">
        <div className="flex items-center justify-between">
          <Link to="/" aria-label="SwitchPay home">
            <Logo />
          </Link>
          <Link to="/" className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 transition hover:text-slate-900">
            <Icon name="arrow" className="h-3.5 w-3.5 rotate-180 transition-transform group-hover:-translate-x-0.5" />
            Back to site
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
          <div className="animate-page-in">
            <h1 className="font-display text-[34px] font-medium leading-tight tracking-tighter text-slate-950">{title}</h1>
            {subtitle && <p className="mt-2 text-[15px] text-slate-500">{subtitle}</p>}
          </div>
          <div className="mt-9 animate-page-in" style={{ animationDelay: "90ms" }}>
            {children}
          </div>
          {footer && (
            <div className="mt-8 animate-page-in text-sm text-slate-500" style={{ animationDelay: "160ms" }}>
              {footer}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Icon name="lock" className="h-3.5 w-3.5" />
          Encrypted connection. Your session ends when you close this tab.
        </div>
      </div>

      {/* Brand side */}
      <aside className="relative hidden p-3 lg:block">
        <Stage className="flex h-full flex-col justify-between p-10 xl:p-14">
          <p className="relative text-[13px] text-white/60">ATM · Mobile · Web checkout</p>

          <div className="relative mx-auto w-full max-w-sm">
            <TAccount className="rotate-[-3deg]" />
            <div className="absolute -bottom-8 -right-6 animate-float">
              <PaidNotice />
            </div>
          </div>

          <p className="relative font-display text-[34px] font-medium leading-[1.1] tracking-tighter text-white xl:text-[40px]">
            Every payment is written twice,
            <span className="text-lime-300"> so your balance is never a guess.</span>
          </p>
        </Stage>
      </aside>
    </div>
  );
}
