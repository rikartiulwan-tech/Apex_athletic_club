export type IntensityTag =
  | "High Intensity"
  | "Peak Output"
  | "Tailored 1:1"
  | "Restorative"
  | "Moderate–High"
  | "All Levels";

export type FitnessLevel = "Beginner" | "Intermediate" | "Athlete";

export type ReminderPreference = "30m" | "1h" | "both";

export interface Program {
  id: string;
  name: string;
  shortName: string;
  duration: string;
  durationMinutes: number;
  intensity: IntensityTag;
  goalTag: string;
  description: string;
  highlights: string[];
  coachName: string;
  image: string;
  imageAlt: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  price: number;
  cadence: string;
  tagline: string;
  popular?: boolean;
  recommendedProgramId: string;
  features: string[];
  ctaLabel: string;
}

export interface Coach {
  id: string;
  name: string;
  role: string;
  credentials: string;
  experience: string;
  specialty: string;
  bio: string;
  image: string;
  imageAlt: string;
}

export interface Testimonial {
  id: string;
  name: string;
  neighborhood: string;
  memberSince: string;
  rating: number;
  quote: string;
  program: string;
}

export interface BookingRecord {
  passId: string;
  programId: string;
  programName: string;
  coachName: string;
  durationMinutes: number;
  date: string; // YYYY-MM-DD
  time: string; // e.g., "10:30 AM"
  name: string;
  email: string;
  phone: string;
  fitnessLevel: FitnessLevel;
  reminderPreference: ReminderPreference;
  reminderStatus: "Scheduled" | "Sent" | "Demo Scheduled";
  createdAt: string;
  isDemoSeed?: boolean;
  lastApiMessage?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  demoMode?: boolean;
}
