"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Wrench, ArrowLeft, UserPlus, CheckCircle, ShieldCheck } from "lucide-react";

export default function RegisterPage() {
  const [role, setRole] = useState<"CUSTOMER" | "PROVIDER">("CUSTOMER");
  const router = useRouter();

  // Basic Info
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");

  // Provider Info
  const [businessName, setBusinessName] = useState("");
  const [category, setCategory] = useState("Electrician");
  const [bio, setBio] = useState("");
  const [pricePerHour, setPricePerHour] = useState(2000);
  const [experience, setExperience] = useState(3);
  const [skillsStr, setSkillsStr] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const categories = ["Electrician", "Plumber", "AC Technician", "Carpenter", "Painter", "CCTV Installer", "Home Cleaning", "Tutor"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const skills = skillsStr
      ? skillsStr.split(",").map((s) => s.trim()).filter((s) => s.length > 0)
      : [];

    const payload = {
      name,
      email,
      password,
      role,
      phoneNumber: phone || undefined,
      businessName: role === "PROVIDER" ? businessName : undefined,
      category: role === "PROVIDER" ? category : undefined,
      bio: role === "PROVIDER" ? bio : undefined,
      pricePerHour: role === "PROVIDER" ? Number(pricePerHour) : undefined,
      experienceYears: role === "PROVIDER" ? Number(experience) : undefined,
      skills: role === "PROVIDER" ? skills : undefined,
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      setSuccess(true);
      setTimeout(() => {
        router.push("/auth/login");
      }, 2500);
    } catch (err: any) {
      setError(err.message || "Registration failed. Please review your details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-background text-slate-800">
      {/* Header */}
      <div className="p-6">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 font-bold transition-colors cursor-pointer">
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>
      </div>

      {/* Main Registration Box */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="absolute w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-[100px] pointer-events-none pulse-glow" />

        <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-xl relative z-10 text-slate-800">
          <div className="text-center mb-6">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 mb-4">
              <Wrench className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Create Account</h2>
            <p className="text-xs text-slate-500 mt-1 font-semibold">Register as a customer or become a verified professional provider</p>
          </div>

          {/* Role Toggle Selector */}
          <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-slate-50 border border-slate-200 rounded-xl">
            <button
              onClick={() => { setRole("CUSTOMER"); setError(null); }}
              className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                role === "CUSTOMER"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Customer Profile
            </button>
            <button
              onClick={() => { setRole("PROVIDER"); setError(null); }}
              className={`py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                role === "PROVIDER"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Professional Provider
            </button>
          </div>

          {success ? (
            <div className="text-center py-10 space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700">
                <CheckCircle className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Registration Successful!</h3>
              <p className="text-xs text-slate-500">Redirecting to login dashboard portal...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-red-750 text-xs font-bold">
                  {error}
                </div>
              )}

              {/* Basic Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-600">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bilal Khan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-0 ring-0 focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-600">Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-0 ring-0 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-600">Password</label>
                  <input
                    type="password"
                    required
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-0 ring-0 focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-xs font-bold text-slate-600">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 03001234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-0 ring-0 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Provider Specific Onboarding Sections */}
              {role === "PROVIDER" && (
                <div className="border-t border-slate-150 pt-4 mt-4 space-y-4 animate-in slide-in-from-top-3 duration-300">
                  <div className="flex items-center gap-1.5 text-blue-600 font-bold text-xs uppercase tracking-wider">
                    <ShieldCheck className="h-4 w-4" /> Professional Profile Configuration
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-600">Business Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Khan Electrical Works"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-0 ring-0 focus:border-blue-500"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-600">Service Category</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 outline-0 ring-0 focus:border-blue-500"
                      >
                        {categories.map((c) => (
                          <option key={c} value={c} className="text-slate-800 bg-white">{c}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-600">Hourly Rate (Rs. / hr)</label>
                      <input
                        type="number"
                        required
                        min="500"
                        value={pricePerHour}
                        onChange={(e) => setPricePerHour(parseInt(e.target.value) || 500)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 outline-0 ring-0 focus:border-blue-500"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-bold text-slate-600">Experience (Years)</label>
                      <input
                        type="number"
                        required
                        min="0"
                        value={experience}
                        onChange={(e) => setExperience(parseInt(e.target.value) || 0)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 outline-0 ring-0 focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-slate-600">Key Skills (Comma-separated)</label>
                    <input
                      type="text"
                      placeholder="e.g. Home Wiring, Solar Inverter Setup, Short Circuit Tracing"
                      value={skillsStr}
                      onChange={(e) => setSkillsStr(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-800 placeholder-slate-400 outline-0 ring-0 focus:border-blue-500"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-slate-600">Professional Bio</label>
                    <textarea
                      rows={3}
                      placeholder="Describe your technical expertise, certifications, and service values..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 outline-0 ring-0 focus:border-blue-500"
                    />
                  </div>
                </div>
              )}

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
                    <span>Create Account</span>
                    <UserPlus className="h-4.5 w-4.5" />
                  </>
                )}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate-550">
            Already have an account?{" "}
            <Link href="/auth/login" className="font-bold text-blue-600 hover:text-blue-800">
              Sign In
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
