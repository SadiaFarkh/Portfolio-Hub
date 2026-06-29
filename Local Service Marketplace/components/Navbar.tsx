"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Bell, MessageSquare, User as UserIcon, LogOut, Wrench, Menu, X, Check, Shield } from "lucide-react";

export default function Navbar() {
  const { user, logout, notifications, markNotificationsRead } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handleMarkAllRead = () => {
    markNotificationsRead();
  };

  const getDashboardRoute = () => {
    if (!user) return "/";
    if (user.role === "ADMIN") return "/admin";
    if (user.role === "PROVIDER") return "/provider";
    return "/customer";
  };

  return (
    <nav className="sticky top-4 z-50 mx-auto w-full max-w-7xl px-4 md:px-6">
      <div className="rounded-2xl border border-slate-200/80 bg-white/80 px-6 py-4 backdrop-blur-lg shadow-lg shadow-slate-150/30">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl tracking-tight text-slate-900 hover:text-blue-600 transition-colors">
            <Wrench className="h-6 w-6 text-blue-600" />
            <span>Service<span className="text-blue-600">Hub</span></span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-sm font-semibold text-slate-650 hover:text-slate-900 transition-colors">
              Home
            </Link>
            {user && (
              <Link href={getDashboardRoute()} className="text-sm font-semibold text-slate-650 hover:text-slate-900 transition-colors">
                Dashboard
              </Link>
            )}
            {user && user.role === "CUSTOMER" && (
              <Link href="/customer#chat" className="text-sm font-semibold text-slate-650 hover:text-slate-900 transition-colors flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                Inbox
              </Link>
            )}
            {user && user.role === "PROVIDER" && (
              <Link href="/provider#chat" className="text-sm font-semibold text-slate-650 hover:text-slate-900 transition-colors flex items-center gap-1">
                <MessageSquare className="h-4 w-4" />
                Inbox
              </Link>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-4">
            {user ? (
              <>
                {/* Notification Dropdown Container */}
                <div className="relative" ref={notifRef}>
                  <button
                    onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                    className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white ring-2 ring-white">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Dropdown Card */}
                  {notifDropdownOpen && (
                    <div className="absolute right-0 mt-3 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/50 animate-in fade-in slide-in-from-top-3 duration-200">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Notifications</span>
                        {unreadCount > 0 && (
                          <button
                            onClick={handleMarkAllRead}
                            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                          >
                            <Check className="h-3 w-3" /> Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-60 overflow-y-auto space-y-3 pr-1">
                        {notifications.length === 0 ? (
                          <div className="py-6 text-center text-xs text-slate-400">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.map((notif) => (
                            <div
                              key={notif.id}
                              onClick={() => markNotificationsRead(notif.id)}
                              className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                                notif.isRead
                                  ? "bg-slate-50/50 hover:bg-slate-100/50"
                                  : "bg-blue-50 border-l-2 border-blue-500 hover:bg-blue-100/30"
                              }`}
                            >
                              <div className="flex justify-between items-start gap-1">
                                <span className="text-xs font-bold text-slate-800">{notif.title}</span>
                                {!notif.isRead && <span className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1 flex-shrink-0" />}
                              </div>
                              <p className="text-[11px] text-slate-650 mt-1 leading-relaxed">{notif.message}</p>
                              <span className="text-[9px] text-slate-450 mt-1 block">
                                {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Profile Widget */}
                <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
                  <img
                    src={user.profileImage}
                    alt={user.name}
                    className="h-8 w-8 rounded-full border border-blue-500/30 object-cover"
                  />
                  <div className="flex flex-col text-left">
                    <span className="text-xs font-bold text-slate-800 max-w-[100px] truncate">{user.name}</span>
                    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold flex items-center gap-0.5">
                      {user.role === "ADMIN" && <Shield className="h-2 w-2 text-red-500" />}
                      {user.role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl text-slate-500 hover:text-red-655 hover:bg-red-50 transition-colors cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/auth/login"
                  className="text-sm font-semibold text-slate-650 hover:text-slate-900 px-3 py-1.5 transition-colors cursor-pointer"
                >
                  Login
                </Link>
                <Link
                  href="/auth/register"
                  className="text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-xl transition-all shadow-md shadow-blue-600/15 hover:shadow-blue-600/25 hover:bg-blue-500 cursor-pointer"
                >
                  Register
                </Link>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden mt-4 pt-4 border-t border-slate-100 flex flex-col gap-4 animate-in slide-in-from-top duration-200">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-sm font-semibold text-slate-650 hover:text-slate-950 transition-colors"
            >
              Home
            </Link>
            {user && (
              <Link
                href={getDashboardRoute()}
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-650 hover:text-slate-950 transition-colors"
              >
                Dashboard
              </Link>
            )}
            {user && user.role === "CUSTOMER" && (
              <Link
                href="/customer#chat"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-650 hover:text-slate-950 transition-colors flex items-center gap-2"
              >
                <MessageSquare className="h-4 w-4" />
                Inbox
              </Link>
            )}
            {user && user.role === "PROVIDER" && (
              <Link
                href="/provider#chat"
                onClick={() => setMobileMenuOpen(false)}
                className="text-sm font-semibold text-slate-650 hover:text-slate-950 transition-colors flex items-center gap-2"
              >
                <MessageSquare className="h-4 w-4" />
                Inbox
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
