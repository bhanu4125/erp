export function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile" className="animate-pulse space-y-4">
      <div className="h-10 w-full rounded-xl bg-slate-200" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4 rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
          <div className="mx-auto h-36 w-36 rounded-full bg-slate-200" />
          <div className="mx-auto h-6 w-64 rounded bg-slate-200" />
          <div className="mx-auto h-4 w-40 rounded bg-slate-200" />
          <div className="h-4 w-3/4 rounded bg-slate-200" />
          <div className="h-4 w-2/3 rounded bg-slate-200" />
          <div className="h-4 w-1/2 rounded bg-slate-200" />
        </div>
        <div className="space-y-4 rounded-2xl border border-cardBorder bg-stepperPanel p-6">
          <div className="h-9 w-9 rounded-full bg-slate-200" />
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-5/6 rounded bg-slate-200" />
          <div className="h-4 w-4/6 rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export function TabSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading section" className="animate-pulse space-y-3 rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
      <div className="h-6 w-1/3 rounded bg-slate-200" />
      <div className="h-4 w-full rounded bg-slate-200" />
      <div className="h-4 w-4/5 rounded bg-slate-200" />
      <div className="h-32 w-full rounded bg-slate-200" />
    </div>
  );
}
