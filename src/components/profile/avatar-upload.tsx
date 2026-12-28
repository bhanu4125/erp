"use client";

import { Camera, User } from "lucide-react";
import { useRef, useState } from "react";

interface AvatarUploadProps {
  avatarUrl: string | null;
  name: string;
  onAvatarChange?: (avatarUrl: string | null) => void;
}

export function AvatarUpload({ avatarUrl, name, onAvatarChange }: AvatarUploadProps) {
  const [preview, setPreview] = useState<string | null>(avatarUrl);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }
    if (file.size > 1_500_000) {
      setError("Image must be under 1.5 MB.");
      return;
    }
    setError(null);
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("read failed"));
      reader.readAsDataURL(file);
    });
    setPreview(dataUrl);
    onAvatarChange?.(dataUrl);
    try {
      await fetch("/api/student/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: dataUrl }),
      });
    } catch {
      setError("Could not save photo. It will retry next edit.");
    }
  }

  return (
    <div
      className="flex flex-col items-center"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); void handleFile(e.dataTransfer.files?.[0]); }}
    >
      <div className="relative">
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt={`Profile photo of ${name}`} className="h-36 w-36 rounded-full border-4 border-cardBorder object-cover shadow-card" />
        ) : (
          <div aria-label={`Default avatar for ${name}`} className="flex h-36 w-36 items-center justify-center rounded-full border-4 border-cardBorder bg-slate-200 shadow-card">
            <User className="h-20 w-20 text-slate-400" aria-hidden />
          </div>
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          aria-label="Upload profile photo"
          className="absolute bottom-1 right-1 flex h-9 w-9 items-center justify-center rounded-full bg-stepperBlue text-white shadow hover:bg-academicNavy"
        >
          <Camera className="h-4 w-4" aria-hidden />
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          aria-label="Profile photo file"
          className="sr-only"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
      </div>
      {error ? <p role="alert" className="mt-2 text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
