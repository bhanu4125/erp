"use client";

export default function ProfileError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center shadow-card">
      <h2 className="font-serif text-lg font-bold text-red-800">This profile section failed to load</h2>
      <p className="mt-1 text-sm text-red-700">Something went wrong while loading your profile.</p>
      <button type="button" onClick={reset} className="mt-4 rounded-lg bg-editGreen px-4 py-2 text-sm font-semibold text-white hover:bg-editGreenHover">
        Try Again
      </button>
    </div>
  );
}
