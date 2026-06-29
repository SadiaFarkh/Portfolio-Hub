"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Search, Star, ShieldCheck, MapPin, Calendar, Clock, DollarSign, PenTool, CheckCircle, ArrowRight, X } from "lucide-react";

interface Provider {
  id: string;
  businessName: string;
  category: string;
  bio: string;
  pricePerHour: number;
  experienceYears: number;
  skills: string[];
  portfolioImages: string[];
  isVerified: boolean;
  rating: number;
  user: {
    name: string;
    email: string;
    phoneNumber?: string;
    profileImage?: string;
  };
}

export default function LandingPageClient({ initialProviders }: { initialProviders: Provider[] }) {
  const { user } = useStore();
  const router = useRouter();
  const [providers, setProviders] = useState<Provider[]>(initialProviders);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);

  // Booking Form State
  const [serviceDate, setServiceDate] = useState("");
  const [hours, setHours] = useState(2);
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"STRIPE" | "EASYPAISA" | "JAZZCASH">("STRIPE");
  const [walletPhone, setWalletPhone] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = ["All", "Electrician", "Plumber", "AC Technician", "Carpenter", "Painter", "CCTV Installer", "Home Cleaning", "Tutor"];

  useEffect(() => {
    async function filterProviders() {
      const params = new URLSearchParams();
      if (selectedCategory !== "All") params.append("category", selectedCategory);
      if (searchQuery) params.append("search", searchQuery);
      if (verifiedOnly) params.append("verifiedOnly", "true");

      try {
        const res = await fetch(`/api/providers?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProviders(data.providers);
        }
      } catch (e) {
        console.error("Filter request failed", e);
      }
    }
    filterProviders();
  }, [searchQuery, selectedCategory, verifiedOnly]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push("/auth/login");
      return;
    }
    if (!selectedProvider) return;

    setIsSubmitting(true);
    const totalAmount = selectedProvider.pricePerHour * hours;

    try {
      // 1. Create booking
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          providerId: selectedProvider.id,
          serviceDate,
          hours,
          totalAmount,
          notes,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        alert(data.error || "Failed to create booking");
        setIsSubmitting(false);
        return;
      }

      const { booking } = await res.json();

      // 2. Submit payment (mock)
      const payRes = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId: booking.id,
          amount: totalAmount,
          method: paymentMethod,
          phoneNumber: walletPhone || undefined,
        }),
      });

      if (payRes.ok) {
        setBookingSuccess(true);
        setTimeout(() => {
          setBookingSuccess(false);
          setSelectedProvider(null);
          setServiceDate("");
          setNotes("");
          setWalletPhone("");
          router.push("/customer");
        }, 2500);
      } else {
        alert("Booking created but payment processing failed. You can retry from your dashboard.");
        setSelectedProvider(null);
        router.push("/customer");
      }
    } catch (e) {
      console.error(e);
      alert("Something went wrong during checkout.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 w-full text-slate-800 pb-20">
      {/* 1. Hero Section */}
      <section className="relative px-6 pt-16 pb-20 text-center max-w-5xl mx-auto">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none pulse-glow" />
        
        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-xs font-bold text-blue-700 mb-6">
          <ShieldCheck className="h-4.5 w-4.5 text-blue-600" /> Pakistan&apos;s #1 Local Service Marketplace
        </span>

        <h1 className="text-4xl md:text-6xl font-serif font-bold tracking-tight leading-tight text-slate-900">
          Professional Services <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-blue-700 to-cyan-600 font-sans font-black">
            At Your Doorstep
          </span>
        </h1>

        <p className="mt-6 text-slate-650 max-w-2xl mx-auto text-sm md:text-base leading-relaxed font-medium">
          Book verified local electricians, plumbers, AC technicians, carpenters, cleaners, and academic tutors. Insured jobs with upfront pricing.
        </p>

        {/* Search Bar Wrapper */}
        <div className="mt-10 max-w-2xl mx-auto flex flex-col md:flex-row items-center gap-3 p-2 rounded-2xl border border-slate-200 bg-white/95 shadow-xl shadow-slate-200/50 backdrop-blur-md">
          <div className="relative flex-1 w-full flex items-center pl-3">
            <Search className="h-5 w-5 text-slate-400 flex-shrink-0" />
            <input
              type="text"
              placeholder="Search business, skills (e.g. Wiring, Gas Refill)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent border-0 outline-0 ring-0 py-3 px-2.5 text-sm text-slate-800 placeholder-slate-400"
            />
          </div>

          <div className="w-full md:w-auto flex items-center justify-between border-t md:border-t-0 md:border-l border-slate-100 pt-2 md:pt-0 md:pl-4">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer select-none py-1">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="accent-blue-600 rounded border-slate-300 bg-transparent h-4 w-4"
              />
              Verified Only
            </label>
          </div>
        </div>
      </section>

      {/* 2. Category Chips Section */}
      <section className="px-6 max-w-7xl mx-auto mb-16">
        <h2 className="text-xs uppercase tracking-widest text-slate-450 font-bold text-center mb-6">
          Browse Categories
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                selectedCategory === cat
                  ? "bg-blue-600 border-blue-700 text-white shadow-md shadow-blue-600/20"
                  : "bg-white hover:bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 shadow-sm"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* 3. Provider Cards Grid */}
      <section className="px-6 max-w-7xl mx-auto mb-24">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900">Available Professionals</h2>
            <p className="text-xs text-slate-500 mt-1 font-semibold">Showing {providers.length} service providers based on active filters</p>
          </div>
        </div>

        {providers.length === 0 ? (
          <div className="border border-slate-200 bg-white rounded-2xl p-12 text-center text-slate-500 max-w-md mx-auto shadow-md">
            <Clock className="h-10 w-10 mx-auto text-blue-600 mb-3" />
            <h3 className="font-bold text-slate-800">No Service Providers Found</h3>
            <p className="text-xs mt-1 text-slate-500">Try adjusting your filters or search keywords.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {providers.map((provider) => (
              <div
                key={provider.id}
                className="border border-slate-200/80 bg-white rounded-2xl p-5 flex flex-col justify-between hover:shadow-xl hover:border-blue-300 transition-all duration-300 cursor-pointer shadow-sm"
                onClick={() => setSelectedProvider(provider)}
              >
                <div>
                  {/* Category Header */}
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 rounded bg-blue-50 text-blue-700 border border-blue-100">
                      {provider.category}
                    </span>
                    {provider.isVerified && (
                      <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2 py-1 rounded">
                        <ShieldCheck className="h-3 w-3 text-emerald-600" /> Verified Pro
                      </span>
                    )}
                  </div>

                  {/* Profile Info */}
                  <div className="flex items-center gap-3">
                    <img
                      src={provider.user.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80"}
                      alt={provider.user.name}
                      className="h-12 w-12 rounded-xl object-cover border border-slate-100 shadow-sm"
                    />
                    <div>
                      <h3 className="font-bold text-sm text-slate-800">{provider.user.name}</h3>
                      <span className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 font-semibold">
                        <MapPin className="h-3 w-3 text-blue-600" /> Islamabad, PK
                      </span>
                    </div>
                  </div>

                  {/* Business Name */}
                  <h4 className="mt-4 font-bold text-base text-slate-900 line-clamp-1">
                    {provider.businessName}
                  </h4>

                  {/* Bio */}
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-3 font-medium">
                    {provider.bio}
                  </p>

                  {/* Skills tags */}
                  <div className="flex flex-wrap gap-1 mt-4">
                    {provider.skills.slice(0, 3).map((skill, index) => (
                      <span key={index} className="text-[9px] font-bold text-slate-650 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {skill}
                      </span>
                    ))}
                    {provider.skills.length > 3 && (
                      <span className="text-[9px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                        +{provider.skills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer specs */}
                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Rate</span>
                    <span className="text-base font-extrabold text-slate-900">Rs. {provider.pricePerHour}</span>
                    <span className="text-[10px] text-slate-500 font-bold">/hr</span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Rating</span>
                    <div className="flex items-center gap-1 text-sm font-bold text-amber-500">
                      <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                      <span>{provider.rating > 0 ? provider.rating : "New"}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Stats section */}
      <section className="px-6 max-w-7xl mx-auto mb-24 py-12 rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-100/50">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-slate-100">
          <div className="py-4 md:py-0">
            <h3 className="text-4xl font-extrabold text-slate-900">50+</h3>
            <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-wider">Verified Professional Partners</p>
          </div>
          <div className="py-4 md:py-0">
            <h3 className="text-4xl font-extrabold text-blue-600">1,200+</h3>
            <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-wider">Successful Bookings Completed</p>
          </div>
          <div className="py-4 md:py-0">
            <h3 className="text-4xl font-extrabold text-slate-900">4.9/5</h3>
            <p className="text-xs text-slate-500 mt-2 font-bold uppercase tracking-wider">Average Customer Review Rating</p>
          </div>
        </div>
      </section>

      {/* 5. Booking Modal */}
      {selectedProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto text-slate-800">
            {/* Close Button */}
            <button
              onClick={() => setSelectedProvider(null)}
              className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {bookingSuccess ? (
              <div className="text-center py-12 space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 border border-emerald-100 text-emerald-650">
                  <CheckCircle className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">Booking Placed Successfully!</h3>
                <p className="text-xs text-slate-500">Processing secure payment transaction and preparing dashboard...</p>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-5">
                {/* Provider Card Header inside Modal */}
                <div className="flex gap-4 border-b border-slate-100 pb-4">
                  <img
                    src={selectedProvider.user.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80"}
                    alt={selectedProvider.user.name}
                    className="h-14 w-14 rounded-2xl object-cover border border-slate-200 shadow-sm"
                  />
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-blue-600">{selectedProvider.category}</span>
                    <h3 className="font-bold text-lg text-slate-900">{selectedProvider.businessName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">By {selectedProvider.user.name}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Service Date */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">Service Date & Time</label>
                    <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                      <Calendar className="h-4.5 w-4.5 text-slate-400 flex-shrink-0" />
                      <input
                        type="datetime-local"
                        required
                        value={serviceDate}
                        onChange={(e) => setServiceDate(e.target.value)}
                        className="bg-transparent border-0 outline-0 ring-0 text-xs w-full text-slate-800 ml-2"
                      />
                    </div>
                  </div>

                  {/* Service Hours */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-bold text-slate-600">Duration (Hours)</label>
                    <div className="relative flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5">
                      <Clock className="h-4.5 w-4.5 text-slate-400 flex-shrink-0" />
                      <input
                        type="number"
                        min="1"
                        max="24"
                        required
                        value={hours}
                        onChange={(e) => setHours(parseInt(e.target.value) || 1)}
                        className="bg-transparent border-0 outline-0 ring-0 text-xs w-full text-slate-800 ml-2"
                      />
                    </div>
                  </div>
                </div>

                {/* Booking Notes */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-600">Job Details / Notes</label>
                  <textarea
                    rows={3}
                    placeholder="Provide specific instructions, details about the repair/task..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 placeholder-slate-400 outline-0 ring-0 focus:border-blue-500"
                  />
                </div>

                {/* Payment Gateway Option */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-600">Secure Payment Method</label>
                  <div className="grid grid-cols-3 gap-2">
                    {["STRIPE", "EASYPAISA", "JAZZCASH"].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setPaymentMethod(m as any)}
                        className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          paymentMethod === m
                            ? "bg-blue-600 border-blue-700 text-white shadow-sm"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                        }`}
                      >
                        {m === "STRIPE" ? "Stripe / Card" : m === "EASYPAISA" ? "Easypaisa" : "JazzCash"}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile wallet phone input if Easypaisa/Jazzcash */}
                {paymentMethod !== "STRIPE" && (
                  <div className="flex flex-col gap-1.5 animate-in slide-in-from-top-2 duration-200">
                    <label className="text-xs font-bold text-slate-600">{paymentMethod === "EASYPAISA" ? "Easypaisa" : "JazzCash"} Wallet Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 03001234567"
                      value={walletPhone}
                      onChange={(e) => setWalletPhone(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-850 outline-0 ring-0 focus:border-blue-500"
                    />
                  </div>
                )}

                {/* Financial Summary */}
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-between text-sm font-semibold">
                  <div className="text-left text-slate-600 text-xs">
                    Hourly rate: Rs. {selectedProvider.pricePerHour} <br />
                    Duration: {hours} hours
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-bold">Total Checkout</span>
                    <span className="text-lg font-extrabold text-slate-900">Rs. {selectedProvider.pricePerHour * hours}</span>
                  </div>
                </div>

                {/* Submit Action */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-500/50 text-white font-bold py-3.5 rounded-xl transition-all shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <span>Pay & Confirm Booking</span>
                      <ArrowRight className="h-4.5 w-4.5" />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
