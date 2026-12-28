"use client";

import { User } from "lucide-react";
import { AvatarUpload } from "./avatar-upload";
import type { StudentProfile } from "@/lib/types";

interface IdentityCardProps {
  profile: Pick<StudentProfile, "name" | "rollNumber" | "avatarUrl">;
  onAvatarChange?: (avatarUrl: string | null) => void;
}

export function IdentityCard({ profile, onAvatarChange }: IdentityCardProps) {
  return (
    <section aria-labelledby="identity-name" className="flex flex-col items-center text-center">
      {profile.avatarUrl ? (
        <AvatarUpload avatarUrl={profile.avatarUrl} name={profile.name} onAvatarChange={onAvatarChange} />
      ) : (
        <AvatarUpload avatarUrl={null} name={profile.name} onAvatarChange={onAvatarChange} />
      )}
      <User className="sr-only" aria-hidden />
      <h2
        id="identity-name"
        className="mt-4 font-serif text-xl font-black uppercase leading-snug tracking-wide text-academicNavy sm:text-2xl"
      >
        {profile.name}
      </h2>
      <p className="mt-1 text-sm font-medium text-slate-600">
        Roll No: <span className="font-semibold text-slate-900">#{profile.rollNumber}</span>
      </p>
    </section>
  );
}
