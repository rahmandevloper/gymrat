import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/utils";
import {
  DEFAULT_GALLERY,
  DEFAULT_PLANS,
  DEFAULT_PROGRAMS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TESTIMONIALS,
  DEFAULT_TRAINERS,
} from "@/lib/defaults";
import type {
  GalleryItem,
  GymClass,
  MembershipPlan,
  Profile,
  Program,
  SiteSettingsBundle,
  Testimonial,
  Trainer,
} from "@/lib/types";

export async function getPublicSiteData() {
  if (!isSupabaseConfigured()) {
    return {
      connected: false,
      settings: DEFAULT_SITE_SETTINGS,
      plans: DEFAULT_PLANS,
      programs: DEFAULT_PROGRAMS,
      trainers: DEFAULT_TRAINERS,
      classes: [] as GymClass[],
      gallery: DEFAULT_GALLERY,
      testimonials: DEFAULT_TESTIMONIALS,
    };
  }

  try {
    const supabase = createClient();
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());

    const [
      settingsRes,
      plansRes,
      programsRes,
      trainersRes,
      classesRes,
      galleryRes,
      testimonialsRes,
    ] = await Promise.all([
      supabase.from("site_settings").select("key, value"),
      supabase
        .from("membership_plans")
        .select(
          "id, slug, name, tagline, price_inr, duration_days, features, is_popular, is_active, is_trial, sort_order"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("programs")
        .select(
          "id, slug, title, short_description, full_description, image_url, difficulty, duration_label, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("trainers")
        .select(
          "id, name, specialization, experience, bio, image_url, certifications, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("classes")
        .select(
          "id, title, program_id, trainer_id, description, class_date, start_time, duration_minutes, capacity, booked_count, location_room, is_active, trainer:trainers(id, name, specialization, image_url), program:programs(id, title, slug)"
        )
        .eq("is_active", true)
        .gte("class_date", today)
        .order("class_date", { ascending: true })
        .order("start_time", { ascending: true })
        .limit(12),
      supabase
        .from("gallery_items")
        .select("id, title, category, image_url, sort_order, is_active")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      supabase
        .from("testimonials")
        .select(
          "id, member_name, role_or_goal, rating, review, avatar_url, is_demo, sort_order, is_active"
        )
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
    ]);

    const settings: SiteSettingsBundle = {
      hero: { ...DEFAULT_SITE_SETTINGS.hero },
      about: { ...DEFAULT_SITE_SETTINGS.about },
      contact: { ...DEFAULT_SITE_SETTINGS.contact },
    };

    if (settingsRes.data) {
      for (const row of settingsRes.data) {
        if (row.key === "hero" && row.value) {
          settings.hero = { ...settings.hero, ...row.value };
        }
        if (row.key === "about" && row.value) {
          settings.about = { ...settings.about, ...row.value };
        }
        if (row.key === "contact" && row.value) {
          settings.contact = { ...settings.contact, ...row.value };
        }
      }
    }

    return {
      connected: true,
      settings,
      plans: (plansRes.data?.length
        ? plansRes.data
        : DEFAULT_PLANS) as MembershipPlan[],
      programs: (programsRes.data?.length
        ? programsRes.data
        : DEFAULT_PROGRAMS) as Program[],
      trainers: (trainersRes.data?.length
        ? trainersRes.data
        : DEFAULT_TRAINERS) as Trainer[],
      classes: (classesRes.data ?? []) as unknown as GymClass[],
      gallery: (galleryRes.data?.length
        ? galleryRes.data
        : DEFAULT_GALLERY) as GalleryItem[],
      testimonials: (testimonialsRes.data?.length
        ? testimonialsRes.data
        : DEFAULT_TESTIMONIALS) as Testimonial[],
    };
  } catch {
    return {
      connected: false,
      settings: DEFAULT_SITE_SETTINGS,
      plans: DEFAULT_PLANS,
      programs: DEFAULT_PROGRAMS,
      trainers: DEFAULT_TRAINERS,
      classes: [] as GymClass[],
      gallery: DEFAULT_GALLERY,
      testimonials: DEFAULT_TESTIMONIALS,
    };
  }
}

export async function getCurrentUserProfile(): Promise<{
  userId: string;
  email: string;
  profile: Profile | null;
} | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("id, full_name, email, phone, avatar_url, role, created_at, updated_at")
      .eq("id", user.id)
      .single();

    return {
      userId: user.id,
      email: user.email ?? "",
      profile: (profile as Profile) ?? null,
    };
  } catch {
    return null;
  }
}
