"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ChevronDown, Flame } from "lucide-react";
import { useRef } from "react";
import type { SiteHeroSettings } from "@/lib/types";

interface HeroSectionProps {
  hero: SiteHeroSettings;
}

export function HeroSection({ hero }: HeroSectionProps) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <section
      id="home"
      ref={ref}
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-obsidian pt-24 pb-20 sm:pb-24"
    >
      {/* Parallax Background Photography */}
      <motion.div
        style={{ y: imageY }}
        className="pointer-events-none absolute inset-0"
      >
        <Image
          src={hero.image_url || "/images/hero-athlete.jpg"}
          alt="Athlete training intensely at Iron Rep Fitness"
          fill
          priority
          sizes="100vw"
          className="animate-slow-zoom object-cover object-center opacity-80"
        />
        {/* Cinematic Dark Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#070709] via-[#070709]/80 to-[#070709]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-[#070709]/55" />
        <div className="noise-overlay absolute inset-0 opacity-40" />
      </motion.div>

      {/* Subtle Lime Ambient Edge */}
      <div className="pointer-events-none absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-lime-iron/10 blur-[140px]" />

      {/* Content */}
      <motion.div
        style={{ opacity: contentOpacity }}
        className="container-iron relative z-10"
      >
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-lime-iron/30 bg-lime-iron/10 px-4 py-1.5 backdrop-blur-md"
          >
            <Flame className="h-3.5 w-3.5 text-lime-iron" />
            <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-lime-iron">
              International Performance Club
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-display text-[2.6rem] font-extrabold uppercase leading-[0.9] tracking-tight text-white min-[390px]:text-5xl sm:text-7xl lg:text-[6.2rem]"
          >
            {hero.heading.split(" ").slice(0, 2).join(" ")}
            <br />
            <span className="text-lime-iron">
              {hero.heading.split(" ").slice(2).join(" ")}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-300 sm:mt-6 sm:text-lg"
          >
            {hero.subheading}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
            className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4"
          >
            <Link href="/checkout?plan=pro" className="btn-primary w-full sm:w-auto">
              {hero.primary_cta}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/#membership" className="btn-secondary w-full sm:w-auto">
              {hero.secondary_cta}
            </Link>
          </motion.div>

          {/* Motivational Quote Bar */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.38 }}
            className="mt-9 inline-flex max-w-xl items-center gap-4 border-l-2 border-lime-iron pl-4 sm:mt-12 sm:pl-5"
          >
            <p className="font-mono text-[11px] font-medium uppercase leading-relaxed tracking-[0.1em] text-zinc-300 sm:text-[13px] sm:tracking-[0.18em]">
              &ldquo;{hero.quote}&rdquo;
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll Indicator */}
      <a
        href="#about"
        aria-label="Scroll to About Us"
        className="absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.28em] text-zinc-400 transition-colors hover:text-lime-iron sm:flex"
      >
        <span>Scroll</span>
        <ChevronDown className="h-4 w-4 animate-bounce" />
      </a>
    </section>
  );
}
