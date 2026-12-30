import { BadgeCheck, ClipboardList } from "lucide-react";
import type { SubmittedSurveyView } from "@/lib/surveys";

interface SubmittedSurveysReceiptProps {
  surveys: SubmittedSurveyView[];
}

/** Receipt view of past survey submissions with completion percentage (spec #87). */
export function SubmittedSurveysReceipt({ surveys }: SubmittedSurveysReceiptProps) {
  const submitted = surveys.filter((s) => s.submitted);
  return (
    <section aria-labelledby="submitted-surveys-heading" className="mt-6 rounded-2xl border border-cardBorder bg-white p-6 shadow-card">
      <h2 id="submitted-surveys-heading" className="flex items-center gap-2 font-serif text-lg font-bold text-headingOrange">
        <ClipboardList className="h-5 w-5" aria-hidden /> Submitted Surveys
      </h2>
      {submitted.length === 0 ? (
        <p className="mt-3 text-sm text-slate-600">No surveys submitted yet. Your completed surveys will appear here as receipts.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {submitted.map((s) => (
            <li key={s.survey} className="rounded-xl border border-cardBorder p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif font-bold text-academicNavy">{s.survey}</h3>
                {s.payload.subject ? <span className="rounded-full bg-stepperPanel px-2.5 py-0.5 text-xs font-bold text-stepperBlue">{s.payload.subject}</span> : null}
                <span className="ml-auto inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden /> Submitted · {s.completion}% complete
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-stepperPanel" role="progressbar" aria-valuenow={s.completion} aria-valuemin={0} aria-valuemax={100} aria-label={`${s.survey} progress`}>
                <div className="h-full rounded-full bg-tabActive" style={{ width: `${s.completion}%` }} />
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {Object.entries(s.payload.answers).map(([key, value]) => `${key}: ${value}/5`).join(" · ") || "No ratings recorded."}
              </p>
              {s.payload.comments ? <p className="mt-1 text-sm italic text-slate-600">“{s.payload.comments}”</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
