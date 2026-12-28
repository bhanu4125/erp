"use client";

import { useCallback, useEffect, useState } from "react";
import { ProfileTabsNav } from "./profile-tabs-nav";
import { IdentityCard } from "./identity-card";
import { AcademicDetails } from "./academic-details";
import { PersonalDetails } from "./personal-details";
import { StepperPanel } from "./stepper-panel";
import { EditProfileModal } from "./edit-profile-modal";
import { HistoryModal } from "./history-modals";
import { ProfileSkeleton } from "./profile-skeletons";
import { FALLBACK_PROFILE, type StudentProfile } from "@/lib/types";

export { FALLBACK_PROFILE };

export function ProfileWorkspace() {
  const [profile, setProfile] = useState<StudentProfile>(FALLBACK_PROFILE);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [collegeOpen, setCollegeOpen] = useState(false);
  const [schoolOpen, setSchoolOpen] = useState(false);

  const reload = useCallback(async () => {
    try {
      const res = await fetch("/api/student/profile");
      if (res.ok) {
        const data = (await res.json()) as { profile: StudentProfile };
        setProfile(data.profile);
        setLoadError(null);
      } else if (res.status === 404) {
        setLoadError(null);
      }
    } catch {
      setLoadError("Showing saved demo profile — could not reach the server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  if (loading) return <ProfileSkeleton />;

  return (
    <div className="space-y-5">
      <ProfileTabsNav />
      {loadError ? (
        <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">{loadError}</p>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-2xl border border-cardBorder bg-white p-6 shadow-card sm:p-8">
          <IdentityCard
            profile={profile}
            onAvatarChange={(avatarUrl) => setProfile((p) => ({ ...p, avatarUrl }))}
          />
          <div className="mt-8 space-y-8">
            <AcademicDetails profile={profile} onEdit={() => setEditOpen(true)} />
            <PersonalDetails profile={profile} onEdit={() => setEditOpen(true)} />
          </div>
        </div>

        <StepperPanel
          profile={profile}
          onAddCollege={() => setCollegeOpen(true)}
          onAddSchool={() => setSchoolOpen(true)}
        />
      </div>

      <EditProfileModal open={editOpen} onClose={() => setEditOpen(false)} profile={profile} onSaved={setProfile} />
      <HistoryModal
        open={collegeOpen}
        onClose={() => setCollegeOpen(false)}
        kind="college"
        onSaved={(info, board, marks) => setProfile((p) => ({ ...p, collegeInfo: info, collegeBoard: board, collegeMarks: marks }))}
      />
      <HistoryModal
        open={schoolOpen}
        onClose={() => setSchoolOpen(false)}
        kind="school"
        onSaved={(info, board, marks) => setProfile((p) => ({ ...p, schoolInfo: info, schoolBoard: board, schoolMarks: marks }))}
      />
    </div>
  );
}
