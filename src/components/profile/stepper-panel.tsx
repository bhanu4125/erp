"use client";

import { Plus } from "lucide-react";
import type { StudentProfile } from "@/lib/types";
import { StepperCurrentPanel } from "./stepper-current-panel";

interface StepperPanelProps {
  profile: StudentProfile;
  onAddCollege?: () => void;
  onAddSchool?: () => void;
}

function StepCircle({ n }: { n: number }) {
  return (
    <span aria-hidden className="z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-stepperBlue text-sm font-black text-white shadow">
      {n}
    </span>
  );
}

function EmptyStep({ title, info, board, marks, onAdd }: { title: string; info: string; board: string; marks: string; onAdd?: () => void }) {
  const empty = !info;
  return (
    <div>
      <h4 className="font-serif text-base font-bold text-headingOrange">{title}</h4>
      {empty ? (
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-sm text-slate-500">No Data Added Yet!</p>
          <button type="button" onClick={onAdd} className="inline-flex items-center gap-1 rounded-lg bg-editGreen px-3 py-1 text-xs font-semibold text-white hover:bg-editGreenHover">
            <Plus className="h-3.5 w-3.5" aria-hidden /> Add
          </button>
        </div>
      ) : (
        <div className="mt-1 space-y-0.5 text-sm">
          <p className="font-semibold text-academicNavy">{info}</p>
          <p className="text-slate-600">{board}</p>
          <p className="text-slate-600">{marks}</p>
        </div>
      )}
    </div>
  );
}

export function StepperPanel({ profile, onAddCollege, onAddSchool }: StepperPanelProps) {
  return (
    <aside aria-label="Academic history stepper" className="rounded-2xl border border-cardBorder bg-stepperPanel p-5 shadow-card">
      <ol className="relative space-y-8">
        <span aria-hidden className="absolute bottom-4 left-[17px] top-4 w-0.5 bg-headingOrange" />
        <li className="relative flex gap-4">
          <StepCircle n={1} />
          <div className="min-w-0 flex-1 pt-0.5">
            <h4 className="font-serif text-base font-bold text-headingOrange">Current</h4>
            <div className="mt-2">
              <StepperCurrentPanel profile={profile} />
            </div>
          </div>
        </li>
        <li className="relative flex gap-4">
          <StepCircle n={2} />
          <div className="min-w-0 flex-1 pt-0.5">
            <EmptyStep title="College Information" info={profile.collegeInfo} board={profile.collegeBoard} marks={profile.collegeMarks} onAdd={onAddCollege} />
          </div>
        </li>
        <li className="relative flex gap-4">
          <StepCircle n={3} />
          <div className="min-w-0 flex-1 pt-0.5">
            <EmptyStep title="School Information" info={profile.schoolInfo} board={profile.schoolBoard} marks={profile.schoolMarks} onAdd={onAddSchool} />
          </div>
        </li>
      </ol>
    </aside>
  );
}
