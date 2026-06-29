"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Mail, Lock, LogIn, ArrowLeft, Wrench } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setUser } = useStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Login failed");
      }

      setUser(data.user);

      // Redirect to correct dashboard based on role
      if (data.user.role === "ADMIN") {
        router.push("/admin");
      } else if (data.user.role === "PROVIDER") {
        router.push("/provider");
      } else {
        router.push("/customer");
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-slate-850">
      {/* Header */}
      <div className="p-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 font-bold transition-colors cursor-pointer">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </div>

      {/* Main Card */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="absolute w-[300px] h-[300px] rounded-full bg-blue-500/5 blur-[80px] pointer-events-none pulse-glow" />

        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl relative z-10 text-slate-800">
          <div className="text-center mb-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 mb-4">
              <Wrench className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Welcome Back</h2>
            <p className="text-xs text-slate-500 mt-1 font-semibold">Access your professional profile or customer portal</p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-100 text-red-750 text-xs font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-650">Email Address</label>
              <div className="relative flex items-center bg-slate-55 border border-slate-200 rounded-xl px-3 py-2.5">
                <Mail className="h-4.5 w-4.5 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-transparent border-0 outline-0 ring-0 text-xs w-full text-slate-800 ml-2 placeholder-slate-400"
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1">
              <label className="text-xs font-bold text-slate-655">Password</label>
              <div className="relative flex items-center bg-slate-55 border border-slate-200 rounded-xl px-3 py-2.5">
                <Lock className="h-4.5 w-4.5 text-slate-400" />
                <input
                  type="password"
                  required
                  placeholder="•••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-transparent border-0 outline-0 ring-0 text-xs w-full text-slate-800 ml-2 placeholder-slate-400"
                />
              </div>
            </div>

            {/* Submit Action */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-600/50 text-white font-bold py-3.5 rounded-xl transition-all shadow-md shadow-blue-600/15 flex items-center justify-center gap-2 cursor-pointer mt-6"
            >
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Sign In</span>
                  <LogIn className="h-4.5 w-4.5" />
                </>
              )}
            </button>
          </form>

          {/* Quick Seeding Help Credentials Info */}
          <div className="mt-6 border-t border-slate-150 pt-4 text-center">
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-2">Seed accounts (password: password123)</p>
            <div className="grid grid-cols-1 gap-1 text-[9px] text-slate-600">
              <div className="bg-slate-50 border border-slate-150 p-1.5 rounded flex justify-between">
                <span>Admin: <strong className="text-slate-850 font-bold">admin@servicehub.com</strong></span>
                <span>Customer: <strong className="text-slate-850 font-bold">customer1@servicehub.com</strong></span>
              </div>
              <div className="bg-slate-50 border border-slate-150 p-1.5 rounded text-center">
                Provider: <strong className="text-slate-850 font-bold">provider1@servicehub.com</strong>
              </div>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-slate-550">
            Don&apos;t have an account?{" "}
            <Link href="/auth/register" className="font-bold text-blue-600 hover:text-blue-800">
              Register now
            </Link>
          </p>
        </div>
      </div>

      {/* Footer copyright */}
      <div className="p-6 text-center text-[10px] text-slate-500 uppercase tracking-widest">
        &copy; {new Date().getFullYear()} ServiceHub. All rights reserved.
      </div>
    </div>
  );
}
