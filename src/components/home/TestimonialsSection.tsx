import { Quote, Star } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import type { Testimonial } from "@/lib/types";

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export function TestimonialsSection({ testimonials }: TestimonialsSectionProps) {
  return (
    <section
      id="testimonials"
      className="relative border-t border-white/[0.06] bg-[#08090C] py-16 sm:py-24 lg:py-32"
    >
      <div className="container-iron">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="label-eyebrow justify-center">
            <span className="h-px w-8 bg-lime-iron" />
            Member Stories
            <span className="h-px w-8 bg-lime-iron" />
          </span>
          <h2 className="section-heading mt-4">
            Results That <span className="text-lime-iron">Speak Loud</span>
          </h2>
          <p className="mt-3 text-xs uppercase tracking-[0.18em] text-zinc-500">
            Demo testimonials shown until replaced with verified member reviews
            in Admin Dashboard
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, idx) => (
            <Reveal key={t.id} delay={idx * 0.08}>
              <article className="glass-card relative flex h-full flex-col rounded-3xl p-5 transition-colors hover:border-lime-iron/35 sm:p-7">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className={
                          starIdx < t.rating
                            ? "h-4 w-4 fill-lime-iron text-lime-iron"
                            : "h-4 w-4 text-zinc-700"
                        }
                      />
                    ))}
                  </div>
                  <Quote className="h-6 w-6 text-lime-iron/30" />
                </div>

                <p className="mt-5 flex-1 text-sm leading-relaxed text-zinc-300">
                  &ldquo;{t.review}&rdquo;
                </p>

                <div className="mt-6 flex items-center gap-3 border-t border-white/[0.08] pt-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-lime-iron/35 bg-lime-iron/10 font-display text-lg font-bold text-lime-iron">
                    {t.member_name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-white">
                      {t.member_name}
                    </p>
                    <p className="truncate text-xs text-zinc-400">
                      {t.role_or_goal ?? "Iron Rep Member"}
                    </p>
                  </div>
                  {t.is_demo && (
                    <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-400">
                      Demo
                    </span>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
