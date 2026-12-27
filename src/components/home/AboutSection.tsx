import Image from "next/image";
import { CheckCircle2, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { TRANSFORMATION_STEPS } from "@/lib/defaults";
import type { SiteAboutSettings } from "@/lib/types";

interface AboutSectionProps {
  about: SiteAboutSettings;
}

export function AboutSection({ about }: AboutSectionProps) {
  return (
    <section
      id="about"
      className="relative border-t border-white/[0.06] bg-[#08090C] py-24 lg:py-32"
    >
      <div className="container-iron">
        {/* Top Split */}
        <div className="grid items-center gap-14 lg:grid-cols-12">
          {/* Photography */}
          <Reveal className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#0D0E12]">
              <div className="relative aspect-[16/11] w-full">
                <Image
                  src={about.image_url || "/images/about-gym.jpg"}
                  alt="Iron Rep Fitness flagship interior and power racks"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover transition-transform duration-700 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              </div>
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#090A0E]/85 px-5 py-4 backdrop-blur-xl">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-lime-iron">
                    Flagship Standard
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-white">
                    Calibrated Racks · Turf Arena · Recovery Deck
                  </p>
                </div>
                <Sparkles className="h-5 w-5 shrink-0 text-lime-iron" />
              </div>
            </div>
          </Reveal>

          {/* Editorial Content */}
          <Reveal delay={0.12} className="lg:col-span-6">
            <span className="label-eyebrow">
              <span className="h-px w-8 bg-lime-iron" />
              About Iron Rep Fitness
            </span>
            <h2 className="section-heading mt-4">{about.heading}</h2>
            <p className="mt-6 text-base leading-relaxed text-zinc-300">
              {about.description}
            </p>

            <div className="mt-7 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-lime-iron">
                Our Mission
              </p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                {about.mission}
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {about.values.map((val) => (
                <div
                  key={val}
                  className="flex items-center gap-2.5 text-sm font-medium text-zinc-200"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-lime-iron" />
                  <span>{val}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* Animated Statistics */}
        <Reveal delay={0.1} className="mt-20">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {about.stats.map((stat) => (
              <div
                key={stat.label}
                className="glass-card rounded-2xl p-6 text-center transition-colors hover:border-lime-iron/35 sm:p-8"
              >
                <div className="font-display text-4xl font-extrabold text-white sm:text-5xl lg:text-6xl">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Wildfit-inspired Step-by-Step Transformation Process */}
        <Reveal delay={0.14} className="mt-24">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="label-eyebrow">Our Methodology</span>
              <h3 className="mt-2 font-display text-3xl font-extrabold uppercase tracking-tight text-white sm:text-4xl">
                Built On Measurable Systems
              </h3>
            </div>
            <p className="max-w-md text-sm text-zinc-400">
              No guesswork. Every transformation follows four disciplined stages
              engineered for sustainable results.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {TRANSFORMATION_STEPS.map((item) => (
              <div
                key={item.step}
                className="group relative rounded-2xl border border-white/[0.08] bg-[#0D0F14] p-6 transition-all duration-300 hover:border-lime-iron/40 hover:-translate-y-1"
              >
                <span className="font-mono text-xs font-bold tracking-[0.2em] text-lime-iron">
                  {item.step}
                </span>
                <h4 className="mt-3 font-display text-xl font-bold uppercase tracking-tight text-white">
                  {item.title}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
