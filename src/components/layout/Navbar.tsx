"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, User, Shield } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";
import type { UserRole } from "@/lib/types";

interface NavbarProps {
  user?: {
    fullName: string;
    role: UserRole;
  } | null;
}

const NAV_LINKS = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/#about" },
  { label: "Programs", href: "/#programs" },
  { label: "Trainers", href: "/#trainers" },
  { label: "Membership", href: "/#membership" },
  { label: "Gallery", href: "/#gallery" },
  { label: "Contact", href: "/#contact" },
];

export function Navbar({ user }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header
      className={cn(
        "no-print fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || mobileOpen
          ? "border-b border-white/[0.08] bg-[#070709]/92 py-3 backdrop-blur-xl"
          : "bg-gradient-to-b from-black/80 via-black/40 to-transparent py-4 sm:py-5"
      )}
    >
      <div className="container-iron flex items-center justify-between gap-3">
        <BrandLogo className="shrink-0" />

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-3.5 lg:flex xl:gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-300 transition-colors hover:text-lime-iron xl:text-xs xl:tracking-[0.14em]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex xl:gap-3">
          {user ? (
            <>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-lime-iron/30 bg-lime-iron/10 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-lime-iron transition-colors hover:bg-lime-iron hover:text-obsidian xl:px-4 xl:text-xs"
                >
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition-colors hover:border-lime-iron/60 hover:text-lime-iron xl:px-4 xl:text-xs"
              >
                <User className="h-3.5 w-3.5" />
                {user.fullName.split(" ")[0] || "Dashboard"}
              </Link>
            </>
          ) : (
            <Link
              href="/login"
              className="whitespace-nowrap px-3 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:text-lime-iron xl:text-xs"
            >
              Login
            </Link>
          )}
          <Link
            href="/#membership"
            className="whitespace-nowrap rounded-full bg-lime-iron px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.12em] text-obsidian transition-all hover:bg-lime-hover hover:shadow-[0_0_24px_rgba(198,255,0,0.35)] xl:px-5 xl:text-xs"
          >
            Join Now
          </Link>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.05] text-white transition-colors hover:border-lime-iron/50 lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="max-h-[calc(100svh-4.5rem)] overflow-y-auto border-b border-white/10 bg-[#0A0B0F]/98 backdrop-blur-2xl lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="container-iron flex flex-col gap-1 py-5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-4 py-3 text-sm font-semibold uppercase tracking-[0.14em] text-zinc-200 transition-colors hover:bg-white/[0.06] hover:text-lime-iron"
                >
                  {link.label}
                </Link>
              ))}
              <div className="my-3 h-px bg-white/10" />
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="btn-secondary w-full"
                  >
                    <User className="h-4 w-4" />
                    Member Dashboard
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="btn-ghost mt-1 w-full border border-lime-iron/30 text-lime-iron"
                    >
                      <Shield className="h-4 w-4" />
                      Admin Panel
                    </Link>
                  )}
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-secondary w-full"
                >
                  Login
                </Link>
              )}
              <Link
                href="/#membership"
                onClick={() => setMobileOpen(false)}
                className="btn-primary mt-2 w-full"
              >
                Join Now
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
