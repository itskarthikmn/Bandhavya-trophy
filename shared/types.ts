// Types shared by the server (server/) and the web app (src/).

export type PaymentStatus =
  | "pending_payment" // Razorpay order created, payment not finished
  | "awaiting_approval" // 2026 only: manual UPI payments waiting for a check
  | "paid"
  | "rejected"
  | "failed";

export type PaymentMethod = "razorpay" | "upi" | "cash" | "admin"; // "upi" = 2026 manual payments

export const PLAYER_ROLES = ["Batsman", "Bowler", "Allrounder", "Wicket Keeper"] as const;
export const JERSEY_SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL", "5XL"] as const;

/** A player as the public sees it: no phone, Aadhaar or payment references. */
export interface PublicPlayer {
  id: number;
  season: number;
  player_code: string | null;
  name: string;
  age: number;
  village: string;
  jersey_size: string;
  role: string | null;
  photo_url: string;
  payment_status: PaymentStatus;
  created_at: string;
}

/** A player as the admin sees it. */
export interface Player extends PublicPlayer {
  phone: string;
  aadhaar: string;
  /** For the confirmation email. Private, like phone and Aadhaar. Null for older registrations. */
  email?: string | null;
  razorpay_order_id: string;
  razorpay_payment_id: string | null;
  payment_method: PaymentMethod | null;
  amount_paid: number | null;
  paid_at: string | null;
}

export interface Owner {
  id: number;
  season: number;
  name: string;
  team_name: string;
  photo_url: string;
  logo_url: string | null;
  contact_info: string;
  bio: string;
  created_at: string;
}

/**
 * Roster entries keep the 2026 format: a positive number is a paid player's
 * player_code, a negative number is -(player id) for a player without a code,
 * and 0 is an empty slot.
 */
export interface Team {
  season: number;
  name: string;
  roster: number[];
  ownerNotPlaying?: boolean;
  logoUrl?: string | null;
  customInitials?: string | null;
  customColorPrimary?: string | null;
  customColorSecondary?: string | null;
}

export type MatchStatus = "Upcoming" | "Live" | "Completed" | "Abandoned";

export interface Match {
  season: number;
  matchNumber: number;
  day: string; // "day1", "day2", ...
  date: string; // display text, e.g. "08-Aug-26"
  stage: string;
  stageNameEn: string;
  stageNameKn: string;
  timeSlot: string;
  team1: string;
  team2: string;
  team1Score?: string | null;
  team1Overs?: string | null;
  team2Score?: string | null;
  team2Overs?: string | null;
  resultSummary?: string | null;
  status: MatchStatus;
  highlight?: boolean;
  matchType?: string | null;
  winner?: string | null;
  notes?: string | null;
}

export interface PrizeLine {
  label: string; // "Winners", "Runners-up"
  amount: string; // "₹50,000 + Trophy"
}

export interface LinkItem {
  label: string;
  url: string;
}

export interface TournamentSettings {
  name_en: string;
  name_kn: string;
  edition_en: string; // "1st Year · Season 1"
  organiser_en: string;
  organiser_kn: string;
  tagline_kn: string;
  start_date: string; // ISO yyyy-mm-dd
  end_date: string;
  venue: string;
  format: string;
  logo_url: string;

  registration_open: boolean;
  entry_fee: number; // rupees
  max_players: number;
  team_count: number;
  squad_size: number;


  prize_pool: string;
  prizes: PrizeLine[];
  winners: { champion: string; runner_up: string; third: string };

  instagram_url: string;
  instagram_handle: string;
  scoring_partner: string;
  scoring_url: string;
  stream_partner: string;
  streams: LinkItem[];
  notice: string;

  /** Public organiser contact for the Contact / policy pages. Missing in older seasons: see shared/contact.ts. */
  contact_name?: string;
  contact_phone?: string;
  contact_email?: string;
  contact_address?: string;
}

export interface SeasonSummary {
  year: number;
  name: string;
  is_current: boolean;
}

export type PaymentMode = "razorpay" | "closed";
export type ClosedReason = "not_open" | "payments_not_ready";

export interface PublicConfig {
  season: number;
  currentSeason: number;
  settings: TournamentSettings;
  seasons: SeasonSummary[];
  payment: {
    mode: PaymentMode;
    razorpayKeyId: string | null;
    fee: number;
    closedReason: ClosedReason | null;
  };
  backend: "supabase" | "demo";
}

export interface RegistrationInput {
  name: string;
  age: number;
  village: string;
  phone: string;
  aadhaar: string;
  email: string;
  jersey_size: string;
  role: string;
  photo: string; // data URL or https URL
}

export type RegistrationResult =
  {
      mode: "razorpay";
      reference: string;
      orderId: string;
      keyId: string;
      amount: number; // paise
      currency: "INR";
      name: string;
      description: string;
      prefill: { name: string; contact: string };
    };

export interface RegistrationStatus {
  status: PaymentStatus | "not_found";
  player_code: string | null;
  name?: string;
}

export interface AdminStatus {
  backend: "supabase" | "demo";
  database: { ok: boolean; message: string };
  schemaVersion: { ok: boolean; message: string };
  razorpay: { keys: boolean; webhook: boolean };
  email: { configured: boolean; column: boolean };
  paymentMode: PaymentMode;
  counts: { paid: number; awaiting: number; pendingPayment: number; rejected: number };
  collected: number;
}
