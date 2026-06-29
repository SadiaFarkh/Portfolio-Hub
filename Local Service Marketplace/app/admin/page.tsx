"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import Navbar from "@/components/Navbar";
import { ShieldCheck, Users, DollarSign, Calendar, RefreshCw, Check, X, ShieldAlert, List, History } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminDashboard() {
  const router = useRouter();
  const { user } = useStore();

  const [activeTab, setActiveTab] = useState<"verify" | "payments" | "audit">("verify");
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalUsers: 0,
    totalProviders: 0,
    totalBookings: 0,
    revenue: 0,
  });
  const [providers, setProviders] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [actionId, setActionId] = useState<string | null>(null);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch verification list
      const verifyRes = await fetch("/api/admin/verify");
      if (verifyRes.ok) {
        const verifyData = await verifyRes.json();
        setProviders(verifyData.providers);
      }

      // 2. Fetch analytics
      const analyticsRes = await fetch("/api/admin/analytics");
      if (analyticsRes.ok) {
        const analyticsData = await analyticsRes.json();
        setMetrics(analyticsData.metrics);
        setPayments(analyticsData.recentPayments);
        setAuditLogs(analyticsData.auditLogs);
        setCategories(analyticsData.categories);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (user.role !== "ADMIN") {
      router.push(user.role === "PROVIDER" ? "/provider" : "/customer");
      return;
    }
    fetchAdminData();
  }, [user, router]);

  const handleVerifyProvider = async (providerId: string, isVerified: boolean) => {
    setActionId(providerId);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ providerId, isVerified }),
      });
      if (res.ok) {
        fetchAdminData();
      } else {
        alert("Verification update failed");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionId(null);
    }
  };

  if (loading && providers.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-background text-slate-800">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="h-8 w-8 text-violet-600 animate-spin" />
            <p className="text-xs text-slate-500 font-bold tracking-wider uppercase">Loading administrative ledger...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-800">
      <Navbar />

      <div className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-6 py-10 space-y-8">
        {/* Admin Title */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-serif font-bold tracking-tight flex items-center gap-2 text-slate-900">
              <ShieldCheck className="h-7 w-7 text-violet-600" /> Platform Security &amp; Control
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-semibold">Audit transactions, verify service providers, and monitor platform logs.</p>
          </div>

          <button
            onClick={fetchAdminData}
            className="self-start inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-slate-200 text-slate-700 hover:text-slate-950 hover:bg-slate-50 transition-colors shadow-sm cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" /> Refresh Data
          </button>
        </div>

        {/* Stats Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="border border-slate-200 bg-white rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 rounded-xl bg-violet-50 text-violet-750 border border-violet-100">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Members</span>
              <span className="text-lg font-extrabold text-slate-900">{metrics.totalUsers}</span>
            </div>
          </div>

          <div className="border border-slate-200 bg-white rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 rounded-xl bg-violet-50 text-violet-750 border border-violet-100">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Providers</span>
              <span className="text-lg font-extrabold text-slate-900">{metrics.totalProviders}</span>
            </div>
          </div>

          <div className="border border-slate-200 bg-white rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 rounded-xl bg-violet-50 text-violet-750 border border-violet-100">
              <Calendar className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Bookings</span>
              <span className="text-lg font-extrabold text-slate-900">{metrics.totalBookings}</span>
            </div>
          </div>

          <div className="border border-slate-200 bg-white rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="p-3 rounded-xl bg-violet-50 text-violet-750 border border-violet-100">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Platform Gross</span>
              <span className="text-lg font-extrabold text-slate-900">Rs. {metrics.revenue}</span>
            </div>
          </div>
        </div>

        {/* Charts & Distributions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="border border-slate-200 bg-white rounded-2xl p-6 lg:col-span-2 shadow-sm">
            <h4 className="font-bold text-sm text-slate-900 mb-6">Service Category Distributions</h4>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.05)" />
                  <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: 10, fontWeight: 600 }} />
                  <YAxis stroke="#64748b" style={{ fontSize: 10, fontWeight: 600 }} />
                  <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "rgba(15,23,42,0.1)", fontSize: 11, color: "#0f172a", borderRadius: 8, boxShadow: "0 10px 15px -3px rgba(0,0,0,0.05)" }} />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Stats sidepanel */}
          <div className="border border-slate-200 bg-white rounded-2xl p-6 flex flex-col justify-between shadow-sm">
            <div>
              <h4 className="font-bold text-sm text-slate-900 mb-4 flex items-center gap-1.5">
                <ShieldAlert className="h-4.5 w-4.5 text-violet-600" /> Platform Security Info
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                All platform logs, user registrations, provider credentials, and payment transactions are audited. Upfront pricing is strictly observed with integrated escrow.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-150 text-xs text-slate-500 font-bold">
              Platform Status: <span className="text-emerald-700 font-extrabold uppercase">Operational</span>
            </div>
          </div>
        </div>

        {/* Tabs Control */}
        <div className="flex border-b border-slate-150 gap-6">
          <button
            onClick={() => setActiveTab("verify")}
            className={`pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "verify" ? "border-violet-600 text-violet-650 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-950"
            }`}
          >
            <ShieldCheck className="h-4 w-4" /> Provider Verifications
          </button>
          <button
            onClick={() => setActiveTab("payments")}
            className={`pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "payments" ? "border-violet-600 text-violet-650 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-950"
            }`}
          >
            <List className="h-4 w-4" /> Payments Ledger
          </button>
          <button
            onClick={() => setActiveTab("audit")}
            className={`pb-3 text-xs font-bold border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "audit" ? "border-violet-600 text-violet-650 font-extrabold" : "border-transparent text-slate-500 hover:text-slate-950"
            }`}
          >
            <History className="h-4 w-4" /> System Audit Logs
          </button>
        </div>

        {/* Tabs Content */}
        <div>
          {activeTab === "verify" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h4 className="font-bold text-sm text-slate-900">Pending &amp; Verified Professional Profiles</h4>
              
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-550">
                      <th className="p-4 font-bold">Provider / Business</th>
                      <th className="p-4 font-bold">Category</th>
                      <th className="p-4 font-bold">Rate</th>
                      <th className="p-4 font-bold">Docs</th>
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {providers.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4 flex items-center gap-3">
                          <img
                            src={p.user.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80"}
                            alt={p.user.name}
                            className="h-9 w-9 rounded-lg object-cover border border-slate-200 shadow-sm"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block">{p.businessName}</span>
                            <span className="text-[10px] text-slate-500 font-semibold">By {p.user.name} ({p.user.email})</span>
                          </div>
                        </td>
                        <td className="p-4 font-bold text-slate-700">{p.category}</td>
                        <td className="p-4 font-extrabold text-slate-900">Rs. {p.pricePerHour}/hr</td>
                        <td className="p-4 text-violet-600 font-bold cursor-pointer underline hover:text-violet-850">
                          View Verification PDF
                        </td>
                        <td className="p-4">
                          <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border ${
                            p.isVerified
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : "bg-amber-50 text-amber-700 border-amber-100"
                          }`}>
                            {p.isVerified ? "Verified" : "Pending"}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          {p.isVerified ? (
                            <button
                              onClick={() => handleVerifyProvider(p.id, false)}
                              disabled={actionId === p.id}
                              className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-105 text-red-650 border border-red-100 font-bold cursor-pointer transition-colors shadow-sm"
                            >
                              Revoke Verify
                            </button>
                          ) : (
                            <button
                              onClick={() => handleVerifyProvider(p.id, true)}
                              disabled={actionId === p.id}
                              className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-550 text-white font-bold flex items-center gap-1 ml-auto cursor-pointer transition-all shadow-md shadow-violet-650/20"
                            >
                              <Check className="h-3.5 w-3.5" /> Approve Profile
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "payments" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h4 className="font-bold text-sm text-slate-900">Recent Payment Transactions Ledgers</h4>
              
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left border-collapse text-xs text-slate-700 font-medium">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-550">
                      <th className="p-4 font-bold">Transaction ID</th>
                      <th className="p-4 font-bold">Client Name</th>
                      <th className="p-4 font-bold">Amount Paid</th>
                      <th className="p-4 font-bold">Gateway Method</th>
                      <th className="p-4 font-bold">Status</th>
                      <th className="p-4 font-bold">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.map((pay) => (
                      <tr key={pay.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4 font-mono font-bold text-violet-600">{pay.transactionId}</td>
                        <td className="p-4 font-bold text-slate-900">{pay.booking?.customer?.name}</td>
                        <td className="p-4 font-extrabold text-slate-900">Rs. {pay.amount}</td>
                        <td className="p-4 font-bold uppercase tracking-wider">{pay.method}</td>
                        <td className="p-4">
                          <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded border ${
                            pay.status === "COMPLETED"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                              : "bg-red-50 text-red-700 border-red-100"
                          }`}>
                            {pay.status}
                          </span>
                        </td>
                        <td className="p-4 text-slate-500">{new Date(pay.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "audit" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <h4 className="font-bold text-sm text-slate-900">System Log Audits</h4>
              
              <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-left border-collapse text-xs text-slate-700 font-medium">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50/80 text-slate-550">
                      <th className="p-4 font-bold">User</th>
                      <th className="p-4 font-bold">Action Trigger</th>
                      <th className="p-4 font-bold">Details Description</th>
                      <th className="p-4 font-bold">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4">
                          <span className="font-bold text-slate-900 block">{log.user?.name}</span>
                          <span className="text-[10px] text-slate-500 font-semibold">{log.user?.email}</span>
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-100 font-bold uppercase text-[9px] tracking-wider">
                            {log.action}
                          </span>
                        </td>
                        <td className="p-4 text-slate-700 max-w-sm truncate font-semibold">{log.details}</td>
                        <td className="p-4 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
