import Image from "next/image";
import { Award } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import type { Trainer } from "@/lib/types";

interface TrainersSectionProps {
  trainers: Trainer[];
}

export function TrainersSection({ trainers }: TrainersSectionProps) {
  return (
    <section
      id="trainers"
      className="relative border-t border-white/[0.06] bg-[#08090C] py-16 sm:py-24 lg:py-32"
    >
      <div className="container-iron">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="label-eyebrow">
              <span className="h-px w-8 bg-lime-iron" />
              Expert Coaching Team
            </span>
            <h2 className="section-heading mt-4">
              Coached By <span className="text-lime-iron">The Best</span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-400">
            Certified strength, hypertrophy, and conditioning coaches dedicated
            to safe execution and relentless progress.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {trainers.map((trainer, idx) => (
            <Reveal key={trainer.id} delay={idx * 0.08}>
              <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0E1015] transition-all duration-300 hover:border-lime-iron/45">
                <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#14171F]">
                  {trainer.image_url ? (
                    <Image
                      src={trainer.image_url}
                      alt={`${trainer.name} — ${trainer.specialization}`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center font-display text-5xl font-bold text-zinc-600">
                      {trainer.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E1015] via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-lime-iron">
                      {trainer.specialization}
                    </p>
                    <h3 className="mt-0.5 font-display text-2xl font-extrabold uppercase text-white">
                      {trainer.name}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
                    <Award className="h-3.5 w-3.5 text-lime-iron" />
                    <span>{trainer.experience}</span>
                  </div>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-zinc-400">
                    {trainer.bio}
                  </p>
                  {trainer.certifications && trainer.certifications.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5 border-t border-white/[0.08] pt-4">
                      {trainer.certifications.map((cert) => (
                        <span
                          key={cert}
                          className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-300"
                        >
                          {cert}
                        </span>
                      ))}
                    </div>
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
