import Link from "next/link";
import { DEMO_STUDENT } from "@/lib/types";
import { PROFILE_TABS, SIDEBAR_LINKS } from "@/lib/nav";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <h1 className="font-serif text-2xl font-black text-academicNavy">
          Welcome, {DEMO_STUDENT.name}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          {DEMO_STUDENT.course} · {DEMO_STUDENT.branch} · {DEMO_STUDENT.yearSemester} · {DEMO_STUDENT.section}
        </p>
        <Link
          href="/dashboard/profile"
          className="mt-4 inline-block rounded-lg bg-tabActive px-4 py-2 text-sm font-semibold text-white hover:opacity-90"
        >
          View My Profile
        </Link>
      </section>

      <section aria-labelledby="dash-tabs" className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <h2 id="dash-tabs" className="font-serif text-lg font-bold text-headingOrange">Profile Sections</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {PROFILE_TABS.map((t) => (
            <Link key={t.slug} href={t.href} className="rounded-full border border-cardBorder px-3 py-1.5 text-xs font-semibold text-academicNavy hover:border-tabActive">
              {t.label}
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="dash-pages" className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
        <h2 id="dash-pages" className="font-serif text-lg font-bold text-headingOrange">ERP Pages</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {SIDEBAR_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full border border-cardBorder px-3 py-1.5 text-xs font-semibold text-academicNavy hover:border-tabActive">
              {l.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
