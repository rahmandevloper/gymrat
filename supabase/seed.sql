-- ==============================================================================
-- IRON REP FITNESS — Editable Demo Seed Data
-- Run after 0001_initial_schema.sql
-- ==============================================================================

-- 1. Site Settings (CMS Content)
insert into public.site_settings (key, value)
values
  ('hero', '{
    "heading": "BUILD YOUR STRONGEST SELF.",
    "subheading": "Your journey. Your discipline. Your transformation. Everything starts with one decision.",
    "quote": "THE ONLY BAD WORKOUT IS THE ONE THAT DIDN''T HAPPEN.",
    "image_url": "/images/hero-athlete.jpg",
    "primary_cta": "JOIN NOW",
    "secondary_cta": "EXPLORE MEMBERSHIPS"
  }'::jsonb),
  ('about', '{
    "heading": "MORE THAN A GYM. A LIFESTYLE.",
    "description": "At Iron Rep Fitness, we believe fitness is not just about lifting weights. It''s about building discipline, confidence and a stronger version of yourself. Our goal is to create an environment where everyone can work towards their fitness goals.",
    "mission": "To deliver world-class coaching, precision strength programming, and an uncompromising training floor where consistency becomes identity.",
    "values": ["Discipline Over Motivation", "Science-Backed Coaching", "Unmatched Equipment Quality", "Community Accountability"],
    "image_url": "/images/about-gym.jpg",
    "stats": [
      {"label": "Members", "value": 2500, "suffix": "+"},
      {"label": "Expert Trainers", "value": 15, "suffix": "+"},
      {"label": "Weekly Classes", "value": 50, "suffix": "+"},
      {"label": "Years Experience", "value": 10, "suffix": "+"}
    ]
  }'::jsonb),
  ('contact', '{
    "address": "Level 2, Iron Rep Flagship Tower, Indiranagar 100 Feet Road, Bengaluru 560038",
    "phone": "+91 98765 43210",
    "email": "hello@ironrepfitness.com",
    "hours": "Mon – Sat: 5:30 AM – 10:30 PM | Sun: 7:00 AM – 8:00 PM",
    "whatsapp": "https://wa.me/919876543210?text=Hi%20Iron%20Rep%20Fitness%2C%20I%20would%20like%20to%20know%20more%20about%20memberships.",
    "instagram": "https://instagram.com/ironrepfitness",
    "maps_embed_url": "https://www.google.com/maps?q=Indiranagar%20100%20Feet%20Road%20Bengaluru&output=embed",
    "footer_description": "Performance strength club built for athletes, beginners, and everyone committed to measurable transformation."
  }'::jsonb)
on conflict (key) do update set value = excluded.value;

-- 2. Membership Plans (Demo Prices — editable in Admin Dashboard)
insert into public.membership_plans (slug, name, tagline, price_inr, duration_days, features, is_popular, is_active, sort_order)
values
  (
    'starter',
    'STARTER PLAN',
    'Foundation access to world-class equipment and floor guidance.',
    999,
    30,
    '["Monthly access", "Gym equipment access", "General workout guidance", "Standard locker access"]'::jsonb,
    false,
    true,
    1
  ),
  (
    'pro',
    'PRO PLAN',
    'Built for serious consistency with coaching consultations and classes.',
    1999,
    30,
    '["Everything in Starter", "Personal training consultation", "Group fitness classes", "Priority class booking"]'::jsonb,
    true,
    true,
    2
  ),
  (
    'elite',
    'ELITE PLAN',
    'Complete 1-on-1 transformation coaching with full club privileges.',
    2999,
    30,
    '["Everything in Pro", "Personal training sessions", "Personalized workout guidance", "Premium member benefits"]'::jsonb,
    false,
    true,
    3
  )
on conflict (slug) do nothing;

-- 3. Programs (8 Core Programs)
insert into public.programs (slug, title, short_description, full_description, image_url, difficulty, duration_label, sort_order)
values
  (
    'strength-training',
    'Strength Training',
    'Progressive barbell programming designed to build raw power, bone density, and total-body resilience.',
    'Structured compound lifting cycles built around squats, deadlifts, presses, and pulls. Track progressive overload with calibrated plates, competition racks, and coach-led technique checks.',
    '/images/program-strength.jpg',
    'All Levels',
    '60 Min',
    1
  ),
  (
    'bodybuilding',
    'Bodybuilding',
    'Precision hypertrophy training targeting muscle symmetry, mind-muscle connection, and conditioning.',
    'Dedicated split programming utilizing biomechanically sound machines, dumbbells, and cables. Ideal for athletes aiming to pack on lean muscle mass with measurable volume tracking.',
    '/images/program-bodybuilding.jpg',
    'Intermediate',
    '75 Min',
    2
  ),
  (
    'personal-training',
    'Personal Training',
    'One-on-one coaching tailored strictly to your biomechanics, schedule, and transformation metrics.',
    'Pair directly with an Iron Rep certified coach for individualized workout planning, movement screening, accountability check-ins, and accelerated progression.',
    '/images/program-personal.jpg',
    'Customized',
    '60 Min',
    3
  ),
  (
    'cardio-training',
    'Cardio Training',
    'High-efficiency endurance and metabolic conditioning to elevate VO2 max and accelerate fat loss.',
    'Engineered sessions combining curved treadmills, assault bikes, SkiErgs, and Zone 2 pacing protocols so your cardiovascular engine matches your strength.',
    '/images/program-cardio.jpg',
    'All Levels',
    '45 Min',
    4
  ),
  (
    'functional-fitness',
    'Functional Fitness',
    'Real-world athleticism through kettlebells, sled pushes, battle ropes, and rotational power work.',
    'Build strength that transfers outside the gym walls. Focus on joint stability, core bracing, grip strength, and multi-planar movement efficiency.',
    '/images/program-functional.jpg',
    'All Levels',
    '50 Min',
    5
  ),
  (
    'group-fitness',
    'Group Fitness',
    'Coach-led small-group energy where competition, rhythm, and community drive every final rep.',
    'Capped class sizes ensure personal cueing while keeping intensity electric. Great for members who thrive on camaraderie and structured daily programming.',
    '/images/program-group.jpg',
    'All Levels',
    '50 Min',
    6
  ),
  (
    'hiit-training',
    'HIIT Training',
    'Explosive interval blocks engineered to ignite calorie burn and maximize athletic work capacity.',
    'Short, uncompromising bursts of high-output effort paired with active recovery windows. Walk out drenched, energized, and measurably sharper.',
    '/images/program-hiit.jpg',
    'Intermediate',
    '40 Min',
    7
  ),
  (
    'beginner-fitness',
    'Beginner Fitness',
    'A welcoming, fundamentals-first onboarding pathway that builds confidence and flawless form.',
    'Learn safe lifting mechanics, gym floor navigation, breathing patterns, and sustainable habits with patient coaching at your own pace.',
    '/images/program-beginner.jpg',
    'Beginner',
    '45 Min',
    8
  )
on conflict (slug) do nothing;

-- 4. Trainers (Demo Profiles — editable in Admin Dashboard)
insert into public.trainers (name, specialization, experience, bio, image_url, certifications, sort_order)
select * from (
  values
    (
      'Alex Morgan',
      'Strength Coach',
      '10+ Years Experience',
      'Specializing in barbell mechanics, powerlifting progressions, and long-term athletic durability for busy professionals and competitive lifters alike.',
      '/images/trainer-alex.jpg',
      '["CSCS", "USA Weightlifting L2"]'::jsonb,
      1
    ),
    (
      'Daniel Smith',
      'Bodybuilding Coach',
      '9+ Years Experience',
      'Dedicated hypertrophy specialist focused on muscular balance, disciplined volume programming, and sustainable body recomposition.',
      '/images/trainer-daniel.jpg',
      '["ACE CPT", "Hypertrophy Specialist"]'::jsonb,
      2
    ),
    (
      'Ryan Carter',
      'Personal Trainer',
      '7+ Years Experience',
      'High-energy 1-on-1 coach transforming daily habits into measurable strength, mobility, and fat-loss milestones without burnout.',
      null,
      '["NASM CPT", "Precision Nutrition L1"]'::jsonb,
      3
    ),
    (
      'Sarah Wilson',
      'Fitness Coach',
      '8+ Years Experience',
      'Leads functional conditioning, metabolic HIIT classes, and beginner onboarding programs designed to make every member feel unstoppable.',
      null,
      '["ACSM EP-C", "Functional Movement Screen"]'::jsonb,
      4
    )
) as t(name, specialization, experience, bio, image_url, certifications, sort_order)
where not exists (select 1 from public.trainers);

-- 5. Upcoming Classes (Next 7 days sample schedule)
insert into public.classes (title, program_id, trainer_id, description, class_date, start_time, duration_minutes, capacity, booked_count, location_room)
select * from (
  values
    (
      'Iron Foundation Strength',
      (select id from public.programs where slug = 'strength-training' limit 1),
      (select id from public.trainers where name = 'Alex Morgan' limit 1),
      'Compound squat and deadlift progression with individualized form coaching.',
      current_date + 1,
      '06:30'::time,
      60,
      16,
      5,
      'Strength Lab'
    ),
    (
      'Metabolic HIIT Surge',
      (select id from public.programs where slug = 'hiit-training' limit 1),
      (select id from public.trainers where name = 'Sarah Wilson' limit 1),
      'High-output conditioning intervals on sleds, ropes, and curved treadmills.',
      current_date + 1,
      '18:30'::time,
      45,
      20,
      11,
      'Turf Arena'
    ),
    (
      'Hypertrophy Upper Body',
      (select id from public.programs where slug = 'bodybuilding' limit 1),
      (select id from public.trainers where name = 'Daniel Smith' limit 1),
      'Precision chest, back, and shoulder volume training using tempo control.',
      current_date + 2,
      '07:00'::time,
      60,
      14,
      6,
      'Iron Floor'
    ),
    (
      'Functional Engine 50',
      (select id from public.programs where slug = 'functional-fitness' limit 1),
      (select id from public.trainers where name = 'Ryan Carter' limit 1),
      'Kettlebell flows, carries, and rotational core conditioning.',
      current_date + 2,
      '19:00'::time,
      50,
      18,
      7,
      'Turf Arena'
    ),
    (
      'Beginner Barbell Clinic',
      (select id from public.programs where slug = 'beginner-fitness' limit 1),
      (select id from public.trainers where name = 'Sarah Wilson' limit 1),
      'Step-by-step introduction to safe lifting posture, bracing, and warmups.',
      current_date + 3,
      '08:00'::time,
      45,
      12,
      4,
      'Coaching Bay'
    ),
    (
      'Weekend Group Grind',
      (select id from public.programs where slug = 'group-fitness' limit 1),
      (select id from public.trainers where name = 'Alex Morgan' limit 1),
      'Team-based full-body circuit built to push limits together.',
      current_date + 4,
      '09:00'::time,
      60,
      24,
      14,
      'Main Studio'
    )
) as c(title, program_id, trainer_id, description, class_date, start_time, duration_minutes, capacity, booked_count, location_room)
where not exists (select 1 from public.classes);

-- 6. Gallery Items
insert into public.gallery_items (title, category, image_url, sort_order)
select * from (
  values
    ('Flagship Training Floor', 'Gym Interior', '/images/about-gym.jpg', 1),
    ('Night Heavy Dumbbell Session', 'Bodybuilding', '/images/hero-athlete.jpg', 2),
    ('Competition Power Racks', 'Gym Equipment', '/images/gallery-equipment.jpg', 3),
    ('Chalk & Iron Deadlift Focus', 'Weightlifting', '/images/gallery-weightlifting.jpg', 4),
    ('Performance Cardio Deck', 'Cardio Area', '/images/gallery-cardio.jpg', 5),
    ('Small Group Conditioning', 'Group Workouts', '/images/gallery-group.jpg', 6),
    ('One-on-One Coaching Lab', 'Training Sessions', '/images/program-personal.jpg', 7),
    ('Explosive Turf Arena', 'Training Sessions', '/images/program-functional.jpg', 8)
) as g(title, category, image_url, sort_order)
where not exists (select 1 from public.gallery_items);

-- 7. Testimonials (Clearly Marked Demo Content)
insert into public.testimonials (member_name, role_or_goal, rating, review, is_demo, sort_order)
select * from (
  values
    (
      'Rohan Mehta',
      'Strength & Recomposition (Demo Review)',
      5,
      'The coaching standard and atmosphere at Iron Rep Fitness completely changed how I train. Every session feels intentional, structured, and genuinely motivating.',
      true,
      1
    ),
    (
      'Ananya Nair',
      'Functional Fitness Member (Demo Review)',
      5,
      'I walked in as a complete beginner intimidated by heavy weights. Within eight weeks of guided classes and trainer support, I feel stronger and more confident than ever.',
      true,
      2
    ),
    (
      'Vikram Rao',
      'Elite Plan Athlete (Demo Review)',
      5,
      'World-class racks, zero clutter, and coaches who actually care about form. Booking classes online and tracking my membership from the dashboard is effortless.',
      true,
      3
    )
) as r(member_name, role_or_goal, rating, review, is_demo, sort_order)
where not exists (select 1 from public.testimonials);
