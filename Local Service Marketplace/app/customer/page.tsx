"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import Navbar from "@/components/Navbar";
import { Calendar, Clock, DollarSign, MessageSquare, ShieldAlert, Heart, X, Send, UserCircle, CreditCard, Star } from "lucide-react";

export default function CustomerDashboard() {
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

  const [activeTab, setActiveTab] = useState<"bookings" | "chat">("bookings");
  const [chatMessage, setChatMessage] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (user.role !== "CUSTOMER") {
      router.push(user.role === "ADMIN" ? "/admin" : "/provider");
      return;
    }
    fetchBookings();
    fetchContacts();
  }, [user, router, fetchBookings, fetchContacts]);

  // Poll for new chat messages if a chat is active
  useEffect(() => {
    if (currentChatId && activeTab === "chat") {
      const interval = setInterval(() => {
        useStore.getState().fetchMessages(currentChatId);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [currentChatId, activeTab]);

  const handleCancelBooking = async (id: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setCancellingId(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      if (res.ok) {
        fetchBookings();
      } else {
        alert("Failed to cancel booking");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCancellingId(null);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentChatId || !chatMessage.trim()) return;
    await sendMessage(currentChatId, chatMessage.trim());
    setChatMessage("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-slate-800">
      <Navbar />

      <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-10 flex flex-col lg:flex-row gap-8">
        {/* Left Side: Sidebar Controls */}
        <aside className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-4">
          <div className="glass-panel rounded-2xl p-5 text-center shadow-sm">
            <img
              src={user?.profileImage || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=256&h=256&q=80"}
              alt={user?.name}
              className="h-16 w-16 rounded-full mx-auto object-cover border border-slate-200 shadow-sm mb-3"
            />
            <h2 className="font-bold text-slate-900 text-base">{user?.name}</h2>
            <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded uppercase tracking-wider font-bold mt-1 inline-block">
              {user?.role} Portal
            </span>
          </div>

          <div className="glass-panel rounded-2xl p-2 flex flex-col gap-1 shadow-sm">
            <button
              onClick={() => setActiveTab("bookings")}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "bookings"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-650 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <Calendar className="h-4.5 w-4.5" /> My Bookings
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "chat"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                  : "text-slate-650 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              <MessageSquare className="h-4.5 w-4.5" /> Message Inbox
            </button>
          </div>
        </aside>

        {/* Right Side: Main Dynamic Area */}
        <main className="flex-1 min-w-0">
          {activeTab === "bookings" ? (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-extrabold tracking-tight text-slate-900">Booking History</h3>
                <span className="text-[11px] text-slate-500 font-bold">{bookings.length} jobs total</span>
              </div>

              {bookings.length === 0 ? (
                <div className="border border-slate-200 bg-white rounded-2xl p-12 text-center text-slate-500 shadow-md">
                  <Calendar className="h-10 w-10 mx-auto text-blue-600 mb-3" />
                  <p className="font-bold text-slate-800">No active bookings found</p>
                  <p className="text-xs mt-1 text-slate-500 font-medium">Search for local service providers on the home page to book a service.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="border border-slate-200 bg-white rounded-2xl p-5 hover:shadow-lg transition-all shadow-sm">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={booking.provider?.user.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80"}
                            alt={booking.provider?.user.name}
                            className="h-10 w-10 rounded-xl object-cover border border-slate-200 shadow-sm"
                          />
                          <div>
                            <h4 className="font-bold text-sm text-slate-900">{booking.provider?.businessName}</h4>
                            <span className="text-[10px] text-blue-700 font-bold uppercase tracking-wider bg-blue-50 border border-blue-100 px-2 py-0.5 rounded">{booking.provider?.category}</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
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
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs text-slate-650 font-semibold">
                        <div>
                          <span className="text-slate-400 block font-bold mb-0.5">Date & Time</span>
                          <span className="font-bold text-slate-800">{new Date(booking.serviceDate).toLocaleDateString()} at {new Date(booking.serviceDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold mb-0.5">Job Duration</span>
                          <span className="font-bold text-slate-800">{booking.hours} hours</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold mb-0.5">Total Paid</span>
                          <span className="font-bold text-slate-900">Rs. {booking.totalAmount}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block font-bold mb-0.5">Payment Method</span>
                          <span className="font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1">
                            <CreditCard className="h-3.5 w-3.5 text-blue-600" />
                            {booking.payment?.method || "STRIPE"}
                          </span>
                        </div>
                      </div>

                      {booking.notes && (
                        <div className="mt-4 p-2.5 rounded-xl bg-slate-50 border border-slate-150 text-[11px] text-slate-650 font-medium">
                          <span className="font-bold text-slate-800 block mb-0.5">Instruction Notes:</span>
                          {booking.notes}
                        </div>
                      )}

                      {/* Cancel Button */}
                      {booking.status === "PENDING" && (
                        <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                          <button
                            onClick={() => handleCancelBooking(booking.id)}
                            disabled={cancellingId === booking.id}
                            className="bg-red-50 hover:bg-red-100 text-red-650 text-xs font-bold px-4 py-2 rounded-xl border border-red-100 flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            <X className="h-4 w-4" /> Cancel Booking
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Chat Inbox Area */
            <div className="border border-slate-200 bg-white rounded-2xl grid grid-cols-1 md:grid-cols-3 min-h-[550px] divide-y md:divide-y-0 md:divide-x divide-slate-150 overflow-hidden shadow-lg shadow-slate-100">
              {/* Inbox Left Column: Contacts */}
              <div className="p-4 overflow-y-auto max-h-[550px] space-y-2.5 bg-slate-50/50">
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
                        src={contact.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80"}
                        alt={contact.name}
                        className="h-10 w-10 rounded-full object-cover border border-slate-205 shadow-sm"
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

              {/* Inbox Right Column: Current Chat details */}
              <div className="md:col-span-2 flex flex-col justify-between max-h-[550px]">
                {currentChatId ? (
                  <>
                    {/* Active Chat Header */}
                    <div className="p-4 border-b border-slate-100 flex items-center gap-3 bg-slate-50/50">
                      <div className="relative">
                        {(() => {
                          const activeContact = contacts.find((c) => c.id === currentChatId);
                          return activeContact ? (
                            <img
                              src={activeContact.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80"}
                              alt={activeContact.name}
                              className="h-8 w-8 rounded-full object-cover border border-slate-200 shadow-sm"
                            />
                          ) : (
                            <UserCircle className="h-8 w-8 text-slate-400" />
                          );
                        })()}
                      </div>
                      <div>
                        <span className="font-bold text-xs text-slate-800 block">
                          {contacts.find((c) => c.id === currentChatId)?.name || "Active Discussion"}
                        </span>
                        <span className="text-[10px] text-slate-550 font-semibold">Secure Peer-to-Peer Communication</span>
                      </div>
                    </div>

                    {/* Messages Body */}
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

                    {/* Send Message Form */}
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
                    <p className="text-xs mt-1 text-slate-500 font-semibold">You can reach out to service providers by making queries.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
