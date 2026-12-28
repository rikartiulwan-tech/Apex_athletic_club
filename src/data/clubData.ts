import type { BookingRecord, Coach, MembershipPlan, Program, Testimonial } from "../types";

export const CLUB_INFO = {
  name: "Apex Athletic Club",
  shortName: "APEX",
  city: "Downtown Austin, TX",
  address: "408 Congress Ave, Suite 200",
  addressLine2: "Austin, TX 78701",
  fullAddress: "408 Congress Ave, Suite 200, Downtown Austin, TX 78701",
  phone: "(512) 555-0188",
  phoneHref: "tel:+15125550188",
  email: "concierge@apexathleticaustin.com",
  rating: "4.9",
  reviewCount: "384",
  hours: [
    { days: "Mon – Fri", time: "5:00 AM – 10:00 PM" },
    { days: "Saturday", time: "6:30 AM – 8:00 PM" },
    { days: "Sunday", time: "7:00 AM – 7:00 PM" },
  ],
};

export const TIME_SLOTS = [
  "7:00 AM",
  "8:30 AM",
  "10:00 AM",
  "11:30 AM",
  "1:00 PM",
  "4:30 PM",
  "5:45 PM",
  "7:00 PM",
];

export const PROGRAMS: Program[] = [
  {
    id: "strength-conditioning",
    name: "Strength & Conditioning",
    shortName: "Strength",
    duration: "60 min",
    durationMinutes: 60,
    intensity: "High Intensity",
    goalTag: "Build Lean Muscle",
    description:
      "Progressive barbell foundations, unilateral hypertrophy, and velocity-based tracking across custom matte-black Eleiko platforms.",
    highlights: ["Custom power racks", "Coach form calibration", "Strength progression log"],
    coachName: "Coach Marcus Vance",
    image: "/images/program-strength.jpg",
    imageAlt: "Matte-black dumbbells and Olympic barbell in warm gold lighting at Apex Athletic Club",
  },
  {
    id: "hiit-turf-lab",
    name: "HIIT & Turf Lab",
    shortName: "HIIT Turf",
    duration: "45 min",
    durationMinutes: 45,
    intensity: "Peak Output",
    goalTag: "Fat Loss & Stamina",
    description:
      "Heart-rate zoned metabolic conditioning featuring weighted sled pushes, battle ropes, SkiErgs, and sprint intervals on our indoor turf lane.",
    highlights: ["Indoor sprint turf", "Live HR zone pacing", "Maximum calorie burn"],
    coachName: "Coach Elena Rostova",
    image: "/images/program-hiit.jpg",
    imageAlt: "Sleek dark indoor turf track with push sled and battle ropes",
  },
  {
    id: "personal-training",
    name: "1-on-1 Personal Training",
    shortName: "Personal 1:1",
    duration: "55 min",
    durationMinutes: 55,
    intensity: "Tailored 1:1",
    goalTag: "Fastest Transformation",
    description:
      "Dedicated coaching inside our private strength suites with custom periodization, weekly biometric reviews, and sustainable nutrition guidance.",
    highlights: ["Private training suite", "Bespoke roadmap", "Accountability check-ins"],
    coachName: "Coach Marcus Vance",
    image: "/images/program-personal.jpg",
    imageAlt: "Coach guiding a client through a controlled dumbbell lift in a private dark studio",
  },
  {
    id: "cold-plunge-recovery",
    name: "Cold Plunge & Recovery Lounge",
    shortName: "Recovery",
    duration: "45 min",
    durationMinutes: 45,
    intensity: "Restorative",
    goalTag: "Reset & Longevity",
    description:
      "Contrast therapy featuring 39°F dark stone cold plunge tubs, charred cedar infrared sauna suites, and guided nervous-system breathwork.",
    highlights: ["39°F cold plunge tubs", "Infrared cedar sauna", "Guided breathwork"],
    coachName: "Coach Devon Brooks",
    image: "/images/program-recovery.jpg",
    imageAlt: "Luxury dark slate cold plunge pools with warm lighting and cedar sauna",
  },
  {
    id: "small-group-athletics",
    name: "Small-Group Athletics",
    shortName: "Small Group",
    duration: "50 min",
    durationMinutes: 50,
    intensity: "Moderate–High",
    goalTag: "Community & Agility",
    description:
      "Intimate sessions capped at 10 athletes blending kettlebell complexes, rotational power, and team-driven conditioning in a focused studio.",
    highlights: ["Capped at 10 athletes", "All levels scaled", "Coach-led energy"],
    coachName: "Coach Elena Rostova",
    image: "/images/program-athletics.jpg",
    imageAlt: "Small group of athletes training together in a luxury dark studio",
  },
  {
    id: "body-scan-mobility",
    name: "Body Composition & Mobility Scan",
    shortName: "Body Scan",
    duration: "40 min",
    durationMinutes: 40,
    intensity: "All Levels",
    goalTag: "Baseline & Joint Health",
    description:
      "Start smarter with a precision lean-mass and visceral-fat scan paired with a joint range-of-motion screen and personalized 90-day plan.",
    highlights: ["Precision body metrics", "Joint mobility screen", "Beginner-friendly start"],
    coachName: "Coach Devon Brooks",
    image: "/images/program-scan.jpg",
    imageAlt: "Minimalist luxury body composition and mobility assessment studio",
  },
];

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "foundation",
    name: "Foundation",
    price: 149,
    cadence: "/mo",
    tagline: "Essential access to Austin's premier strength floor and luxury locker amenities.",
    recommendedProgramId: "strength-conditioning",
    features: [
      "Unlimited open-floor training & Strength Lab",
      "Luxury eucalyptus locker suites & towel service",
      "1 complimentary Body Composition Scan / quarter",
      "Validated 2-hour Downtown Austin parking",
      "Month-to-month flexibility — zero annual lock-in",
    ],
    ctaLabel: "Start Free Trial",
  },
  {
    id: "all-access-recovery",
    name: "All-Access + Recovery",
    price: 229,
    cadence: "/mo",
    tagline: "Complete athletic training paired with unlimited contrast recovery & studio classes.",
    popular: true,
    recommendedProgramId: "hiit-turf-lab",
    features: [
      "Everything in Foundation membership",
      "Unlimited HIIT & Turf Lab + Small-Group Athletics",
      "Unlimited 39°F Cold Plunge & Infrared Sauna lounge",
      "Monthly Body Composition & Mobility Scan",
      "2 complimentary guest passes every month",
    ],
    ctaLabel: "Claim Most Popular Trial",
  },
  {
    id: "private-coaching",
    name: "Private Coaching",
    price: 499,
    cadence: "/mo",
    tagline: "Concierge 1-on-1 transformation for executives and athletes who want peak accountability.",
    recommendedProgramId: "personal-training",
    features: [
      "Everything in All-Access + Recovery",
      "4 private 1-on-1 coaching sessions every month",
      "Custom macro, sleep & travel training protocols",
      "Direct SMS concierge access to your head coach",
      "Priority peak-hour booking & locker reservation",
    ],
    ctaLabel: "Book Coaching Trial",
  },
];

export const COACHES: Coach[] = [
  {
    id: "marcus-vance",
    name: "Coach Marcus Vance",
    role: "Strength & Performance",
    credentials: "CSCS · USAW-L2",
    experience: "12+ Years Experience",
    specialty: "Hypertrophy, Barbell Mechanics & Athletic Strength",
    bio: "Former collegiate strength director who has coached 200+ Austin founders, executives, and competitive athletes to pain-free personal records through precision programming.",
    image: "/images/coach-marcus.jpg",
    imageAlt: "Portrait of Coach Marcus Vance, Head of Strength and Performance",
  },
  {
    id: "elena-rostova",
    name: "Coach Elena Rostova",
    role: "HIIT & Conditioning",
    credentials: "NASM-PES · Former D1 Sprinter",
    experience: "9+ Years Experience",
    specialty: "Metabolic Conditioning, Speed Mechanics & Fat Loss",
    bio: "Brings track-level energy into every Turf Lab session, blending structured heart-rate intervals with smart recovery pacing so beginners and athletes both thrive.",
    image: "/images/coach-elena.jpg",
    imageAlt: "Portrait of Coach Elena Rostova, Head of HIIT and Conditioning",
  },
  {
    id: "devon-brooks",
    name: "Coach Devon Brooks",
    role: "Mobility & Recovery",
    credentials: "FRCms · Breathwork Specialist",
    experience: "10+ Years Experience",
    specialty: "Joint Longevity, Cold Exposure & Biometric Optimization",
    bio: "Leads our Recovery Lounge and baseline mobility screens, helping members unlock deeper range of motion, lower cortisol, and bounce back faster between hard sessions.",
    image: "/images/coach-devon.jpg",
    imageAlt: "Portrait of Coach Devon Brooks, Head of Mobility and Recovery",
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    name: "Jordan K.",
    neighborhood: "Westlake, Austin",
    memberSince: "Member since 2024",
    rating: 5,
    program: "All-Access + Recovery",
    quote:
      "I walked in intimidated by luxury gyms and walked out with a custom 90-day roadmap. Booking my free trial took 30 seconds, the reminder arrived right on time, and Coach Elena made my first Turf Lab unforgettable.",
  },
  {
    id: "t2",
    name: "Priya N.",
    neighborhood: "South Congress, Austin",
    memberSince: "Member since 2025",
    rating: 5,
    program: "HIIT & Turf Lab",
    quote:
      "Dropped 14 lbs and gained real strength in four months without burning out. Going straight from a 5:45 PM sled session into the 39°F cold plunge and cedar sauna is the best part of my workday.",
  },
  {
    id: "t3",
    name: "Caleb R.",
    neighborhood: "Downtown Austin",
    memberSince: "Member since 2023",
    rating: 5,
    program: "Private Coaching",
    quote:
      "Equinox-level architecture with zero crowds and coaches who genuinely know your metrics. Marcus fixed my shoulder mobility inside six weeks and added 45 lbs to my deadlift.",
  },
];

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function createInitialSeedBookings(): BookingRecord[] {
  const today = getTodayIso();
  return [
    {
      passId: "APEX-2814",
      programId: "strength-conditioning",
      programName: "Strength & Conditioning",
      coachName: "Coach Marcus Vance",
      durationMinutes: 60,
      date: today,
      time: "8:30 AM",
      name: "Hannah Morales",
      email: "hannah.m@austindesign.co",
      phone: "(512) 555-0142",
      fitnessLevel: "Intermediate",
      reminderPreference: "1h",
      reminderStatus: "Sent",
      createdAt: "Today, 7:12 AM",
      isDemoSeed: true,
    },
    {
      passId: "APEX-3190",
      programId: "hiit-turf-lab",
      programName: "HIIT & Turf Lab",
      coachName: "Coach Elena Rostova",
      durationMinutes: 45,
      date: today,
      time: "1:00 PM",
      name: "Tyler Brennan",
      email: "tyler.brennan@atxventures.com",
      phone: "(512) 555-0169",
      fitnessLevel: "Athlete",
      reminderPreference: "both",
      reminderStatus: "Scheduled",
      createdAt: "Today, 8:05 AM",
      isDemoSeed: true,
    },
    {
      passId: "APEX-4027",
      programId: "cold-plunge-recovery",
      programName: "Cold Plunge & Recovery Lounge",
      coachName: "Coach Devon Brooks",
      durationMinutes: 45,
      date: today,
      time: "5:45 PM",
      name: "Maya Chen",
      email: "maya.chen@zilkerlabs.io",
      phone: "(512) 555-0194",
      fitnessLevel: "Beginner",
      reminderPreference: "30m",
      reminderStatus: "Scheduled",
      createdAt: "Today, 9:20 AM",
      isDemoSeed: true,
    },
  ];
}
