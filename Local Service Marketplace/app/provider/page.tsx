"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import Navbar from "@/components/Navbar";
import { DollarSign, Briefcase, Star, Clock, Check, X, Send, UserCircle, MessageSquare, ChevronUp, Image, Sparkles } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function ProviderDashboard() {
  const router = useRouter();
  const {
    user,
    bookings,
    fetchBookings,
    contacts,
    fetchContacts,
    messages,
    currentChatId,
    setCurrentChatId,
    sendMessage,
  } = useStore();

  const [activeTab, setActiveTab] = useState<"overview" | "requests" | "chat" | "upgrade">("overview");
  const [chatMessage, setChatMessage] = useState("");
  const [actionId, setActionId] = useState<string | null>(null);

  // Upgrade Plan state
  const [upgradingPlan, setUpgradingPlan] = useState(false);
  const [planPaymentMethod, setPlanPaymentMethod] = useState<"STRIPE" | "EASYPAISA">("STRIPE");

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (user.role !== "PROVIDER") {
      router.push(user.role === "ADMIN" ? "/admin" : "/customer");
      return;
    }
    fetchBookings();
    fetchContacts();
  }, [user, router, fetchBookings, fetchContacts]);

  useEffect(() => {
    if (currentChatId && activeTab === "chat") {
      const interval = setInterval(() => {
        useStore.getState().fetchMessages(currentChatId);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [currentChatId, activeTab]);

  const handleBookingAction = async (id: string, status: "ACCEPTED" | "COMPLETED" | "CANCELLED") => {
    setActionId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchBookings();
      } else {
        alert("Action failed");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setActionId(null);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentChatId || !chatMessage.trim()) return;
    await sendMessage(currentChatId, chatMessage.trim());
    setChatMessage("");
  };

  const handleUpgradePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpgradingPlan(true);
    // Simulate API request to subscribe
    setTimeout(() => {
      alert("Upgrade completed successfully! Welcome to Premium Pro.");
      setUpgradingPlan(false);
      setActiveTab("overview");
    }, 2000);
  };

  // Aggregations
  const completedJobs = bookings.filter((b) => b.status === "COMPLETED");
  const totalEarnings = completedJobs.reduce((acc, b) => acc + b.totalAmount, 0);
  const pendingRequests = bookings.filter((b) => b.status === "PENDING");
  const activeJobs = bookings.filter((b) => b.status === "ACCEPTED");

  // Recharts Seed Data
  const chartData = [
    { name: "Jan", earnings: totalEarnings * 0.1 },
    { name: "Feb", earnings: totalEarnings * 0.25 },
    { name: "Mar", earnings: totalEarnings * 0.4 },
    { name: "Apr", earnings: totalEarnings * 0.55 },
    { name: "May", earnings: totalEarnings * 0.8 },
    { name: "Jun", earnings: totalEarnings },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-800">
      <Navbar />

      <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-10 flex flex-col lg:flex-row gap-8">
        {/* Sidebar Nav */}
        <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-4">
          <div className="glass-panel rounded-2xl p-5 text-center shadow-sm">
            <img
              src={user?.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80"}
              alt={user?.name}
              className="h-16 w-16 rounded-full mx-auto object-cover border border-slate-200 shadow-sm mb-3"
            />
            <h2 className="font-bold text-slate-900 text-base truncate">{user?.name}</h2>
            <p className="text-[10px] text-slate-500 font-semibold truncate mt-0.5">{user?.provider?.businessName}</p>
            <span className="text-[9px] bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded uppercase tracking-wider font-bold mt-2 inline-block">
              {user?.provider?.category}
            </span>
          </div>

          <div className="glass-panel rounded-2xl p-2 flex flex-col gap-1 shadow-sm">
            <button
              onClick={() => setActiveTab("overview")}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "overview"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-655 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Briefcase className="h-4.5 w-4.5" /> Dashboard Overview
            </button>
            <button
              onClick={() => setActiveTab("requests")}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "requests"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-655 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Clock className="h-4.5 w-4.5" /> Bookings &amp; Tasks
              {pendingRequests.length > 0 && (
                <span className="ml-auto bg-amber-500 text-white text-[9px] font-extrabold h-5 px-1.5 flex items-center justify-center rounded-full animate-pulse">
                  {pendingRequests.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "chat"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-655 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <MessageSquare className="h-4.5 w-4.5" /> Inbox Messages
            </button>
            <button
              onClick={() => setActiveTab("upgrade")}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer border ${
                activeTab === "upgrade"
                  ? "bg-amber-600 border-amber-650 text-white shadow-md shadow-amber-600/20"
                  : "text-amber-700 border-amber-250 bg-amber-50 hover:bg-amber-100"
              }`}
            >
              <Sparkles className="h-4.5 w-4.5 text-amber-600" /> Premium Pro Upgrade
            </button>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="flex-1 min-w-0">
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border border-slate-200 bg-white rounded-2xl p-5 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total Revenue</span>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-xl font-extrabold text-slate-900">Rs. {totalEarnings}</span>
                  </div>
                </div>

                <div className="border border-slate-200 bg-white rounded-2xl p-5 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Jobs Completed</span>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-xl font-extrabold text-slate-900">{completedJobs.length}</span>
                    <span className="text-[10px] text-slate-500 font-bold">jobs</span>
                  </div>
                </div>

                <div className="border border-slate-200 bg-white rounded-2xl p-5 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Average Rating</span>
                  <div className="flex items-center gap-1.5 mt-2">
                    <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
                    <span className="text-xl font-extrabold text-slate-900">
                      {user?.provider?.rating ? user.provider.rating : "5.0"}
                    </span>
                  </div>
                </div>

                <div className="border border-slate-200 bg-white rounded-2xl p-5 shadow-sm">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Active Tasks</span>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-xl font-extrabold text-slate-900">{activeJobs.length}</span>
                    <span className="text-[10px] text-slate-500 font-bold">running</span>
                  </div>
                </div>
              </div>

              {/* Analytics Graph */}
              <div className="border border-slate-200 bg-white rounded-2xl p-6 shadow-sm">
                <h4 className="font-bold text-sm text-slate-900 mb-6">Earnings Trends Over Time</h4>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(15,23,42,0.05)" />
                      <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: 10, fontWeight: 600 }} />
                      <YAxis stroke="#64748b" style={{ fontSize: 10, fontWeight: 600 }} />
                      <Tooltip contentStyle={{ backgroundColor: "#ffffff", borderColor: "rgba(15,23,42,0.1)", fontSize: 11, color: "#0f172a", borderRadius: 8, boxShadow: "0 10px 15px -3px rgba(0,0,0,0.05)" }} />
                      <Area type="monotone" dataKey="earnings" stroke="#3b82f6" fillOpacity={1} fill="url(#colorEarnings)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Portfolio Images Section */}
              <div className="border border-slate-200 bg-white rounded-2xl p-6 shadow-sm">
                <h4 className="font-bold text-sm text-slate-900 mb-4 flex items-center gap-1.5">
                  <Image className="h-4.5 w-4.5 text-blue-600" /> Portfolio Showcase (Cloudinary Integrated)
                </h4>
                <div className="grid grid-cols-3 gap-4">
                  {user?.provider?.portfolioImages?.map((url, i) => (
                    <div key={i} className="aspect-video relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                      <img src={url} alt="Portfolio Work" className="object-cover h-full w-full" />
                    </div>
                  )) || (
                    <div className="col-span-3 text-center py-6 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                      No portfolio images uploaded.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === "requests" && (
            <div className="space-y-6">
              <h3 className="text-xl font-extrabold tracking-tight text-slate-900">Active Booking Ledger</h3>
              
              {bookings.length === 0 ? (
                <div className="border border-slate-200 bg-white rounded-2xl p-12 text-center text-slate-550 shadow-md">
                  <Briefcase className="h-10 w-10 mx-auto text-blue-600 mb-3" />
                  <p className="font-bold text-slate-800">No active requests assigned</p>
                  <p className="text-xs mt-1 text-slate-500 font-medium">Incoming booking requests from customers will be visible here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="border border-slate-200 bg-white rounded-2xl p-5 flex flex-col justify-between shadow-sm">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={booking.customer?.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&h=256&q=80"}
                            alt={booking.customer?.name}
                            className="h-10 w-10 rounded-xl object-cover border border-slate-205 shadow-sm"
                          />
                          <div>
                            <h4 className="font-bold text-sm text-slate-900">{booking.customer?.name}</h4>
                            <span className="text-[10px] text-slate-500 block font-semibold">{booking.customer?.email}</span>
                          </div>
                        </div>

                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded border ${
                          booking.status === "COMPLETED"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                            : booking.status === "ACCEPTED"
                            ? "bg-blue-50 text-blue-700 border-blue-100"
                            : booking.status === "CANCELLED"
                            ? "bg-red-50 text-red-700 border-red-100"
                            : "bg-amber-50 text-amber-700 border-amber-100"
                        }`}>
                          {booking.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-650 font-semibold">
                        <div>
                          <span className="text-slate-400 block font-bold mb-0.5">Date &amp; Time</span>
                          <span className="font-bold text-slate-800">{new Date(booking.serviceDate).toLocaleDateString()} at {new Date(booking.serviceDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold mb-0.5">Duration</span>
                          <span className="font-bold text-slate-800">{booking.hours} hours</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold mb-0.5">Payout (Gross)</span>
                          <span className="font-bold text-slate-900">Rs. {booking.totalAmount}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold mb-0.5">Booking ID</span>
                          <span className="font-bold text-slate-700 uppercase font-mono text-[9px]">{booking.id.slice(0, 8)}</span>
                        </div>
                      </div>

                      {/* Action buttons based on status */}
                      {booking.status === "PENDING" && (
                        <div className="mt-5 pt-4 border-t border-slate-100 flex gap-2 justify-end">
                          <button
                            onClick={() => handleBookingAction(booking.id, "CANCELLED")}
                            disabled={actionId === booking.id}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 cursor-pointer transition-colors shadow-sm"
                          >
                            Decline Request
                          </button>
                          <button
                            onClick={() => handleBookingAction(booking.id, "ACCEPTED")}
                            disabled={actionId === booking.id}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-orange-500 hover:bg-orange-600 text-white flex items-center gap-1 cursor-pointer transition-all shadow-md shadow-orange-500/20"
                          >
                            <Check className="h-4 w-4" /> Accept Job
                          </button>
                        </div>
                      )}

                      {booking.status === "ACCEPTED" && (
                        <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
                          <button
                            onClick={() => handleBookingAction(booking.id, "COMPLETED")}
                            disabled={actionId === booking.id}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-550 text-white flex items-center gap-1 cursor-pointer shadow-md shadow-emerald-650/20"
                          >
                            <Check className="h-4 w-4" /> Mark Completed
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "chat" && (
            <div className="border border-slate-200 bg-white rounded-2xl grid grid-cols-1 md:grid-cols-3 min-h-[550px] divide-y md:divide-y-0 md:divide-x divide-slate-150 overflow-hidden shadow-lg shadow-slate-100">
              <div className="p-4 bg-slate-50/50 overflow-y-auto max-h-[550px] space-y-2.5">
                <h4 className="text-xs uppercase font-extrabold text-slate-500 tracking-wider mb-3">Chats</h4>
                {contacts.length === 0 ? (
                  <div className="text-center py-10 text-xs text-slate-400">No active chats</div>
                ) : (
                  contacts.map((contact) => (
                    <div
                      key={contact.id}
                      onClick={() => setCurrentChatId(contact.id)}
                      className={`flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-all border ${
                        currentChatId === contact.id
                          ? "bg-blue-600 border-blue-700 text-white shadow-md shadow-blue-600/20"
                          : "bg-white border-slate-200 hover:bg-slate-50 text-slate-700 shadow-sm"
                      }`}
                    >
                      <img
                        src={contact.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&h=256&q=80"}
                        alt={contact.name}
                        className="h-10 w-10 rounded-full object-cover border border-slate-200 shadow-sm"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="font-bold text-xs block truncate">{contact.name}</span>
                        <span className={`text-[9px] uppercase tracking-wider font-extrabold ${
                          currentChatId === contact.id ? "text-white/90" : "text-blue-600"
                        }`}>{contact.role}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="md:col-span-2 flex flex-col justify-between max-h-[550px]">
                {currentChatId ? (
                  <>
                    <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                      {(() => {
                        const activeContact = contacts.find((c) => c.id === currentChatId);
                        return activeContact ? (
                          <img
                            src={activeContact.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&h=256&q=80"}
                            alt={activeContact.name}
                            className="h-8 w-8 rounded-full object-cover border border-slate-200 shadow-sm"
                          />
                        ) : (
                          <UserCircle className="h-8 w-8 text-slate-400" />
                        );
                      })()}
                      <div>
                        <span className="font-bold text-xs text-slate-800 block">
                          {contacts.find((c) => c.id === currentChatId)?.name || "Active Discussion"}
                        </span>
                        <span className="text-[10px] text-slate-550 font-semibold">Secure Peer-to-Peer Communication</span>
                      </div>
                    </div>

                    <div className="flex-1 p-4 overflow-y-auto space-y-4 max-h-[400px] bg-slate-50/20">
                      {messages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col max-w-[70%] ${
                            msg.senderId === user?.id ? "ml-auto items-end" : "mr-auto items-start"
                          }`}
                        >
                          <div className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                            msg.senderId === user?.id
                              ? "bg-blue-600 text-white rounded-tr-none"
                              : "bg-white border border-slate-200 text-slate-800 rounded-tl-none"
                          }`}>
                            {msg.content}
                          </div>
                          <span className="text-[9px] text-slate-400 mt-1 block">
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 flex gap-2 bg-white">
                      <input
                        type="text"
                        placeholder="Write a message..."
                        value={chatMessage}
                        onChange={(e) => setChatMessage(e.target.value)}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-450 outline-0 ring-0 focus:border-blue-500"
                      />
                      <button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 p-2.5 rounded-xl text-white transition-colors cursor-pointer"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </form>
                  </>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500 bg-white">
                    <MessageSquare className="h-10 w-10 text-blue-400 mb-2" />
                    <p className="font-bold text-slate-800">Select a Chat to Start Messaging</p>
                    <p className="text-xs mt-1 text-slate-500 font-semibold">Coordinate with your customers here.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "upgrade" && (
            <div className="border border-slate-200 bg-white rounded-3xl p-8 max-w-xl mx-auto space-y-6 relative overflow-hidden shadow-lg text-slate-800 animate-in fade-in zoom-in duration-200">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-amber-500" />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-amber-705 bg-amber-50 border border-amber-100 px-3 py-1 rounded-full">
                  Upgrade Today
                </span>
                <h3 className="text-2xl font-extrabold text-slate-900 mt-4">ServiceHub Premium Pro</h3>
                <p className="text-xs text-slate-600 mt-2 font-medium">
                  Unlock powerful ranking algorithms, lower commission rates, and get verified client leads direct to your phone.
                </p>
              </div>

              <ul className="space-y-2.5 text-xs text-slate-700 font-semibold">
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" /> Featured placement on home page searches
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" /> 0% service commission fees on all jobs
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" /> WhatsApp alerts for instant booking matches
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-emerald-600" /> Premium verified professional badge
                </li>
              </ul>

              <div className="border-t border-slate-150 pt-5 flex items-center justify-between">
                <div>
                  <span className="text-slate-500 text-xs block font-bold">Subscription Plan cost</span>
                  <span className="text-xl font-extrabold text-slate-900">Rs. 5,000</span>
                  <span className="text-xs text-slate-600 font-bold"> / month</span>
                </div>
              </div>

              <form onSubmit={handleUpgradePlanSubmit} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600">Payment Gateway</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPlanPaymentMethod("STRIPE")}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        planPaymentMethod === "STRIPE"
                          ? "bg-amber-50 border-amber-500 text-amber-705 shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-905 hover:bg-slate-100"
                      }`}
                    >
                      Credit Card / Stripe
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlanPaymentMethod("EASYPAISA")}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        planPaymentMethod === "EASYPAISA"
                          ? "bg-amber-50 border-amber-500 text-amber-705 shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-905 hover:bg-slate-100"
                      }`}
                    >
                      Easypaisa Mobile Wallet
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={upgradingPlan}
                  className="w-full bg-amber-650 hover:bg-amber-600 disabled:bg-amber-600/50 text-white font-bold py-3 rounded-xl transition-all shadow-md shadow-amber-600/20 flex items-center justify-center gap-2 cursor-pointer mt-4"
                >
                  {upgradingPlan ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <span>Pay Rs. 5,000 &amp; Activate Pro</span>
                      <ChevronUp className="h-4.5 w-4.5" />
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
