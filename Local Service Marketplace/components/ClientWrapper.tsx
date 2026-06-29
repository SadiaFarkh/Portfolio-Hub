"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";

export default function ClientWrapper({ children }: { children: React.ReactNode }) {
  const { fetchUser, fetchNotifications, fetchBookings, user } = useStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function initApp() {
      await fetchUser();
      setLoading(false);
    }
    initApp();
  }, [fetchUser]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchBookings();
    }
  }, [user, fetchNotifications, fetchBookings]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 text-slate-800">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
          <p className="text-sm font-medium tracking-wide text-slate-500">Loading ServiceHub...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
