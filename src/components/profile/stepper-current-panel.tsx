import type { StudentProfile } from "@/lib/types";

export function StepperCurrentPanel({ profile }: { profile: StudentProfile }) {
  const rows: Array<[string, string]> = [
    ["Batch", profile.batch],
    ["Branch", profile.branch],
    ["Academic Year", profile.academicYear],
    ["Year & Semester", profile.yearSemester],
    ["Section", profile.section],
  ];
  return (
    <div>
      <div className="space-y-2">
        {rows.map(([label, value]) => (
          <p key={label} className="text-sm">
            <span className="font-serif text-slate-600">{label}: </span>
            <span className="font-serif font-bold text-academicNavy">{value}</span>
          </p>
        ))}
      </div>
    </div>
  );
}
