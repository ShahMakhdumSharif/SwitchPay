import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../shared/auth/AuthContext.jsx";
import { ROLES, SELF_REGISTER_ROLES } from "../../shared/auth/roles.js";
import Icon from "../../shared/brand/Icon.jsx";
import AuthLayout, { Notice, PasswordField } from "./AuthLayout.jsx";

const ROLE_COPY = {
  [ROLES.BUYER]: { icon: "wallet", title: "Personal", body: "Pay, transfer and use ATMs" },
  [ROLES.SELLER]: { icon: "store", title: "Business", body: "Take payments by link" },
};

function strength(pw) {
  let s = 0;
  if (pw.length >= 6) s += 1;
  if (pw.length >= 10) s += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s += 1;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s += 1;
  return s;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialRole = SELF_REGISTER_ROLES.includes(searchParams.get("role")) ? searchParams.get("role") : ROLES.BUYER;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(initialRole);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const score = strength(password);
  const scoreLabel = ["Too short", "Weak", "Fair", "Good", "Strong"][score];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });
      navigate("/login?registered=1", { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || "We could not create your account. Please try again.");
      setFieldErrors(err?.fieldErrorMap || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="It takes about a minute. No card needed."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900">
            Sign in
          </Link>
        </>
      }
    >
      {errorMsg && <Notice tone="error">{errorMsg}</Notice>}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <fieldset>
          <legend className="label">Account type</legend>
          <div className="grid grid-cols-2 gap-2">
            {SELF_REGISTER_ROLES.map((r) => {
              const c = ROLE_COPY[r];
              const active = role === r;
              return (
                <label
                  key={r}
                  className={`relative cursor-pointer rounded-2xl border p-4 transition-all duration-200 ${
                    active ? "border-slate-950 bg-white shadow-soft" : "border-slate-200 bg-white/50 hover:border-slate-400"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={active}
                    onChange={() => setRole(r)}
                    className="sr-only"
                  />
                  <span
                    className={`grid h-9 w-9 place-items-center rounded-xl transition-colors ${
                      active ? "bg-forest-900 text-lime-300" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon name={c.icon} className="h-[18px] w-[18px]" />
                  </span>
                  <span className="mt-3 block text-sm font-medium text-slate-950">{c.title}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{c.body}</span>
                  <span
                    className={`absolute right-3 top-3 grid h-4 w-4 place-items-center rounded-full border transition-all ${
                      active ? "border-slate-950 bg-slate-950" : "border-slate-300"
                    }`}
                  >
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />}
                  </span>
                </label>
              );
            })}
          </div>
          {fieldErrors.role && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.role}</p>}
        </fieldset>

        <div>
          <label htmlFor="reg-fullName" className="label">
            Full name
          </label>
          <input
            id="reg-fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={`field ${fieldErrors.fullName ? "!border-red-500" : ""}`}
          />
          {fieldErrors.fullName && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.fullName}</p>}
        </div>

        <div>
          <label htmlFor="reg-email" className="label">
            Email
          </label>
          <input
            id="reg-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={`field ${fieldErrors.email ? "!border-red-500" : ""}`}
          />
          {fieldErrors.email && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.email}</p>}
        </div>

        <div>
          <PasswordField
            id="reg-password"
            label="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            error={fieldErrors.password}
          />
          {!fieldErrors.password && (
            <div className="mt-2.5 flex items-center gap-3" aria-live="polite">
              <div className="flex flex-1 gap-1">
                {[1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                      score >= i ? (score <= 1 ? "bg-red-400" : score === 2 ? "bg-amber-400" : "bg-forest-600") : "bg-slate-200"
                    }`}
                  />
                ))}
              </div>
              <span className="w-20 text-right text-xs text-slate-500">{password ? scoreLabel : "6+ characters"}</span>
            </div>
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
          {submitting ? "Creating account" : role === ROLES.SELLER ? "Create business account" : "Create account"}
          {!submitting && <Icon name="arrow" className="h-4 w-4" />}
        </button>
      </form>
    </AuthLayout>
  );
}
