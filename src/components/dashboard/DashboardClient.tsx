"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CreditCard,
  FileText,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Printer,
  RefreshCw,
  Shield,
  User,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { cn, formatDate, formatINR, formatTime } from "@/lib/utils";
import type { ClassBooking, Membership, Payment, Profile } from "@/lib/types";

type TabKey = "overview" | "classes" | "payments" | "settings";

interface DashboardClientProps {
  profile: Profile;
  memberships: Membership[];
  payments: Payment[];
  bookings: ClassBooking[];
}

export function DashboardClient({
  profile: initialProfile,
  memberships,
  payments,
  bookings: initialBookings,
}: DashboardClientProps) {
  const [tab, setTab] = useState<TabKey>("overview");
  const [profile, setProfile] = useState(initialProfile);
  const [bookings, setBookings] = useState(initialBookings);
  const [invoice, setInvoice] = useState<Payment | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPass, setSavingPass] = useState(false);
  const [profileForm, setProfileForm] = useState({
    fullName: initialProfile.full_name,
    phone: initialProfile.phone ?? "",
  });
  const [passForm, setPassForm] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const router = useRouter();
  const { notify } = useToast();

  const activeMembership =
    memberships.find(
      (m) => m.status === "active" && new Date(m.expires_at) > new Date()
    ) ?? null;

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    notify("Signed out successfully.", "info");
    router.push("/");
    router.refresh();
  };

  const handleCancelBooking = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      const res = await fetch("/api/classes/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Could not cancel booking.", "error");
        return;
      }
      setBookings((prev) => prev.filter((b) => b.id !== bookingId));
      notify("Class booking cancelled and seat released.", "success");
    } catch {
      notify("Network error while cancelling.", "error");
    } finally {
      setCancellingId(null);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: profileForm.fullName.trim(),
          phone: profileForm.phone.trim() || null,
        })
        .eq("id", profile.id);

      if (error) {
        notify(error.message, "error");
        return;
      }
      setProfile((prev) => ({
        ...prev,
        full_name: profileForm.fullName.trim(),
        phone: profileForm.phone.trim() || null,
      }));
      notify("Profile updated!", "success");
    } catch {
      notify("Unable to update profile.", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passForm.newPassword.length < 8) {
      notify("Password must be at least 8 characters.", "error");
      return;
    }
    if (passForm.newPassword !== passForm.confirmPassword) {
      notify("Passwords do not match.", "error");
      return;
    }

    setSavingPass(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({
        password: passForm.newPassword,
      });
      if (error) {
        notify(error.message, "error");
        return;
      }
      setPassForm({ newPassword: "", confirmPassword: "" });
      notify("Password changed successfully!", "success");
    } catch {
      notify("Could not update password.", "error");
    } finally {
      setSavingPass(false);
    }
  };

  const tabs: { key: TabKey; label: string; icon: typeof LayoutDashboard }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "classes", label: "Booked Classes", icon: Calendar },
    { key: "payments", label: "Payments & Invoices", icon: CreditCard },
    { key: "settings", label: "Account Settings", icon: User },
  ];

  return (
    <div className="min-h-screen bg-obsidian">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-40 border-b border-white/[0.08] bg-[#070709]/90 backdrop-blur-xl">
        <div className="container-iron flex items-center justify-between gap-2 py-3.5 sm:py-4">
          <BrandLogo className="shrink-0" />
          <div className="flex items-center gap-2 sm:gap-3">
            {profile.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-lime-iron/40 bg-lime-iron/10 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-lime-iron hover:bg-lime-iron hover:text-obsidian sm:px-4 sm:text-xs"
              >
                <Shield className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Admin Panel</span>
                <span className="sm:hidden">Admin</span>
              </Link>
            )}
            <Link href="/#schedule" className="btn-ghost hidden sm:inline-flex">
              Book Classes
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-full border border-white/15 px-3 py-2 text-xs font-bold uppercase tracking-wider text-zinc-300 transition-colors hover:border-red-500/40 hover:text-red-300 sm:px-4"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container-iron py-10">
        {/* Welcome Banner */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="label-eyebrow">Member Dashboard</p>
            <h1 className="mt-2 font-display text-4xl font-extrabold uppercase text-white sm:text-5xl">
              Welcome,{" "}
              <span className="text-lime-iron">
                {profile.full_name.split(" ")[0] || "Athlete"}
              </span>
            </h1>
            <p className="mt-1 text-sm text-zinc-400">{profile.email}</p>
          </div>
          <Link
            href={
              activeMembership?.plan?.slug
                ? `/checkout?plan=${activeMembership.plan.slug}`
                : "/checkout?plan=pro"
            }
            className="btn-primary self-start sm:self-auto"
          >
            <RefreshCw className="h-4 w-4" />
            {activeMembership ? "Renew / Upgrade" : "Activate Membership"}
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="no-print -mx-4 mt-8 flex gap-2 overflow-x-auto border-b border-white/[0.08] px-4 pb-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-all sm:px-5",
                  tab === item.key
                    ? "bg-lime-iron text-obsidian"
                    : "border border-white/10 bg-white/[0.03] text-zinc-300 hover:text-white"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* OVERVIEW */}
        {tab === "overview" && (
          <div className="mt-8 grid gap-6 lg:grid-cols-12">
            {/* Active Membership Card */}
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-3xl border border-lime-iron/35 bg-gradient-to-br from-[#141A0B] via-[#0E1015] to-[#0A0B0F] p-7 sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-lime-iron">
                      Current Membership
                    </p>
                    <h2 className="mt-2 font-display text-4xl font-extrabold uppercase text-white">
                      {activeMembership?.plan?.name ?? "No Active Plan"}
                    </h2>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider",
                      activeMembership
                        ? "border border-lime-iron/40 bg-lime-iron/15 text-lime-iron"
                        : "border border-white/15 bg-white/5 text-zinc-400"
                    )}
                  >
                    {activeMembership ? "Active" : "Inactive"}
                  </span>
                </div>

                {activeMembership ? (
                  <div className="mt-8 grid gap-5 sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                        Membership ID
                      </p>
                      <p className="mt-1 font-mono text-sm font-bold text-lime-iron">
                        {activeMembership.membership_code}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                        Purchase Date
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {formatDate(activeMembership.starts_at)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                        Expiry Date
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {formatDate(activeMembership.expires_at)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    <p className="text-sm text-zinc-400">
                      Choose a membership plan to unlock full gym access, priority
                      class bookings, and your digital membership ID.
                    </p>
                    <Link href="/#membership" className="btn-primary">
                      Explore Plans
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
              <div className="glass-card rounded-2xl p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                  Upcoming Classes Booked
                </p>
                <p className="mt-2 font-display text-4xl font-extrabold text-white">
                  {bookings.length}
                </p>
                <Link
                  href="/#schedule"
                  className="mt-3 inline-block text-xs font-bold uppercase tracking-wider text-lime-iron hover:underline"
                >
                  Browse Class Timetable →
                </Link>
              </div>
              <div className="glass-card rounded-2xl p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                  Profile Summary
                </p>
                <p className="mt-2 font-semibold text-white">{profile.full_name}</p>
                <p className="mt-0.5 text-sm text-zinc-400">
                  {profile.phone || "No phone number added"}
                </p>
                <button
                  type="button"
                  onClick={() => setTab("settings")}
                  className="mt-3 text-xs font-bold uppercase tracking-wider text-lime-iron hover:underline"
                >
                  Edit Profile →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* BOOKED CLASSES */}
        {tab === "classes" && (
          <div className="mt-8">
            {bookings.length === 0 ? (
              <div className="glass-card rounded-3xl p-10 text-center">
                <Calendar className="mx-auto h-10 w-10 text-lime-iron/70" />
                <h2 className="mt-4 font-display text-2xl font-bold uppercase text-white">
                  No Booked Classes Yet
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Reserve your seat in an upcoming strength, HIIT, or functional
                  training class.
                </p>
                <Link href="/#schedule" className="btn-primary mt-6">
                  View Schedule
                </Link>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="glass-card flex flex-col justify-between rounded-2xl p-6"
                  >
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-lime-iron">
                        Confirmed Reservation
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                        {b.gym_class?.title ?? "Class Session"}
                      </h3>
                      <p className="mt-2 text-sm text-zinc-400">
                        Coach: {b.gym_class?.trainer?.name ?? "Iron Rep Coach"} ·{" "}
                        {b.gym_class?.location_room ?? "Main Studio"}
                      </p>
                      <p className="mt-1 text-sm text-zinc-300">
                        {formatDate(b.gym_class?.class_date)} at{" "}
                        {formatTime(b.gym_class?.start_time)} (
                        {b.gym_class?.duration_minutes ?? 60} min)
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={cancellingId === b.id}
                      onClick={() => handleCancelBooking(b.id)}
                      className="mt-5 self-start rounded-full border border-red-500/35 px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-300 transition-colors hover:bg-red-500/15 disabled:opacity-50"
                    >
                      {cancellingId === b.id
                        ? "Cancelling..."
                        : "Cancel Reservation"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PAYMENTS & INVOICES */}
        {tab === "payments" && (
          <div className="mt-8">
            {payments.length === 0 ? (
              <div className="glass-card rounded-3xl p-10 text-center">
                <FileText className="mx-auto h-10 w-10 text-lime-iron/70" />
                <h2 className="mt-4 font-display text-2xl font-bold uppercase text-white">
                  No Transactions Found
                </h2>
                <p className="mt-2 text-sm text-zinc-400">
                  Once you purchase a membership plan, your receipts and invoices
                  will appear here.
                </p>
              </div>
            ) : (
              <div className="glass-card overflow-x-auto rounded-3xl">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-white/[0.08] text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                    <tr>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4">Plan</th>
                      <th className="px-6 py-4">Amount</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Receipt</th>
                      <th className="px-6 py-4 text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {payments.map((p) => (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="px-6 py-4 text-zinc-300">
                          {formatDate(p.created_at)}
                        </td>
                        <td className="px-6 py-4 font-semibold text-white">
                          {p.plan?.name ?? "Membership"}
                        </td>
                        <td className="px-6 py-4 font-mono text-white">
                          {formatINR(p.amount_paise / 100)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                              p.status === "captured" &&
                                "bg-lime-iron/15 text-lime-iron",
                              p.status === "failed" &&
                                "bg-red-500/15 text-red-400",
                              (p.status === "created" || p.status === "pending") &&
                                "bg-amber-500/15 text-amber-300"
                            )}
                          >
                            {p.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-mono text-xs text-zinc-400">
                          {p.receipt_number ?? "—"}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => setInvoice(p)}
                            className="text-xs font-bold uppercase tracking-wider text-lime-iron hover:underline"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SETTINGS */}
        {tab === "settings" && (
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <form
              onSubmit={handleUpdateProfile}
              className="glass-card space-y-5 rounded-3xl p-7"
            >
              <div className="flex items-center gap-2.5">
                <User className="h-5 w-5 text-lime-iron" />
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  Profile Information
                </h2>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300">
                  Full Name
                </label>
                <input
                  required
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, fullName: e.target.value })
                  }
                  className="input-dark"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, phone: e.target.value })
                  }
                  placeholder="+91 98765 43210"
                  className="input-dark"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="btn-primary"
              >
                {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
                Save Profile
              </button>
            </form>

            <form
              onSubmit={handleChangePassword}
              className="glass-card space-y-5 rounded-3xl p-7"
            >
              <div className="flex items-center gap-2.5">
                <KeyRound className="h-5 w-5 text-lime-iron" />
                <h2 className="font-display text-2xl font-bold uppercase text-white">
                  Change Password
                </h2>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={passForm.newPassword}
                  onChange={(e) =>
                    setPassForm({ ...passForm, newPassword: e.target.value })
                  }
                  placeholder="Min 8 characters"
                  className="input-dark"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={passForm.confirmPassword}
                  onChange={(e) =>
                    setPassForm({
                      ...passForm,
                      confirmPassword: e.target.value,
                    })
                  }
                  placeholder="Re-enter password"
                  className="input-dark"
                />
              </div>

              <button type="submit" disabled={savingPass} className="btn-secondary">
                {savingPass && <Loader2 className="h-4 w-4 animate-spin" />}
                Update Password
              </button>
            </form>
          </div>
        )}
      </main>

      {/* Printable Invoice Modal */}
      {invoice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setInvoice(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#0D0F14] p-7 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <BrandLogo />
              <button
                type="button"
                onClick={() => setInvoice(null)}
                className="no-print rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-6 space-y-3 border-y border-white/10 py-5 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Receipt No.</span>
                <span className="font-mono text-white">
                  {invoice.receipt_number ?? "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Member</span>
                <span className="text-white">{profile.full_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Plan</span>
                <span className="font-semibold text-white">
                  {invoice.plan?.name ?? "Membership"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Membership ID</span>
                <span className="font-mono text-lime-iron">
                  {invoice.membership?.membership_code ?? "Pending"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Transaction ID</span>
                <span className="font-mono text-xs text-zinc-300">
                  {invoice.razorpay_payment_id ?? invoice.razorpay_order_id}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Status</span>
                <span className="uppercase text-lime-iron">{invoice.status}</span>
              </div>
              <div className="flex justify-between pt-2 text-base font-bold">
                <span className="text-white">Total</span>
                <span className="text-lime-iron">
                  {formatINR(invoice.amount_paise / 100)}
                </span>
              </div>
            </div>

            <div className="no-print mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="btn-primary"
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
