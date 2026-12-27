"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Clock, MapPin, Users, CheckCircle2, Loader2 } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { useToast } from "@/components/ui/ToastProvider";
import { cn, formatDate, formatTime } from "@/lib/utils";
import type { GymClass } from "@/lib/types";

interface ClassScheduleSectionProps {
  initialClasses: GymClass[];
  bookedClassIds: string[];
  isLoggedIn: boolean;
  dbConnected: boolean;
}

export function ClassScheduleSection({
  initialClasses,
  bookedClassIds,
  isLoggedIn,
  dbConnected,
}: ClassScheduleSectionProps) {
  const [classes, setClasses] = useState<GymClass[]>(initialClasses);
  const [bookedIds, setBookedIds] = useState<Set<string>>(
    () => new Set(bookedClassIds)
  );
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const { notify } = useToast();
  const router = useRouter();

  const handleBook = async (gymClass: GymClass) => {
    if (!isLoggedIn) {
      notify("Please log in to reserve a class seat.", "info");
      router.push("/login?next=/#schedule");
      return;
    }

    if (bookedIds.has(gymClass.id)) return;
    setLoadingId(gymClass.id);

    try {
      const res = await fetch("/api/classes/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId: gymClass.id }),
      });

      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Unable to reserve seat.", "error");
        return;
      }

      setBookedIds((prev) => new Set(prev).add(gymClass.id));
      setClasses((prev) =>
        prev.map((c) =>
          c.id === gymClass.id ? { ...c, booked_count: c.booked_count + 1 } : c
        )
      );
      notify(`Seat confirmed for ${gymClass.title}! View it in your dashboard.`, "success");
    } catch {
      notify("Network error while booking class. Please try again.", "error");
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <section
      id="schedule"
      className="relative border-t border-white/[0.06] bg-[#08090C] py-16 sm:py-24 lg:py-32"
    >
      <div className="container-iron">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="label-eyebrow">
              <span className="h-px w-8 bg-lime-iron" />
              Class Schedule
            </span>
            <h2 className="section-heading mt-4">
              Reserve Your <span className="text-lime-iron">Next Session</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Live seat availability with instant confirmation inside your member
            dashboard. Duplicate bookings and overbooking are automatically
            prevented.
          </p>
        </Reveal>

        {classes.length === 0 ? (
          <Reveal delay={0.1} className="mt-12">
            <div className="glass-card rounded-3xl p-10 text-center">
              <Calendar className="mx-auto h-10 w-10 text-lime-iron/80" />
              <h3 className="mt-4 font-display text-2xl font-bold uppercase text-white">
                {dbConnected
                  ? "No Upcoming Sessions Scheduled"
                  : "Connect Database For Live Class Booking"}
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
                {dbConnected
                  ? "New classes will appear here as soon as our coaches publish the weekly timetable from the Admin Dashboard."
                  : "Add your Supabase keys and run supabase/migrations/0001_initial_schema.sql + supabase/seed.sql to enable real-time reservations."}
              </p>
            </div>
          </Reveal>
        ) : (
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {classes.map((cls, idx) => {
              const seatsLeft = Math.max(cls.capacity - cls.booked_count, 0);
              const isFull = seatsLeft === 0;
              const isBooked = bookedIds.has(cls.id);
              const pct = Math.min((cls.booked_count / cls.capacity) * 100, 100);

              return (
                <Reveal key={cls.id} delay={(idx % 3) * 0.06}>
                  <div className="glass-card flex h-full flex-col rounded-2xl p-6 transition-colors hover:border-lime-iron/35">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-lime-iron">
                          {cls.program?.title ?? "Club Session"}
                        </p>
                        <h3 className="mt-1 font-display text-2xl font-bold uppercase text-white">
                          {cls.title}
                        </h3>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
                          isFull
                            ? "border border-red-500/30 bg-red-500/10 text-red-400"
                            : seatsLeft <= 4
                              ? "border border-amber-500/30 bg-amber-500/10 text-amber-300"
                              : "border border-lime-iron/30 bg-lime-iron/10 text-lime-iron"
                        )}
                      >
                        {isFull ? "Full" : `${seatsLeft} left`}
                      </span>
                    </div>

                    {cls.description && (
                      <p className="mt-3 text-sm text-zinc-400">
                        {cls.description}
                      </p>
                    )}

                    <div className="mt-5 grid grid-cols-1 gap-2.5 text-xs text-zinc-300 min-[390px]:grid-cols-2 min-[390px]:gap-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-lime-iron" />
                        <span>{formatDate(cls.class_date)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-lime-iron" />
                        <span>
                          {formatTime(cls.start_time)} · {cls.duration_minutes}m
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-lime-iron" />
                        <span>{cls.trainer?.name ?? "Iron Rep Coach"}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-lime-iron" />
                        <span>{cls.location_room}</span>
                      </div>
                    </div>

                    {/* Capacity Bar */}
                    <div className="mt-5">
                      <div className="mb-1.5 flex justify-between text-[11px] text-zinc-400">
                        <span>Occupancy</span>
                        <span className="tabular-nums">
                          {cls.booked_count} / {cls.capacity} seats
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            isFull ? "bg-red-500" : "bg-lime-iron"
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isFull || isBooked || loadingId === cls.id}
                      onClick={() => handleBook(cls)}
                      className={cn(
                        "mt-6 min-h-[44px] w-full rounded-full py-3 text-xs font-bold uppercase tracking-[0.16em] transition-all",
                        isBooked
                          ? "border border-lime-iron/40 bg-lime-iron/15 text-lime-iron"
                          : isFull
                            ? "cursor-not-allowed border border-white/10 bg-white/5 text-zinc-500"
                            : "bg-lime-iron text-obsidian hover:bg-lime-hover"
                      )}
                    >
                      {loadingId === cls.id ? (
                        <span className="inline-flex items-center justify-center gap-2">
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Reserving...
                        </span>
                      ) : isBooked ? (
                        <span className="inline-flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Booked
                        </span>
                      ) : isFull ? (
                        "Class Full"
                      ) : (
                        "Reserve Seat"
                      )}
                    </button>
                  </div>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
