import React from "react";
import { Link } from "react-router-dom";
import Icon from "../brand/Icon.jsx";

export function ErrorScreen({ code, title, body, children }) {
  return (
    <div className="flex min-h-[65vh] items-center justify-center">
      <div className="max-w-md text-center">
        <p className="font-display text-[120px] font-medium leading-none tracking-[-0.06em] text-slate-200">{code}</p>
        <h1 className="mt-2 font-display text-3xl font-medium tracking-tighter text-slate-950">{title}</h1>
        <p className="mx-auto mt-3 max-w-sm text-[15px] leading-relaxed text-slate-500">{body}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <Link to="/dashboard" className="btn-primary">
            <Icon name="arrow" className="h-4 w-4 rotate-180" />
            Back to overview
          </Link>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function NotFound() {
  return (
    <ErrorScreen
      code="404"
      title="This page does not exist"
      body="The link may be old or mistyped. Everything you need is in the menu on the left."
    />
  );
}
