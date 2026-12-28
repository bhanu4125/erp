import { Pencil } from "lucide-react";
import type { StudentProfile } from "@/lib/types";

interface AcademicDetailsProps {
  profile: StudentProfile;
  onEdit?: () => void;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className="font-serif text-[15px] text-slate-700">{label}:</span>
      <span className="font-serif text-[15px] font-bold text-academicNavy">{value}</span>
    </div>
  );
}

export function AcademicDetails({ profile, onEdit }: AcademicDetailsProps) {
  return (
    <section aria-labelledby="academic-heading" className="rounded-xl">
      <div className="flex flex-wrap items-center gap-3">
        <h3 id="academic-heading" className="font-serif text-xl font-bold text-headingOrange">
          Academic Details
        </h3>
        <span className="rounded-full bg-headingOrange px-3 py-0.5 text-xs font-bold text-white">
          {profile.status}
        </span>
        <button
          type="button"
          onClick={onEdit}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-editGreen px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-editGreenHover"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden />
          Edit
        </button>
      </div>
      <hr className="my-3 border-cardBorder" />
      <div className="grid gap-2 sm:grid-cols-2">
        <Row label="Batch" value={profile.batch} />
        <Row label="Course" value={profile.course} />
        <Row label="Branch" value={profile.branch} />
        <Row label="Academic Year" value={profile.academicYear} />
        <Row label="Year & Semester" value={profile.yearSemester} />
        <Row label="Section" value={profile.section} />
        <Row label="Seat Type" value={profile.seatType} />
      </div>
    </section>
  );
}
