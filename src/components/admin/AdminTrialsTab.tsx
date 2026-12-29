"use client";

import { useMemo, useState } from "react";
import { Ban, CheckCircle2, Loader2, Search, Sparkles } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { cn, formatDate } from "@/lib/utils";
import type { Membership } from "@/lib/types";

interface AdminTrialsTabProps {
  memberships: Membership[];
  serverStats?: {
    total_trials?: number;
    active_trials?: number;
    expired_trials?: number;
    revoked_trials?: number;
    trial_conversions?: number;
  } | null;
  onTrialUpdated: (updated: Membership) => void;
}

type TrialFilter = "all" | "active" | "expired" | "cancelled";

export function AdminTrialsTab({
  memberships,
  serverStats,
  onTrialUpdated,
}: AdminTrialsTabProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<TrialFilter>("all");
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const { notify } = useToast();

  const trials = useMemo(
    () => memberships.filter((m) => m.is_trial || m.plan?.is_trial),
    [memberships]
  );

  const paidUserIds = useMemo(() => {
    const set = new Set<string>();
    for (const m of memberships) {
      if (!m.is_trial && !m.plan?.is_trial) {
        set.add(m.user_id);
      }
    }
    return set;
  }, [memberships]);

  const stats = useMemo(() => {
    if (
      serverStats &&
      typeof serverStats.total_trials === "number"
    ) {
      return {
        total: Number(serverStats.total_trials ?? 0),
        active: Number(serverStats.active_trials ?? 0),
        expired: Number(serverStats.expired_trials ?? 0),
        conversions: Number(serverStats.trial_conversions ?? 0),
      };
    }

    const now = Date.now();
    const active = trials.filter(
      (t) => t.status === "active" && new Date(t.expires_at).getTime() > now
    ).length;
    const expired = trials.filter(
      (t) =>
        t.status !== "cancelled" &&
        (t.status === "expired" || new Date(t.expires_at).getTime() <= now)
    ).length;
    const conversions = new Set(
      trials.filter((t) => paidUserIds.has(t.user_id)).map((t) => t.user_id)
    ).size;

    return {
      total: trials.length,
      active,
      expired,
      conversions,
    };
  }, [serverStats, trials, paidUserIds]);

  const getEffectiveStatus = (t: Membership): "active" | "expired" | "cancelled" => {
    if (t.status === "cancelled") return "cancelled";
    if (t.status === "expired" || new Date(t.expires_at).getTime() <= Date.now()) {
      return "expired";
    }
    return "active";
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trials.filter((t) => {
      const eff = getEffectiveStatus(t);
      if (filter !== "all" && eff !== filter) return false;
      if (!q) return true;
      return (
        t.membership_code.toLowerCase().includes(q) ||
        (t.profile?.full_name ?? "").toLowerCase().includes(q) ||
        (t.profile?.email ?? "").toLowerCase().includes(q) ||
        (t.profile?.phone ?? "").toLowerCase().includes(q)
      );
    });
  }, [trials, search, filter]);

  const handleRevoke = async (trial: Membership) => {
    const confirmed = window.confirm(
      `Revoke the 7-day free trial for ${trial.profile?.full_name || trial.membership_code}? They will not be able to claim another free trial.`
    );
    if (!confirmed) return;

    setRevokingId(trial.id);
    try {
      const res = await fetch(`/api/admin/trials/${trial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "revoke" }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Failed to revoke trial.", "error");
        return;
      }
      onTrialUpdated({ ...trial, ...data.trial });
      notify("Free trial revoked.", "info");
    } catch {
      notify("Network error revoking trial.", "error");
    } finally {
      setRevokingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Trial KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Free Trials", value: stats.total, color: "text-white" },
          { label: "Active Free Trials", value: stats.active, color: "text-emerald-400" },
          { label: "Expired Free Trials", value: stats.expired, color: "text-amber-300" },
          { label: "Trial-to-Paid Conversions", value: stats.conversions, color: "text-lime-iron" },
        ].map((kpi) => (
          <div key={kpi.label} className="glass-card rounded-2xl p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-zinc-400">
              {kpi.label}
            </p>
            <p className={cn("mt-2 font-display text-4xl font-extrabold", kpi.color)}>
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Search + Status Filters */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search trial members by name, email, phone, or ID..."
            className="input-dark pl-10"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "active", "expired", "cancelled"] as TrialFilter[]).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setFilter(st)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors",
                filter === st
                  ? "border-emerald-400 bg-emerald-400 text-obsidian"
                  : "border-white/10 text-zinc-400 hover:text-white"
              )}
            >
              {st === "cancelled" ? "Revoked" : st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-x-auto rounded-3xl">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Sparkles className="mx-auto h-9 w-9 text-emerald-400/70" />
            <p className="mt-3 text-sm text-zinc-400">
              No free trial registrations match your filter yet.
            </p>
          </div>
        ) : (
          <table className="w-full min-w-[780px] text-left text-sm">
            <thead className="border-b border-white/[0.08] text-[11px] uppercase tracking-[0.18em] text-zinc-400">
              <tr>
                <th className="px-6 py-4">Member</th>
                <th className="px-6 py-4">Phone</th>
                <th className="px-6 py-4">Trial ID</th>
                <th className="px-6 py-4">Start</th>
                <th className="px-6 py-4">Expiry</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Converted</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {filtered.map((t) => {
                const eff = getEffectiveStatus(t);
                const converted = paidUserIds.has(t.user_id);
                return (
                  <tr key={t.id} className="hover:bg-white/[0.02]">
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">
                        {t.profile?.full_name || "Member"}
                      </p>
                      <p className="text-xs text-zinc-400">{t.profile?.email}</p>
                    </td>
                    <td className="px-6 py-4 text-zinc-300">
                      {t.profile?.phone || "—"}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-emerald-400">
                      {t.membership_code}
                    </td>
                    <td className="px-6 py-4 text-zinc-300">
                      {formatDate(t.starts_at)}
                    </td>
                    <td className="px-6 py-4 text-zinc-300">
                      {formatDate(t.expires_at)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider",
                          eff === "active" && "bg-emerald-400/15 text-emerald-300",
                          eff === "expired" && "bg-amber-500/15 text-amber-300",
                          eff === "cancelled" && "bg-red-500/15 text-red-400"
                        )}
                      >
                        {eff === "cancelled" ? "Revoked" : eff}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {converted ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-lime-iron">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Paid
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-500">No</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {eff === "active" ? (
                        <button
                          type="button"
                          disabled={revokingId === t.id}
                          onClick={() => handleRevoke(t)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-red-500/35 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-red-300 transition-colors hover:bg-red-500/15 disabled:opacity-50"
                        >
                          {revokingId === t.id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Ban className="h-3 w-3" />
                          )}
                          Revoke
                        </button>
                      ) : (
                        <span className="text-xs text-zinc-600">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
