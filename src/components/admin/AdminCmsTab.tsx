"use client";

import { useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import type {
  GalleryItem,
  SiteSettingsBundle,
  Testimonial,
} from "@/lib/types";

interface AdminCmsTabProps {
  initialSettings: SiteSettingsBundle;
  initialGallery: GalleryItem[];
  initialTestimonials: Testimonial[];
}

export function AdminCmsTab({
  initialSettings,
  initialGallery,
  initialTestimonials,
}: AdminCmsTabProps) {
  const { notify } = useToast();
  const [hero, setHero] = useState(initialSettings.hero);
  const [about, setAbout] = useState(initialSettings.about);
  const [contact, setContact] = useState(initialSettings.contact);
  const [gallery, setGallery] = useState(initialGallery);
  const [testimonials, setTestimonials] = useState(initialTestimonials);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  const [newGallery, setNewGallery] = useState({
    title: "",
    category: "Gym Interior",
    image_url: "",
  });

  const [newTestimonial, setNewTestimonial] = useState({
    member_name: "",
    role_or_goal: "",
    rating: 5,
    review: "",
    is_demo: false,
  });

  const saveSetting = async (key: "hero" | "about" | "contact", value: unknown) => {
    setSavingKey(key);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Failed to save settings.", "error");
        return;
      }
      notify(`${key.toUpperCase()} content updated live!`, "success");
    } catch {
      notify("Network error saving settings.", "error");
    } finally {
      setSavingKey(null);
    }
  };

  const addGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...newGallery, sort_order: gallery.length + 1 }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to add gallery item.", "error");
      return;
    }
    setGallery((prev) => [...prev, data.item]);
    setNewGallery({ title: "", category: "Gym Interior", image_url: "" });
    notify("Gallery image added!", "success");
  };

  const deleteGalleryItem = async (id: string) => {
    const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) {
      setGallery((prev) => prev.filter((g) => g.id !== id));
      notify("Gallery item removed.", "info");
    }
  };

  const addTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/testimonials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...newTestimonial,
        sort_order: testimonials.length + 1,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      notify(data.error || "Failed to add testimonial.", "error");
      return;
    }
    setTestimonials((prev) => [...prev, data.testimonial]);
    setNewTestimonial({
      member_name: "",
      role_or_goal: "",
      rating: 5,
      review: "",
      is_demo: false,
    });
    notify("Testimonial published!", "success");
  };

  const deleteTestimonial = async (id: string) => {
    const res = await fetch(`/api/admin/testimonials/${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setTestimonials((prev) => prev.filter((t) => t.id !== id));
      notify("Testimonial deleted.", "info");
    }
  };

  return (
    <div className="space-y-8">
      {/* HERO CMS */}
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-2xl font-bold uppercase text-white">
            Homepage Hero &amp; Quote
          </h3>
          <button
            type="button"
            disabled={savingKey === "hero"}
            onClick={() => saveSetting("hero", hero)}
            className="btn-primary py-2.5 text-xs"
          >
            {savingKey === "hero" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save Hero
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Main Heading
            </label>
            <input
              value={hero.heading}
              onChange={(e) => setHero({ ...hero, heading: e.target.value })}
              className="input-dark"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Hero Image URL
            </label>
            <input
              value={hero.image_url}
              onChange={(e) => setHero({ ...hero, image_url: e.target.value })}
              className="input-dark"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Subheading
            </label>
            <input
              value={hero.subheading}
              onChange={(e) => setHero({ ...hero, subheading: e.target.value })}
              className="input-dark"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Motivational Quote
            </label>
            <input
              value={hero.quote}
              onChange={(e) => setHero({ ...hero, quote: e.target.value })}
              className="input-dark"
            />
          </div>
        </div>
      </div>

      {/* ABOUT & STATS CMS */}
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-2xl font-bold uppercase text-white">
            About Section &amp; Animated Stats
          </h3>
          <button
            type="button"
            disabled={savingKey === "about"}
            onClick={() => saveSetting("about", about)}
            className="btn-primary py-2.5 text-xs"
          >
            {savingKey === "about" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save About
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Heading
            </label>
            <input
              value={about.heading}
              onChange={(e) => setAbout({ ...about, heading: e.target.value })}
              className="input-dark"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Studio Image URL
            </label>
            <input
              value={about.image_url}
              onChange={(e) => setAbout({ ...about, image_url: e.target.value })}
              className="input-dark"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Description
            </label>
            <textarea
              rows={3}
              value={about.description}
              onChange={(e) =>
                setAbout({ ...about, description: e.target.value })
              }
              className="input-dark resize-none"
            />
          </div>
          <div className="md:col-span-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {about.stats.map((st, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-2"
              >
                <input
                  value={st.label}
                  onChange={(e) => {
                    const stats = [...about.stats];
                    stats[idx] = { ...st, label: e.target.value };
                    setAbout({ ...about, stats });
                  }}
                  placeholder="Label"
                  className="input-dark py-2 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={st.value}
                    onChange={(e) => {
                      const stats = [...about.stats];
                      stats[idx] = {
                        ...st,
                        value: Number(e.target.value) || 0,
                      };
                      setAbout({ ...about, stats });
                    }}
                    className="input-dark py-2 text-xs"
                  />
                  <input
                    value={st.suffix}
                    onChange={(e) => {
                      const stats = [...about.stats];
                      stats[idx] = { ...st, suffix: e.target.value };
                      setAbout({ ...about, stats });
                    }}
                    className="input-dark w-14 py-2 text-xs text-center"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CONTACT DETAILS CMS */}
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <h3 className="font-display text-2xl font-bold uppercase text-white">
            Contact Details &amp; Links
          </h3>
          <button
            type="button"
            disabled={savingKey === "contact"}
            onClick={() => saveSetting("contact", contact)}
            className="btn-primary py-2.5 text-xs"
          >
            {savingKey === "contact" ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" />
            )}
            Save Contact
          </button>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Gym Address
            </label>
            <input
              value={contact.address}
              onChange={(e) =>
                setContact({ ...contact, address: e.target.value })
              }
              className="input-dark"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Phone
            </label>
            <input
              value={contact.phone}
              onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              className="input-dark"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Email
            </label>
            <input
              value={contact.email}
              onChange={(e) => setContact({ ...contact, email: e.target.value })}
              className="input-dark"
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Opening Hours
            </label>
            <input
              value={contact.hours}
              onChange={(e) => setContact({ ...contact, hours: e.target.value })}
              className="input-dark"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              WhatsApp Link
            </label>
            <input
              value={contact.whatsapp}
              onChange={(e) =>
                setContact({ ...contact, whatsapp: e.target.value })
              }
              className="input-dark"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-400">
              Instagram URL
            </label>
            <input
              value={contact.instagram}
              onChange={(e) =>
                setContact({ ...contact, instagram: e.target.value })
              }
              className="input-dark"
            />
          </div>
        </div>
      </div>

      {/* GALLERY CMS */}
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <h3 className="font-display text-2xl font-bold uppercase text-white">
          Gallery Images
        </h3>
        <form
          onSubmit={addGalleryItem}
          className="mt-4 grid gap-3 md:grid-cols-4"
        >
          <input
            required
            placeholder="Title"
            value={newGallery.title}
            onChange={(e) =>
              setNewGallery({ ...newGallery, title: e.target.value })
            }
            className="input-dark"
          />
          <input
            required
            placeholder="Category (e.g. Weightlifting)"
            value={newGallery.category}
            onChange={(e) =>
              setNewGallery({ ...newGallery, category: e.target.value })
            }
            className="input-dark"
          />
          <input
            required
            placeholder="Image URL (/images/... or https://...)"
            value={newGallery.image_url}
            onChange={(e) =>
              setNewGallery({ ...newGallery, image_url: e.target.value })
            }
            className="input-dark"
          />
          <button type="submit" className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Image
          </button>
        </form>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {gallery.map((g) => (
            <div
              key={g.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/30 p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  {g.title}
                </p>
                <p className="truncate text-[10px] text-zinc-400">
                  {g.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => deleteGalleryItem(g.id)}
                className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* TESTIMONIALS CMS */}
      <div className="glass-card rounded-3xl p-6 sm:p-8">
        <h3 className="font-display text-2xl font-bold uppercase text-white">
          Testimonials
        </h3>
        <form onSubmit={addTestimonial} className="mt-4 space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <input
              required
              placeholder="Member name"
              value={newTestimonial.member_name}
              onChange={(e) =>
                setNewTestimonial({
                  ...newTestimonial,
                  member_name: e.target.value,
                })
              }
              className="input-dark"
            />
            <input
              placeholder="Role / Transformation goal"
              value={newTestimonial.role_or_goal}
              onChange={(e) =>
                setNewTestimonial({
                  ...newTestimonial,
                  role_or_goal: e.target.value,
                })
              }
              className="input-dark"
            />
            <select
              value={newTestimonial.rating}
              onChange={(e) =>
                setNewTestimonial({
                  ...newTestimonial,
                  rating: Number(e.target.value),
                })
              }
              className="input-dark"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Member review text..."
            value={newTestimonial.review}
            onChange={(e) =>
              setNewTestimonial({ ...newTestimonial, review: e.target.value })
            }
            className="input-dark resize-none"
          />
          <button type="submit" className="btn-primary">
            <Plus className="h-4 w-4" />
            Add Review
          </button>
        </form>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {testimonials.map((t) => (
            <div
              key={t.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-black/30 p-4"
            >
              <div>
                <p className="text-sm font-semibold text-white">
                  {t.member_name}{" "}
                  {t.is_demo && (
                    <span className="ml-1 rounded bg-white/10 px-1.5 py-0.5 text-[9px] uppercase text-zinc-400">
                      Demo
                    </span>
                  )}
                </p>
                <p className="mt-1 text-xs text-zinc-400">{t.review}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteTestimonial(t.id)}
                className="rounded-lg p-1.5 text-red-400 hover:bg-red-500/15"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
