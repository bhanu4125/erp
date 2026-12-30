import type { ReactNode } from "react";

interface PageShellProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

/** Standard card shell for sidebar pages (Phase 3), matching tab surface tokens. */
export function PageShell({ title, description, actions, children }: PageShellProps) {
  return (
    <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-xl font-black text-academicNavy">{title}</h1>
          {description ? <p className="mt-1 text-sm text-slate-600">{description}</p> : null}
        </div>
        {actions}
      </div>
      {children}
    </section>
  );
}
