import React, { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../shared/auth/AuthContext.jsx";
import Icon from "../../shared/brand/Icon.jsx";
import AuthLayout, { Notice, PasswordField } from "./AuthLayout.jsx";

// only send people back to in-app paths, never to an outside URL
function safeReturnPath(from) {
  const path = from?.pathname;
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) return "/dashboard";
  if (path === "/" || path === "/login" || path === "/register") return "/dashboard";
  return `${path}${from.search || ""}`;
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isExpired = searchParams.get("expired") === "1";
  const isRegistered = searchParams.get("registered") === "1";
  const returnTo = safeReturnPath(location.state?.from);
  const goingToPay = returnTo.startsWith("/pay/");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(returnTo, { replace: true });
    } catch (err) {
      setErrorMsg(err?.message || "Invalid email or password");
      setFieldErrors(err?.fieldErrorMap || {});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={goingToPay ? "Sign in to finish your payment." : "Sign in to your SwitchPay account."}
      footer={
        <>
          New to SwitchPay?{" "}
          <Link to="/register" className="font-medium text-slate-900 underline decoration-slate-300 underline-offset-4 transition hover:decoration-slate-900">
            Create an account
          </Link>
        </>
      }
    >
      {isExpired && <Notice>Your session ended. Sign in again to continue.</Notice>}
      {isRegistered && <Notice tone="ok">Your account is ready. Sign in with the email and password you chose.</Notice>}
      {errorMsg && <Notice tone="error">{errorMsg}</Notice>}

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label htmlFor="login-email" className="label">
            Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            autoComplete="email"
            autoFocus
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={fieldErrors.email ? "true" : "false"}
            className={`field ${fieldErrors.email ? "!border-red-500" : ""}`}
          />
          {fieldErrors.email && <p className="mt-1.5 text-xs text-red-600">{fieldErrors.email}</p>}
        </div>

        <PasswordField
          id="login-password"
          label="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          error={fieldErrors.password}
        />

        <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
          {submitting ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Signing in
            </>
          ) : (
            <>
              Sign in
              <Icon name="arrow" className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthLayout>
  );
}
