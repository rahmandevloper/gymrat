import Link from "next/link";
import { Instagram, Mail, MapPin, Phone, MessageCircle } from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import type { SiteContactSettings } from "@/lib/types";

interface FooterProps {
  contact: SiteContactSettings;
}

export function Footer({ contact }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="no-print border-t border-white/[0.08] bg-[#050507] pt-16 pb-10">
      <div className="container-iron">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-5">
            <BrandLogo />
            <p className="max-w-xs text-sm leading-relaxed text-zinc-400">
              {contact.footer_description}
            </p>
            <div className="flex items-center gap-3">
              <a
                href={contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-300 transition-all hover:border-lime-iron hover:text-lime-iron"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-300 transition-all hover:border-lime-iron hover:text-lime-iron"
              >
                <MessageCircle className="h-4 w-4" />
              </a>
              <a
                href={`mailto:${contact.email}`}
                aria-label="Email"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-zinc-300 transition-all hover:border-lime-iron hover:text-lime-iron"
              >
                <Mail className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-white">
              Navigation
            </h3>
            <ul className="space-y-3 text-sm text-zinc-400">
              {[
                { label: "Home", href: "/#home" },
                { label: "About Us", href: "/#about" },
                { label: "Programs", href: "/#programs" },
                { label: "Trainers", href: "/#trainers" },
                { label: "Class Schedule", href: "/#schedule" },
                { label: "Gallery", href: "/#gallery" },
                { label: "Contact", href: "/#contact" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="transition-colors hover:text-lime-iron"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Memberships */}
          <div>
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-white">
              Memberships
            </h3>
            <ul className="space-y-3 text-sm text-zinc-400">
              <li>
                <Link
                  href="/checkout?plan=starter"
                  className="transition-colors hover:text-lime-iron"
                >
                  Starter Plan
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout?plan=pro"
                  className="transition-colors hover:text-lime-iron"
                >
                  Pro Plan
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout?plan=elite"
                  className="transition-colors hover:text-lime-iron"
                >
                  Elite Plan
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard"
                  className="transition-colors hover:text-lime-iron"
                >
                  Member Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="transition-colors hover:text-lime-iron"
                >
                  Member Login
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="transition-colors hover:text-lime-iron"
                >
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-xs font-bold uppercase tracking-[0.2em] text-white">
              Club Details
            </h3>
            <ul className="space-y-4 text-sm text-zinc-400">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lime-iron" />
                <span>{contact.address}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-lime-iron" />
                <a
                  href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                  className="hover:text-white"
                >
                  {contact.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-lime-iron" />
                <a href={`mailto:${contact.email}`} className="break-all hover:text-white sm:break-normal">
                  {contact.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/[0.08] pt-8 text-xs text-zinc-500 sm:flex-row">
          <p>© {year} IRON REP FITNESS. All rights reserved. Demo Brand Showcase.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="transition-colors hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-white">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
