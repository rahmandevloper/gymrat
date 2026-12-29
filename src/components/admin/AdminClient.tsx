"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  CreditCard,
  Globe,
  LogOut,
  MessageSquare,
  Plus,
  Search,
  Shield,
  Sparkles,
  Trash2,
  Users,
  Award,
  Layers,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { AdminCmsTab } from "@/components/admin/AdminCmsTab";
import { AdminTrialsTab } from "@/components/admin/AdminTrialsTab";
import { cn, formatDate, formatINR, formatTime } from "@/lib/utils";
import type {
  ClassBooking,
  Enquiry,
  GalleryItem,
  GymClass,
  Membership,
  MembershipPlan,
  Payment,
  Profile,
  Program,
  SiteSettingsBundle,
  Testimonial,
  Trainer,
} from "@/lib/types";

type AdminTab =
  | "analytics"
  | "trials"
  | "members"
  | "plans"
  | "payments"
  | "classes"
  | "trainers"
  | "enquiries"
  | "cms";

interface AdminClientProps {
  adminName: string;
  serverStats?: {
    total_members: number;
    active_memberships: number;
    total_revenue_inr: number;
    new_registrations: number;
    total_trials?: number;
    active_trials?: number;
    expired_trials?: number;
    revoked_trials?: number;
    trial_conversions?: number;
  } | null;
  initialMembers: Profile[];
  initialMemberships: Membership[];
  initialPlans: MembershipPlan[];
  initialPayments: Payment[];
  programs: Program[];
  initialTrainers: Trainer[];
  initialClasses: GymClass[];
  initialBookings: ClassBooking[];
  initialEnquiries: Enquiry[];
  initialSettings: SiteSettingsBundle;
  initialGallery: GalleryItem[];
  initialTestimonials: Testimonial[];
}

export function AdminClient({
  adminName,
  serverStats,
  initialMembers,
  initialMemberships,
  initialPlans,
  initialPayments,
  programs,
  initialTrainers,
  initialClasses,
  initialBookings,
  initialEnquiries,
  initialSettings,
  initialGallery,
  initialTestimonials,
}: AdminClientProps) {
  const [tab, setTab] = useState<AdminTab>("analytics");
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [plans, setPlans] = useState(initialPlans);
  const [memberships, setMemberships] = useState(initialMemberships);
  const [trainers, setTrainers] = useState(initialTrainers);
  const [classes, setClasses] = useState(initialClasses);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const { notify } = useToast();
  const router = useRouter();

  // New Plan Form
  const [planForm, setPlanForm] = useState({
    name: "",
    slug: "",
    tagline: "",
    price_inr: 1999,
    duration_days: 30,
    featuresText: "Full gym access\nLocker access",
    is_popular: false,
  });

  // New Trainer Form
  const [trainerForm, setTrainerForm] = useState({
    name: "",
    specialization: "",
    experience: "",
    bio: "",
    image_url: "",
    certificationsText: "",
  });

  // New Class Form
  const [classForm, setClassForm] = useState({
    title: "",
    program_id: "",
    trainer_id: "",
    description: "",
    class_date: new Date().toISOString().split("T")[0],
    start_time: "07:00",
    duration_minutes: 60,
    capacity: 16,
    location_room: "Main Studio",
  });

  // Derived Analytics (prefers server-side Postgres aggregation RPC when available)
  const analytics = useMemo(() => {
    if (serverStats) {
      return {
        totalMembers: Number(serverStats.total_members),
        activeMemberships: Number(serverStats.active_memberships),
        totalRevenue: Number(serverStats.total_revenue_inr),
        newRegistrations: Number(serverStats.new_registrations),
      };
    }
    const activeMemberships = initialMemberships.filter(
      (m) => m.status === "active" && new Date(m.expires_at) > new Date()
    ).length;
    const totalRevenue = initialPayments
      .filter((p) => p.status === "captured")
      .reduce((acc, p) => acc + p.amount_paise / 100, 0);
    const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
    const newRegistrations = initialMembers.filter(
      (m) => new Date(m.created_at).getTime() >= thirtyDaysAgo
    ).length;
    return {
      totalMembers: initialMembers.length,
      activeMemberships,
      totalRevenue,
      newRegistrations,
    };
  }, [serverStats, initialMembers, initialMemberships, initialPayments]);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return initialMembers;
    return initialMembers.filter(
      (m) =>
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.phone ?? "").toLowerCase().includes(q)
    );
  }, [initialMembers, search]);

  const filteredPayments = useMemo(() => {
    if (paymentFilter === "all") return initialPayments;
    return initialPayments.filter((p) => p.status === paymentFilter);
  }, [initialPayments, paymentFilter]);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  // Plan actions
  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/plans", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: planForm.name,
        slug: planForm.slug.toLowerCase(),
        tagline: planForm.tagline,
        price_inr: Number(planForm.price_inr),
        duration_days: Number(planForm.duration_days),
        features: planForm.featuresText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        is_popular: planForm.is_popular,
        is_active: true,
        sort_order: plans.length + 1,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to create plan.", "error");
      return;
    }
    setPlans((prev) => [...prev, data.plan]);
    setPlanForm({
      name: "",
      slug: "",
      tagline: "",
      price_inr: 1999,
      duration_days: 30,
      featuresText: "",
      is_popular: false,
    });
    notify("Membership plan created!", "success");
  };

  const togglePlanActive = async (plan: MembershipPlan) => {
    const res = await fetch(`/api/admin/plans/${plan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: !plan.is_active }),
    });
    const data = await res.json();
    if (res.ok) {
      setPlans((prev) => prev.map((p) => (p.id === plan.id ? data.plan : p)));
      notify(`Plan ${data.plan.is_active ? "activated" : "deactivated"}.`, "info");
    }
  };

  // Trainer actions
  const handleAddTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/trainers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: trainerForm.name,
        specialization: trainerForm.specialization,
        experience: trainerForm.experience,
        bio: trainerForm.bio,
        image_url: trainerForm.image_url || null,
        certifications: trainerForm.certificationsText
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        sort_order: trainers.length + 1,
        is_active: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to add trainer.", "error");
      return;
    }
    setTrainers((prev) => [...prev, data.trainer]);
    setTrainerForm({
      name: "",
      specialization: "",
      experience: "",
      bio: "",
      image_url: "",
      certificationsText: "",
    });
    notify("Trainer profile added!", "success");
  };

  const handleDeleteTrainer = async (id: string) => {
    const res = await fetch(`/api/admin/trainers/${id}`, { method: "DELETE" });
    if (res.ok) {
      setTrainers((prev) => prev.filter((t) => t.id !== id));
      notify("Trainer removed.", "info");
    }
  };

  // Class actions
  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/classes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...classForm,
        duration_minutes: Number(classForm.duration_minutes),
        capacity: Number(classForm.capacity),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to add class.", "error");
      return;
    }
    setClasses((prev) => [...prev, data.gymClass]);
    setClassForm((prev) => ({ ...prev, title: "", description: "" }));
    notify("Class scheduled!", "success");
  };

  const handleDeleteClass = async (id: string) => {
    const res = await fetch(`/api/admin/classes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setClasses((prev) => prev.filter((c) => c.id !== id));
      notify("Class deleted.", "info");
    }
  };

  // Enquiry actions
  const updateEnquiryStatus = async (
    id: string,
    status: "new" | "in_progress" | "resolved"
  ) => {
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (res.ok) {
      setEnquiries((prev) =>
        prev.map((en) => (en.id === id ? data.enquiry : en))
      );
      notify(`Marked enquiry as ${status}.`, "success");
    }
  };

  const navItems: { key: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { key: "analytics", label: "Analytics", icon: BarChart3 },
    { key: "trials", label: "Free Trials", icon: Sparkles },
    { key: "members", label: "Members", icon: Users },
    { key: "plans", label: "Plans", icon: Layers },
    { key: "payments", label: "Payments", icon: CreditCard },
    { key: "classes", label: "Classes", icon: Calendar },
    { key: "trainers", label: "Trainers", icon: Award },
    { key: "enquiries", label: "Enquiries", icon: MessageSquare },
    { key: "cms", label: "Website CMS", icon: Globe },
  ];

  return (
    <div className="min-h-screen bg-obsidian">
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070709]/90 backdrop-blur-xl">
        <div className="container-iron flex items-center justify-between gap-2 py-3.5 sm:py-4">
          <div className="flex shrink-0 items-center gap-3">
            <BrandLogo />
            <span className="hidden items-center gap-1.5 rounded-full border border-lime-iron/35 bg-lime-iron/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-lime-iron sm:inline-flex">
              <Shield className="h-3 w-3" />
              Admin Portal
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden text-xs text-zinc-400 md:inline">
              {adminName}
            </span>
            <Link href="/" className="btn-ghost whitespace-nowrap px-3 text-xs sm:px-4">
              <span className="hidden sm:inline">View Site</span>
              <span className="sm:hidden">Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 px-3 py-2 text-xs font-bold uppercase tracking-wider text-zinc-300 hover:border-red-500/40 hover:text-red-300 sm:px-4"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="container-iron py-6 sm:py-8">
        {/* Nav Pills */}
        <div className="-mx-4 mb-8 flex gap-2 overflow-x-auto border-b border-white/[0.08] px-4 pb-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] transition-all",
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

        {/* ANALYTICS */}
        {tab === "analytics" && (
          <div className="space-y-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "Total Members", value: analytics.totalMembers },
                { label: "Active Memberships", value: analytics.activeMemberships },
                {
                  label: "Total Revenue",
                  value: formatINR(analytics.totalRevenue),
                },
                { label: "New (30 Days)", value: analytics.newRegistrations },
              ].map((kpi) => (
                <div key={kpi.label} className="glass-card rounded-2xl p-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                    {kpi.label}
                  </p>
                  <p className="mt-2 font-display text-4xl font-extrabold text-white">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  label: "Total Free Trials",
                  value: Number(serverStats?.total_trials ?? memberships.filter((m) => m.is_trial).length),
                  accent: "text-white",
                },
                {
                  label: "Active Free Trials",
                  value: Number(
                    serverStats?.active_trials ??
                      memberships.filter(
                        (m) => m.is_trial && m.status === "active" && new Date(m.expires_at) > new Date()
                      ).length
                  ),
                  accent: "text-emerald-400",
                },
                {
                  label: "Expired Free Trials",
                  value: Number(
                    serverStats?.expired_trials ??
                      memberships.filter(
                        (m) =>
                          m.is_trial &&
                          m.status !== "cancelled" &&
                          (m.status === "expired" || new Date(m.expires_at) <= new Date())
                      ).length
                  ),
                  accent: "text-amber-300",
                },
                {
                  label: "Trial-to-Paid Conversions",
                  value: Number(serverStats?.trial_conversions ?? 0),
                  accent: "text-lime-iron",
                },
              ].map((kpi) => (
                <div key={kpi.label} className="glass-card rounded-2xl p-6">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-400">
                    {kpi.label}
                  </p>
                  <p className={cn("mt-2 font-display text-4xl font-extrabold", kpi.accent)}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="glass-card rounded-3xl p-6">
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  Recent Payments
                </h3>
                <div className="mt-4 divide-y divide-white/[0.06]">
                  {initialPayments.slice(0, 5).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-white">
                          {p.profile?.full_name || "Member"}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {p.plan?.name} · {formatDate(p.created_at)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono font-semibold text-white">
                          {formatINR(p.amount_paise / 100)}
                        </p>
                        <p className="text-[10px] uppercase text-lime-iron">
                          {p.status}
                        </p>
                      </div>
                    </div>
                  ))}
                  {initialPayments.length === 0 && (
                    <p className="py-6 text-sm text-zinc-500">
                      No payment records yet.
                    </p>
                  )}
                </div>
              </div>

              <div className="glass-card rounded-3xl p-6">
                <h3 className="font-display text-xl font-bold uppercase text-white">
                  Upcoming Classes ({initialBookings.length} Active Bookings)
                </h3>
                <div className="mt-4 divide-y divide-white/[0.06]">
                  {classes.slice(0, 5).map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-white">{c.title}</p>
                        <p className="text-xs text-zinc-400">
                          {formatDate(c.class_date)} · {formatTime(c.start_time)}
                        </p>
                      </div>
                      <span className="rounded-full bg-white/[0.06] px-3 py-1 font-mono text-xs text-lime-iron">
                        {c.booked_count}/{c.capacity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* FREE TRIALS */}
        {tab === "trials" && (
          <AdminTrialsTab
            memberships={memberships}
            serverStats={serverStats}
            onTrialUpdated={(updated) =>
              setMemberships((prev) =>
                prev.map((m) => (m.id === updated.id ? updated : m))
              )
            }
          />
        )}

        {/* MEMBERS */}
        {tab === "members" && (
          <div className="space-y-5">
            <div className="relative max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search members by name, email, or phone..."
                className="input-dark pl-10"
              />
            </div>

            <div className="glass-card overflow-x-auto rounded-3xl">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-white/[0.08] text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                  <tr>
                    <th className="px-6 py-4">Member</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Membership</th>
                    <th className="px-6 py-4">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredMembers.map((m) => {
                    const mem = memberships.find(
                      (x) =>
                        x.user_id === m.id &&
                        x.status === "active" &&
                        new Date(x.expires_at) > new Date()
                    );
                    return (
                      <tr key={m.id} className="hover:bg-white/[0.02]">
                        <td className="px-6 py-4">
                          <p className="font-semibold text-white">
                            {m.full_name || "Unnamed"}
                          </p>
                          <p className="text-xs text-zinc-400">{m.email}</p>
                        </td>
                        <td className="px-6 py-4 text-zinc-300">
                          {m.phone ?? "—"}
                        </td>
                        <td className="px-6 py-4 uppercase text-xs text-zinc-300">
                          {m.role}
                        </td>
                        <td className="px-6 py-4">
                          {mem ? (
                            <span className="rounded-full bg-lime-iron/15 px-3 py-1 text-[10px] font-bold uppercase text-lime-iron">
                              {mem.plan?.name} · {mem.membership_code}
                            </span>
                          ) : (
                            <span className="text-xs text-zinc-500">None</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-zinc-400">
                          {formatDate(m.created_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* PLANS */}
        {tab === "plans" && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreatePlan}
              className="glass-card space-y-4 rounded-3xl p-6"
            >
              <h3 className="font-display text-2xl font-bold uppercase text-white">
                Add Membership Plan
              </h3>
              <div className="grid gap-4 md:grid-cols-4">
                <input
                  required
                  placeholder="Plan Name (e.g. ANNUAL ELITE)"
                  value={planForm.name}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, name: e.target.value })
                  }
                  className="input-dark"
                />
                <input
                  required
                  placeholder="slug (e.g. annual-elite)"
                  value={planForm.slug}
                  onChange={(e) =>
                    setPlanForm({ ...planForm, slug: e.target.value })
                  }
                  className="input-dark"
                />
                <input
                  required
                  type="number"
                  placeholder="Price INR"
                  value={planForm.price_inr}
                  onChange={(e) =>
                    setPlanForm({
                      ...planForm,
                      price_inr: Number(e.target.value),
                    })
                  }
                  className="input-dark"
                />
                <input
                  required
                  type="number"
                  placeholder="Duration Days"
                  value={planForm.duration_days}
                  onChange={(e) =>
                    setPlanForm({
                      ...planForm,
                      duration_days: Number(e.target.value),
                    })
                  }
                  className="input-dark"
                />
              </div>
              <input
                placeholder="Tagline"
                value={planForm.tagline}
                onChange={(e) =>
                  setPlanForm({ ...planForm, tagline: e.target.value })
                }
                className="input-dark"
              />
              <textarea
                rows={3}
                placeholder="One feature benefit per line..."
                value={planForm.featuresText}
                onChange={(e) =>
                  setPlanForm({ ...planForm, featuresText: e.target.value })
                }
                className="input-dark resize-none"
              />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <label className="flex items-center gap-2 text-xs text-zinc-300">
                  <input
                    type="checkbox"
                    checked={planForm.is_popular}
                    onChange={(e) =>
                      setPlanForm({ ...planForm, is_popular: e.target.checked })
                    }
                    className="accent-lime-400"
                  />
                  Mark as Most Popular
                </label>
                <button type="submit" className="btn-primary">
                  <Plus className="h-4 w-4" />
                  Create Plan
                </button>
              </div>
            </form>

            <div className="grid gap-5 md:grid-cols-3">
              {plans.map((p) => (
                <div key={p.id} className="glass-card rounded-2xl p-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-display text-2xl font-bold uppercase text-white">
                        {p.name}
                      </h4>
                      <p className="font-mono text-lg font-bold text-lime-iron">
                        {formatINR(p.price_inr)} / {p.duration_days}d
                      </p>
                    </div>
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase",
                        p.is_active
                          ? "bg-lime-iron/15 text-lime-iron"
                          : "bg-red-500/15 text-red-400"
                      )}
                    >
                      {p.is_active ? "Active" : "Disabled"}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-1 text-xs text-zinc-400">
                    {p.features.map((f) => (
                      <li key={f}>• {f}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => togglePlanActive(p)}
                    className="btn-secondary mt-5 w-full py-2 text-xs"
                  >
                    {p.is_active ? "Deactivate Plan" : "Activate Plan"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAYMENTS */}
        {tab === "payments" && (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {["all", "captured", "created", "pending", "failed"].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPaymentFilter(st)}
                  className={cn(
                    "rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider",
                    paymentFilter === st
                      ? "border-lime-iron bg-lime-iron text-obsidian"
                      : "border-white/10 text-zinc-400 hover:text-white"
                  )}
                >
                  {st}
                </button>
              ))}
            </div>

            <div className="glass-card overflow-x-auto rounded-3xl">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="border-b border-white/[0.08] text-[11px] uppercase tracking-[0.18em] text-zinc-400">
                  <tr>
                    <th className="px-6 py-4">Member</th>
                    <th className="px-6 py-4">Plan</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Razorpay Tx ID</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06]">
                  {filteredPayments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-6 py-4">
                        <p className="font-semibold text-white">
                          {p.profile?.full_name || "Member"}
                        </p>
                        <p className="text-xs text-zinc-400">
                          {p.profile?.email}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-zinc-200">
                        {p.plan?.name ?? "—"}
                      </td>
                      <td className="px-6 py-4 font-mono text-white">
                        {formatINR(p.amount_paise / 100)}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase",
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
                        {p.razorpay_payment_id ?? p.razorpay_order_id}
                      </td>
                      <td className="px-6 py-4 text-zinc-400">
                        {formatDate(p.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CLASSES */}
        {tab === "classes" && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddClass}
              className="glass-card space-y-4 rounded-3xl p-6"
            >
              <h3 className="font-display text-2xl font-bold uppercase text-white">
                Schedule New Class
              </h3>
              <div className="grid gap-4 md:grid-cols-3">
                <input
                  required
                  placeholder="Class Title"
                  value={classForm.title}
                  onChange={(e) =>
                    setClassForm({ ...classForm, title: e.target.value })
                  }
                  className="input-dark"
                />
                <select
                  value={classForm.program_id}
                  onChange={(e) =>
                    setClassForm({ ...classForm, program_id: e.target.value })
                  }
                  className="input-dark"
                >
                  <option value="">Select Program (Optional)</option>
                  {programs.map((pr) => (
                    <option key={pr.id} value={pr.id}>
                      {pr.title}
                    </option>
                  ))}
                </select>
                <select
                  value={classForm.trainer_id}
                  onChange={(e) =>
                    setClassForm({ ...classForm, trainer_id: e.target.value })
                  }
                  className="input-dark"
                >
                  <option value="">Assign Trainer (Optional)</option>
                  {trainers.map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tr.name}
                    </option>
                  ))}
                </select>
                <input
                  required
                  type="date"
                  value={classForm.class_date}
                  onChange={(e) =>
                    setClassForm({ ...classForm, class_date: e.target.value })
                  }
                  className="input-dark"
                />
                <input
                  required
                  type="time"
                  value={classForm.start_time}
                  onChange={(e) =>
                    setClassForm({ ...classForm, start_time: e.target.value })
                  }
                  className="input-dark"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    required
                    type="number"
                    placeholder="Mins"
                    value={classForm.duration_minutes}
                    onChange={(e) =>
                      setClassForm({
                        ...classForm,
                        duration_minutes: Number(e.target.value),
                      })
                    }
                    className="input-dark"
                  />
                  <input
                    required
                    type="number"
                    placeholder="Seats"
                    value={classForm.capacity}
                    onChange={(e) =>
                      setClassForm({
                        ...classForm,
                        capacity: Number(e.target.value),
                      })
                    }
                    className="input-dark"
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Class Session
              </button>
            </form>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {classes.map((cls) => (
                <div key={cls.id} className="glass-card rounded-2xl p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-xl font-bold uppercase text-white">
                        {cls.title}
                      </h4>
                      <p className="text-xs text-zinc-400">
                        {formatDate(cls.class_date)} · {formatTime(cls.start_time)}
                      </p>
                      <p className="mt-1 text-xs text-lime-iron">
                        {cls.trainer?.name ?? "No trainer assigned"} ·{" "}
                        {cls.booked_count}/{cls.capacity} seats
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteClass(cls.id)}
                      className="rounded-lg p-2 text-red-400 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRAINERS */}
        {tab === "trainers" && (
          <div className="space-y-6">
            <form
              onSubmit={handleAddTrainer}
              className="glass-card space-y-4 rounded-3xl p-6"
            >
              <h3 className="font-display text-2xl font-bold uppercase text-white">
                Add Trainer Profile
              </h3>
              <div className="grid gap-4 md:grid-cols-3">
                <input
                  required
                  placeholder="Trainer Name"
                  value={trainerForm.name}
                  onChange={(e) =>
                    setTrainerForm({ ...trainerForm, name: e.target.value })
                  }
                  className="input-dark"
                />
                <input
                  required
                  placeholder="Specialization"
                  value={trainerForm.specialization}
                  onChange={(e) =>
                    setTrainerForm({
                      ...trainerForm,
                      specialization: e.target.value,
                    })
                  }
                  className="input-dark"
                />
                <input
                  required
                  placeholder="Experience (e.g. 8+ Years)"
                  value={trainerForm.experience}
                  onChange={(e) =>
                    setTrainerForm({
                      ...trainerForm,
                      experience: e.target.value,
                    })
                  }
                  className="input-dark"
                />
                <input
                  placeholder="Photo URL (optional)"
                  value={trainerForm.image_url}
                  onChange={(e) =>
                    setTrainerForm({
                      ...trainerForm,
                      image_url: e.target.value,
                    })
                  }
                  className="input-dark md:col-span-2"
                />
                <input
                  placeholder="Certifications (comma separated)"
                  value={trainerForm.certificationsText}
                  onChange={(e) =>
                    setTrainerForm({
                      ...trainerForm,
                      certificationsText: e.target.value,
                    })
                  }
                  className="input-dark"
                />
              </div>
              <textarea
                required
                rows={2}
                placeholder="Short coaching biography..."
                value={trainerForm.bio}
                onChange={(e) =>
                  setTrainerForm({ ...trainerForm, bio: e.target.value })
                }
                className="input-dark resize-none"
              />
              <button type="submit" className="btn-primary">
                <Plus className="h-4 w-4" />
                Add Trainer
              </button>
            </form>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {trainers.map((tr) => (
                <div key={tr.id} className="glass-card rounded-2xl p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-display text-xl font-bold uppercase text-white">
                        {tr.name}
                      </h4>
                      <p className="text-xs text-lime-iron">
                        {tr.specialization}
                      </p>
                      <p className="mt-1 text-xs text-zinc-400">
                        {tr.experience}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteTrainer(tr.id)}
                      className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/15"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ENQUIRIES */}
        {tab === "enquiries" && (
          <div className="space-y-4">
            {enquiries.length === 0 ? (
              <div className="glass-card rounded-3xl p-10 text-center text-sm text-zinc-400">
                No contact enquiries submitted yet.
              </div>
            ) : (
              enquiries.map((en) => (
                <div
                  key={en.id}
                  className="glass-card flex flex-col justify-between gap-4 rounded-2xl p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-white">{en.name}</p>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase",
                          en.status === "resolved"
                            ? "bg-lime-iron/15 text-lime-iron"
                            : en.status === "in_progress"
                              ? "bg-amber-500/15 text-amber-300"
                              : "bg-blue-500/15 text-blue-300"
                        )}
                      >
                        {en.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400">
                      {en.email} {en.phone ? `· ${en.phone}` : ""} ·{" "}
                      {formatDate(en.created_at)}
                    </p>
                    <p className="mt-2 text-sm text-zinc-300">{en.message}</p>
                  </div>
                  {en.status !== "resolved" && (
                    <button
                      type="button"
                      onClick={() => updateEnquiryStatus(en.id, "resolved")}
                      className="btn-primary shrink-0 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* WEBSITE CMS */}
        {tab === "cms" && (
          <AdminCmsTab
            initialSettings={initialSettings}
            initialGallery={initialGallery}
            initialTestimonials={initialTestimonials}
          />
        )}
      </main>
    </div>
  );
}
