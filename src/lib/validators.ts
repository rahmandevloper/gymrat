import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const registerSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(100, "Full name is too long."),
    email: z.string().trim().email("Enter a valid email address."),
    phone: z
      .string()
      .trim()
      .regex(/^[+]?[\d\s-]{8,16}$/, "Enter a valid phone number."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .regex(/[A-Z]/, "Include at least one uppercase letter.")
      .regex(/[0-9]/, "Include at least one number."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required.").max(100),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{8,16}$/, "Enter a valid phone number.")
    .or(z.literal("")),
});

export const enquirySchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .max(20)
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your goals or enquiry.")
    .max(2000),
  website: z.string().max(0).optional(), // honeypot
});

export const createOrderSchema = z.object({
  planId: z.string().uuid("Invalid membership plan ID."),
});

export const claimTrialSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(100, "Full name is too long."),
  phone: z
    .string()
    .trim()
    .regex(/^[+]?[\d\s-]{8,16}$/, "Please enter a valid phone number."),
});

export const verifyPaymentSchema = z.object({
  razorpay_order_id: z.string().min(4),
  razorpay_payment_id: z.string().min(4),
  razorpay_signature: z.string().min(10),
});

export const failPaymentSchema = z.object({
  razorpay_order_id: z.string().min(4),
  error_description: z.string().max(500).optional(),
});

export const planSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(60)
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens."),
  tagline: z.string().trim().max(160).optional().nullable(),
  price_inr: z.coerce.number().int().min(1).max(1000000),
  duration_days: z.coerce.number().int().min(1).max(1825),
  features: z.array(z.string().trim().min(1)).min(1),
  is_popular: z.boolean().default(false),
  is_active: z.boolean().default(true),
  sort_order: z.coerce.number().int().default(0),
});

export const trainerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  specialization: z.string().trim().min(2).max(100),
  experience: z.string().trim().min(1).max(60),
  bio: z.string().trim().min(10).max(1000),
  image_url: z.string().trim().max(500).optional().nullable(),
  certifications: z.array(z.string().trim().min(1)).default([]),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const classSchema = z.object({
  title: z.string().trim().min(2).max(120),
  program_id: z.string().uuid().optional().nullable().or(z.literal("")),
  trainer_id: z.string().uuid().optional().nullable().or(z.literal("")),
  description: z.string().trim().max(600).optional().nullable(),
  class_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD."),
  start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Use HH:MM."),
  duration_minutes: z.coerce.number().int().min(15).max(240),
  capacity: z.coerce.number().int().min(1).max(500),
  location_room: z.string().trim().min(1).max(80).default("Main Studio"),
  is_active: z.boolean().default(true),
});

export const testimonialSchema = z.object({
  member_name: z.string().trim().min(2).max(100),
  role_or_goal: z.string().trim().max(100).optional().nullable(),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  review: z.string().trim().min(10).max(1000),
  avatar_url: z.string().trim().max(500).optional().nullable(),
  is_demo: z.boolean().default(false),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});

export const galleryItemSchema = z.object({
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(60),
  image_url: z.string().trim().min(1).max(500),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});
