import type {
  GalleryItem,
  GymClass,
  MembershipPlan,
  Program,
  SiteSettingsBundle,
  Testimonial,
  Trainer,
} from "@/lib/types";

/**
 * Public marketing copy defaults used ONLY when Supabase has not yet been connected or seeded.
 * Never used for authentication, memberships, bookings, or payments.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettingsBundle = {
  hero: {
    heading: "BUILD YOUR STRONGEST SELF.",
    subheading:
      "Your journey. Your discipline. Your transformation. Everything starts with one decision.",
    quote: "THE ONLY BAD WORKOUT IS THE ONE THAT DIDN'T HAPPEN.",
    image_url: "/images/hero-athlete.jpg",
    primary_cta: "JOIN NOW",
    secondary_cta: "EXPLORE MEMBERSHIPS",
  },
  about: {
    heading: "MORE THAN A GYM. A LIFESTYLE.",
    description:
      "At Iron Rep Fitness, we believe fitness is not just about lifting weights. It's about building discipline, confidence and a stronger version of yourself. Our goal is to create an environment where everyone can work towards their fitness goals.",
    mission:
      "To deliver world-class coaching, precision strength programming, and an uncompromising training floor where consistency becomes identity.",
    values: [
      "Discipline Over Motivation",
      "Science-Backed Coaching",
      "Unmatched Equipment Quality",
      "Community Accountability",
    ],
    image_url: "/images/about-gym.jpg",
    stats: [
      { label: "Members", value: 2500, suffix: "+" },
      { label: "Expert Trainers", value: 15, suffix: "+" },
      { label: "Weekly Classes", value: 50, suffix: "+" },
      { label: "Years Experience", value: 10, suffix: "+" },
    ],
  },
  contact: {
    address:
      "Level 2, Iron Rep Flagship Tower, Indiranagar 100 Feet Road, Bengaluru 560038",
    phone: "+91 98765 43210",
    email: "hello@ironrepfitness.com",
    hours: "Mon – Sat: 5:30 AM – 10:30 PM | Sun: 7:00 AM – 8:00 PM",
    whatsapp:
      "https://wa.me/919876543210?text=Hi%20Iron%20Rep%20Fitness%2C%20I%20would%20like%20to%20know%20more%20about%20memberships.",
    instagram: "https://instagram.com/ironrepfitness",
    maps_embed_url:
      "https://www.google.com/maps?q=Indiranagar%20100%20Feet%20Road%20Bengaluru&output=embed",
    footer_description:
      "Performance strength club built for athletes, beginners, and everyone committed to measurable transformation.",
  },
};

export const DEFAULT_PLANS: MembershipPlan[] = [
  {
    id: "demo-free-trial",
    slug: "7-day-free-trial",
    name: "7-DAY FREE TRIAL",
    tagline:
      "Experience the full club floor risk-free for 7 days — no card required.",
    price_inr: 0,
    duration_days: 7,
    features: [
      "Full gym access for 7 days",
      "Access to standard gym equipment",
      "Access to cardio area",
      "Basic workout guidance",
      "Experience the gym facilities",
      "No payment required",
    ],
    is_popular: false,
    is_active: true,
    is_trial: true,
    sort_order: 0,
  },
  {
    id: "demo-starter",
    slug: "starter",
    name: "STARTER PLAN",
    tagline: "Foundation access to world-class equipment and floor guidance.",
    price_inr: 999,
    duration_days: 30,
    features: [
      "Monthly access",
      "Gym equipment access",
      "General workout guidance",
      "Standard locker access",
    ],
    is_popular: false,
    is_active: true,
    sort_order: 1,
  },
  {
    id: "demo-pro",
    slug: "pro",
    name: "PRO PLAN",
    tagline:
      "Built for serious consistency with coaching consultations and classes.",
    price_inr: 1999,
    duration_days: 30,
    features: [
      "Everything in Starter",
      "Personal training consultation",
      "Group fitness classes",
      "Priority class booking",
    ],
    is_popular: true,
    is_active: true,
    sort_order: 2,
  },
  {
    id: "demo-elite",
    slug: "elite",
    name: "ELITE PLAN",
    tagline: "Complete 1-on-1 transformation coaching with full club privileges.",
    price_inr: 2999,
    duration_days: 30,
    features: [
      "Everything in Pro",
      "Personal training sessions",
      "Personalized workout guidance",
      "Premium member benefits",
    ],
    is_popular: false,
    is_active: true,
    sort_order: 3,
  },
];

export const DEFAULT_PROGRAMS: Program[] = [
  {
    id: "prog-strength",
    slug: "strength-training",
    title: "Strength Training",
    short_description:
      "Progressive barbell programming designed to build raw power, bone density, and total-body resilience.",
    full_description:
      "Structured compound lifting cycles built around squats, deadlifts, presses, and pulls. Track progressive overload with calibrated plates, competition racks, and coach-led technique checks.",
    image_url: "/images/program-strength.jpg",
    difficulty: "All Levels",
    duration_label: "60 Min",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "prog-bodybuilding",
    slug: "bodybuilding",
    title: "Bodybuilding",
    short_description:
      "Precision hypertrophy training targeting muscle symmetry, mind-muscle connection, and conditioning.",
    full_description:
      "Dedicated split programming utilizing biomechanically sound machines, dumbbells, and cables. Ideal for athletes aiming to pack on lean muscle mass with measurable volume tracking.",
    image_url: "/images/program-bodybuilding.jpg",
    difficulty: "Intermediate",
    duration_label: "75 Min",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "prog-personal",
    slug: "personal-training",
    title: "Personal Training",
    short_description:
      "One-on-one coaching tailored strictly to your biomechanics, schedule, and transformation metrics.",
    full_description:
      "Pair directly with an Iron Rep certified coach for individualized workout planning, movement screening, accountability check-ins, and accelerated progression.",
    image_url: "/images/program-personal.jpg",
    difficulty: "Customized",
    duration_label: "60 Min",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "prog-cardio",
    slug: "cardio-training",
    title: "Cardio Training",
    short_description:
      "High-efficiency endurance and metabolic conditioning to elevate VO2 max and accelerate fat loss.",
    full_description:
      "Engineered sessions combining curved treadmills, assault bikes, SkiErgs, and Zone 2 pacing protocols so your cardiovascular engine matches your strength.",
    image_url: "/images/program-cardio.jpg",
    difficulty: "All Levels",
    duration_label: "45 Min",
    sort_order: 4,
    is_active: true,
  },
  {
    id: "prog-functional",
    slug: "functional-fitness",
    title: "Functional Fitness",
    short_description:
      "Real-world athleticism through kettlebells, sled pushes, battle ropes, and rotational power work.",
    full_description:
      "Build strength that transfers outside the gym walls. Focus on joint stability, core bracing, grip strength, and multi-planar movement efficiency.",
    image_url: "/images/program-functional.jpg",
    difficulty: "All Levels",
    duration_label: "50 Min",
    sort_order: 5,
    is_active: true,
  },
  {
    id: "prog-group",
    slug: "group-fitness",
    title: "Group Fitness",
    short_description:
      "Coach-led small-group energy where competition, rhythm, and community drive every final rep.",
    full_description:
      "Capped class sizes ensure personal cueing while keeping intensity electric. Great for members who thrive on camaraderie and structured daily programming.",
    image_url: "/images/program-group.jpg",
    difficulty: "All Levels",
    duration_label: "50 Min",
    sort_order: 6,
    is_active: true,
  },
  {
    id: "prog-hiit",
    slug: "hiit-training",
    title: "HIIT Training",
    short_description:
      "Explosive interval blocks engineered to ignite calorie burn and maximize athletic work capacity.",
    full_description:
      "Short, uncompromising bursts of high-output effort paired with active recovery windows. Walk out drenched, energized, and measurably sharper.",
    image_url: "/images/program-hiit.jpg",
    difficulty: "Intermediate",
    duration_label: "40 Min",
    sort_order: 7,
    is_active: true,
  },
  {
    id: "prog-beginner",
    slug: "beginner-fitness",
    title: "Beginner Fitness",
    short_description:
      "A welcoming, fundamentals-first onboarding pathway that builds confidence and flawless form.",
    full_description:
      "Learn safe lifting mechanics, gym floor navigation, breathing patterns, and sustainable habits with patient coaching at your own pace.",
    image_url: "/images/program-beginner.jpg",
    difficulty: "Beginner",
    duration_label: "45 Min",
    sort_order: 8,
    is_active: true,
  },
];

export const DEFAULT_TRAINERS: Trainer[] = [
  {
    id: "trainer-alex",
    name: "Alex Morgan",
    specialization: "Strength Coach",
    experience: "10+ Years Experience",
    bio: "Specializing in barbell mechanics, powerlifting progressions, and long-term athletic durability for busy professionals and competitive lifters alike.",
    image_url: "/images/trainer-alex.jpg",
    certifications: ["CSCS", "USA Weightlifting L2"],
    sort_order: 1,
    is_active: true,
  },
  {
    id: "trainer-daniel",
    name: "Daniel Smith",
    specialization: "Bodybuilding Coach",
    experience: "9+ Years Experience",
    bio: "Dedicated hypertrophy specialist focused on muscular balance, disciplined volume programming, and sustainable body recomposition.",
    image_url: "/images/trainer-daniel.jpg",
    certifications: ["ACE CPT", "Hypertrophy Specialist"],
    sort_order: 2,
    is_active: true,
  },
  {
    id: "trainer-ryan",
    name: "Ryan Carter",
    specialization: "Personal Trainer",
    experience: "7+ Years Experience",
    bio: "High-energy 1-on-1 coach transforming daily habits into measurable strength, mobility, and fat-loss milestones without burnout.",
    image_url: null,
    certifications: ["NASM CPT", "Precision Nutrition L1"],
    sort_order: 3,
    is_active: true,
  },
  {
    id: "trainer-sarah",
    name: "Sarah Wilson",
    specialization: "Fitness Coach",
    experience: "8+ Years Experience",
    bio: "Leads functional conditioning, metabolic HIIT classes, and beginner onboarding programs designed to make every member feel unstoppable.",
    image_url: null,
    certifications: ["ACSM EP-C", "Functional Movement Screen"],
    sort_order: 4,
    is_active: true,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Flagship Training Floor",
    category: "Gym Interior",
    image_url: "/images/about-gym.jpg",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "gal-2",
    title: "Night Heavy Dumbbell Session",
    category: "Bodybuilding",
    image_url: "/images/hero-athlete.jpg",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "gal-3",
    title: "Competition Power Racks",
    category: "Gym Equipment",
    image_url: "/images/gallery-equipment.jpg",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "gal-4",
    title: "Chalk & Iron Deadlift Focus",
    category: "Weightlifting",
    image_url: "/images/gallery-weightlifting.jpg",
    sort_order: 4,
    is_active: true,
  },
  {
    id: "gal-5",
    title: "Performance Cardio Deck",
    category: "Cardio Area",
    image_url: "/images/gallery-cardio.jpg",
    sort_order: 5,
    is_active: true,
  },
  {
    id: "gal-6",
    title: "Small Group Conditioning",
    category: "Group Workouts",
    image_url: "/images/gallery-group.jpg",
    sort_order: 6,
    is_active: true,
  },
  {
    id: "gal-7",
    title: "One-on-One Coaching Lab",
    category: "Training Sessions",
    image_url: "/images/program-personal.jpg",
    sort_order: 7,
    is_active: true,
  },
  {
    id: "gal-8",
    title: "Explosive Turf Arena",
    category: "Training Sessions",
    image_url: "/images/program-functional.jpg",
    sort_order: 8,
    is_active: true,
  },
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: "test-1",
    member_name: "Rohan Mehta",
    role_or_goal: "Strength & Recomposition (Demo)",
    rating: 5,
    review:
      "The coaching standard and atmosphere at Iron Rep Fitness completely changed how I train. Every session feels intentional, structured, and genuinely motivating.",
    avatar_url: null,
    is_demo: true,
    sort_order: 1,
    is_active: true,
  },
  {
    id: "test-2",
    member_name: "Ananya Nair",
    role_or_goal: "Functional Fitness Member (Demo)",
    rating: 5,
    review:
      "I walked in as a complete beginner intimidated by heavy weights. Within eight weeks of guided classes and trainer support, I feel stronger and more confident than ever.",
    avatar_url: null,
    is_demo: true,
    sort_order: 2,
    is_active: true,
  },
  {
    id: "test-3",
    member_name: "Vikram Rao",
    role_or_goal: "Elite Plan Athlete (Demo)",
    rating: 5,
    review:
      "World-class racks, zero clutter, and coaches who actually care about form. Booking classes online and tracking my membership from the dashboard is effortless.",
    avatar_url: null,
    is_demo: true,
    sort_order: 3,
    is_active: true,
  },
];

export const DEFAULT_CLASSES_PREVIEW: GymClass[] = [];

export const TRANSFORMATION_STEPS = [
  {
    step: "01",
    title: "Body Composition Analysis",
    description:
      "Baseline strength metrics, mobility screening, and clear target benchmarks before day one.",
  },
  {
    step: "02",
    title: "Structured Programming",
    description:
      "Progressive training blocks tailored around your goals, recovery capacity, and weekly schedule.",
  },
  {
    step: "03",
    title: "Coach-Led Execution",
    description:
      "Precision form cueing, intensity pacing, and relentless accountability inside every session.",
  },
  {
    step: "04",
    title: "Measured Progress Reviews",
    description:
      "Consistent reassessment so your strength, endurance, and physique keep compounding.",
  },
];
