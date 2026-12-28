"use client";

import { motion } from "framer-motion";
import { GraduationCap, Loader2, Lock, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { DEMO_STUDENT } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();
  const [rollNumber, setRollNumber] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(roll: string, pass: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rollNumber: roll, password: pass }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setError(data?.error ?? "Invalid roll number or password");
        return;
      }
      router.push("/dashboard?loggedIn=true");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md rounded-2xl border border-cardBorder bg-white p-8 shadow-card"
        aria-labelledby="login-heading"
      >
        <div className="mb-2 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-academicNavy text-white">
            <GraduationCap className="h-7 w-7" aria-hidden />
          </span>
          <div>
            <h1 id="login-heading" className="font-serif text-2xl font-black text-academicNavy">
              VVIT
            </h1>
            <p className="text-xs text-slate-500">
              Vasireddy Venkatadri Institute Of Technology
            </p>
          </div>
        </div>

        <h2 className="mt-6 font-serif text-xl font-bold text-headingOrange">Student ERP Login</h2>
        <p className="mt-1 text-sm text-slate-600">Sign in with your roll number and password.</p>

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(rollNumber, password);
          }}
        >
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Roll Number</span>
            <span className="relative block">
              <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                placeholder="e.g. 23BQ1A05M7"
                autoComplete="username"
                required
                className="w-full rounded-lg border border-cardBorder py-2.5 pl-9 pr-3 text-sm outline-none focus:border-tabActive focus:ring-2 focus:ring-tabActive/30"
              />
            </span>
          </label>

          <label className="block">
            <span className="mb-1 block text-sm font-medium text-slate-700">Password</span>
            <span className="relative block">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                required
                className="w-full rounded-lg border border-cardBorder py-2.5 pl-9 pr-3 text-sm outline-none focus:border-tabActive focus:ring-2 focus:ring-tabActive/30"
              />
            </span>
          </label>

          {error ? (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-academicNavy py-2.5 text-sm font-semibold text-white transition hover:bg-stepperBlue disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : null}
            Login
          </button>
        </form>

        <button
          type="button"
          disabled={loading}
          onClick={() => void submit(DEMO_STUDENT.rollNumber, DEMO_STUDENT.password)}
          className="mt-3 w-full rounded-lg border border-editGreen py-2.5 text-sm font-semibold text-editGreen transition hover:bg-editGreen hover:text-white disabled:opacity-60"
        >
          Use Demo Login — {DEMO_STUDENT.rollNumber}
        </button>
        <p className="mt-4 text-center text-xs text-slate-400">Demo password: vvit1234</p>
      </motion.section>
    </main>
  );
}
