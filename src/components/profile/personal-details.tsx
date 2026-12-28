import { Pencil } from "lucide-react";
import type { StudentProfile } from "@/lib/types";

interface PersonalDetailsProps {
  profile: StudentProfile;
  onEdit?: () => void;
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className="font-serif text-[15px] text-slate-700">{label}:</span>
      <span className="break-all font-serif text-[15px] font-bold text-academicNavy">{value}</span>
    </div>
  );
}

export function PersonalDetails({ profile, onEdit }: PersonalDetailsProps) {
  return (
    <section aria-labelledby="personal-heading" className="rounded-xl">
      <div className="flex items-center gap-3">
        <h3 id="personal-heading" className="font-serif text-xl font-bold text-headingOrange">
          Personal Details
        </h3>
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
        <Row label="phone" value={profile.phone} />
        <Row label="email" value={profile.email} />
        <Row label="seat type" value={profile.seatType.toLowerCase()} />
        {profile.address ? <Row label="address" value={profile.address} /> : null}
      </div>
    </section>
  );
}
