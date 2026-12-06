// Usage: <PageHeader title="Channels" subtitle="ATM, mobile and web entry points" actions={<Button>New channel</Button>} />
import React from "react";

export default function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="eyebrow mb-2 text-slate-500">{eyebrow}</p>}
        <h1 className="font-display text-[28px] font-medium leading-tight tracking-tighter text-slate-950 sm:text-[32px]">
          {title}
        </h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
