"use client";

import { useState } from "react";
import {
  Clock,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { useToast } from "@/components/ui/ToastProvider";
import type { SiteContactSettings } from "@/lib/types";

interface ContactSectionProps {
  contact: SiteContactSettings;
}

export function ContactSection({ contact }: ContactSectionProps) {
  const { notify } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    website: "", // honeypot
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (!res.ok) {
        notify(data.error || "Could not submit your enquiry.", "error");
        return;
      }

      notify(
        data.message || "Enquiry submitted! Our team will contact you shortly.",
        "success"
      );
      setForm({ name: "", email: "", phone: "", message: "", website: "" });
    } catch {
      notify("Network error. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="relative border-t border-white/[0.06] bg-[#070709] py-16 sm:py-24 lg:py-32"
    >
      <div className="container-iron">
        <Reveal className="mb-14 max-w-2xl">
          <span className="label-eyebrow">
            <span className="h-px w-8 bg-lime-iron" />
            Get In Touch
          </span>
          <h2 className="section-heading mt-4">
            Start Your <span className="text-lime-iron">First Rep</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Book a club tour, ask about personal training packages, or message
            us directly on WhatsApp.
          </p>
        </Reveal>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Contact Form */}
          <Reveal className="lg:col-span-6">
            <form
              onSubmit={handleSubmit}
              className="glass-card space-y-5 rounded-3xl p-5 sm:p-9"
            >
              {/* Honeypot anti-spam */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className="hidden"
                aria-hidden="true"
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="input-dark"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-phone"
                    className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
                  >
                    Phone
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="input-dark"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-email"
                  className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
                >
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="input-dark"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-2 block text-xs font-bold uppercase tracking-[0.14em] text-zinc-300"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Tell us about your fitness goals or preferred membership..."
                  className="input-dark resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending Enquiry...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Enquiry
                  </>
                )}
              </button>
            </form>
          </Reveal>

          {/* Details + Map */}
          <Reveal delay={0.12} className="flex flex-col gap-6 lg:col-span-6">
            <div className="glass-card grid gap-5 rounded-3xl p-5 sm:grid-cols-2 sm:p-7">
              <div className="flex items-start gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-lime-iron" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                    Address
                  </p>
                  <p className="mt-1 text-sm text-zinc-200">{contact.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-lime-iron" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                    Phone
                  </p>
                  <a
                    href={`tel:${contact.phone.replace(/\s+/g, "")}`}
                    className="mt-1 block text-sm text-zinc-200 hover:text-lime-iron"
                  >
                    {contact.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="mt-1 h-4 w-4 shrink-0 text-lime-iron" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                    Email
                  </p>
                  <a
                    href={`mailto:${contact.email}`}
                    className="mt-1 block break-all text-sm text-zinc-200 hover:text-lime-iron sm:break-normal"
                  >
                    {contact.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="mt-1 h-4 w-4 shrink-0 text-lime-iron" />
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                    Hours
                  </p>
                  <p className="mt-1 text-sm text-zinc-200">{contact.hours}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href={contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-full whitespace-nowrap sm:flex-1"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
              <a
                href={contact.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary w-full whitespace-nowrap sm:flex-1"
              >
                <Instagram className="h-4 w-4" />
                Follow Instagram
              </a>
            </div>

            <div className="relative min-h-[250px] flex-1 overflow-hidden rounded-3xl border border-white/10 bg-[#0D0F14]">
              <iframe
                title="Iron Rep Fitness Location Map"
                src={contact.maps_embed_url}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[250px] w-full grayscale invert-[0.9] contrast-[1.15]"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
