export type UserRole = "member" | "admin";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface SiteHeroSettings {
  heading: string;
  subheading: string;
  quote: string;
  image_url: string;
  primary_cta: string;
  secondary_cta: string;
}

export interface SiteStat {
  label: string;
  value: number;
  suffix: string;
}

export interface SiteAboutSettings {
  heading: string;
  description: string;
  mission: string;
  values: string[];
  image_url: string;
  stats: SiteStat[];
}

export interface SiteContactSettings {
  address: string;
  phone: string;
  email: string;
  hours: string;
  whatsapp: string;
  instagram: string;
  maps_embed_url: string;
  footer_description: string;
}

export interface SiteSettingsBundle {
  hero: SiteHeroSettings;
  about: SiteAboutSettings;
  contact: SiteContactSettings;
}

export interface MembershipPlan {
  id: string;
  slug: string;
  name: string;
  tagline: string | null;
  price_inr: number;
  duration_days: number;
  features: string[];
  is_popular: boolean;
  is_active: boolean;
  is_trial?: boolean;
  sort_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface Membership {
  id: string;
  membership_code: string;
  user_id: string;
  plan_id: string;
  status: "active" | "expired" | "cancelled" | "pending";
  is_trial?: boolean;
  starts_at: string;
  expires_at: string;
  payment_id: string | null;
  created_at: string;
  updated_at: string;
  plan?: MembershipPlan | null;
  profile?: Pick<Profile, "id" | "full_name" | "email" | "phone"> | null;
}

export interface Payment {
  id: string;
  user_id: string;
  plan_id: string;
  membership_id: string | null;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  amount_paise: number;
  currency: string;
  status: "created" | "pending" | "captured" | "failed" | "refunded";
  method: string | null;
  receipt_number: string | null;
  error_description: string | null;
  created_at: string;
  updated_at: string;
  plan?: Pick<MembershipPlan, "id" | "name" | "slug" | "price_inr" | "duration_days"> | null;
  profile?: Pick<Profile, "id" | "full_name" | "email" | "phone"> | null;
  membership?: Pick<Membership, "id" | "membership_code" | "status" | "starts_at" | "expires_at"> | null;
}

export interface Program {
  id: string;
  slug: string;
  title: string;
  short_description: string;
  full_description: string;
  image_url: string;
  difficulty: string;
  duration_label: string;
  sort_order: number;
  is_active: boolean;
}

export interface Trainer {
  id: string;
  name: string;
  specialization: string;
  experience: string;
  bio: string;
  image_url: string | null;
  certifications: string[];
  sort_order: number;
  is_active: boolean;
}

export interface GymClass {
  id: string;
  title: string;
  program_id: string | null;
  trainer_id: string | null;
  description: string | null;
  class_date: string;
  start_time: string;
  duration_minutes: number;
  capacity: number;
  booked_count: number;
  location_room: string;
  is_active: boolean;
  trainer?: Pick<Trainer, "id" | "name" | "specialization" | "image_url"> | null;
  program?: Pick<Program, "id" | "title" | "slug"> | null;
}

export interface ClassBooking {
  id: string;
  class_id: string;
  user_id: string;
  status: "confirmed" | "cancelled";
  created_at: string;
  gym_class?: GymClass | null;
  profile?: Pick<Profile, "id" | "full_name" | "email"> | null;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export interface Testimonial {
  id: string;
  member_name: string;
  role_or_goal: string | null;
  rating: number;
  review: string;
  avatar_url: string | null;
  is_demo: boolean;
  sort_order: number;
  is_active: boolean;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  status: "new" | "in_progress" | "resolved";
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}
