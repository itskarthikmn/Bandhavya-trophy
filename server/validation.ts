import { isValidAadhaar } from "../shared/aadhaar.js";
import { JERSEY_SIZES, PLAYER_ROLES, type RegistrationInput } from "../shared/types.js";

/** Deliberately simple: something@domain.tld, no spaces. */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type Validated<T> = { ok: true; value: T } | { ok: false; error: string };

const DIGITS = /^\d+$/;

function text(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

/**
 * Validate a public registration. Phone and Aadhaar must be digits only:
 * this both rejects bad data and keeps them safe to use in database filters.
 */
export function validateRegistration(body: any): Validated<RegistrationInput> {
  const name = text(body?.name, 80);
  const village = text(body?.village, 80);
  const phone = text(body?.phone, 20).replace(/[\s-]/g, "").replace(/^\+?91(?=\d{10}$)/, "");
  const aadhaar = text(body?.aadhaar, 20).replace(/\s/g, "");
  const email = text(body?.email, 120).toLowerCase();
  const jersey = text(body?.jersey_size, 5).toUpperCase();
  const role = text(body?.role, 20);
  const age = Number(body?.age);
  const photo = typeof body?.photo === "string" ? body.photo : "";

  if (name.length < 2) return { ok: false, error: "Enter the player's full name." };
  if (village.length < 2) return { ok: false, error: "Enter the player's village." };
  if (!Number.isInteger(age) || age < 8 || age > 70) return { ok: false, error: "Enter a valid age (8–70)." };
  if (phone.length !== 10 || !DIGITS.test(phone) || !/^[6-9]/.test(phone)) {
    return { ok: false, error: "Enter a valid 10-digit mobile number." };
  }
  if (aadhaar.length !== 12 || !DIGITS.test(aadhaar)) {
    return { ok: false, error: "Aadhaar number must be exactly 12 digits." };
  }
  if (!isValidAadhaar(aadhaar)) return { ok: false, error: "This Aadhaar number isn't valid. Please check it against the card." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Enter a valid email address." };
  if (!(JERSEY_SIZES as readonly string[]).includes(jersey)) return { ok: false, error: "Choose a jersey size." };
  if (!(PLAYER_ROLES as readonly string[]).includes(role)) return { ok: false, error: "Choose a playing role." };
  if (!photo) return { ok: false, error: "Add a clear photo of the player." };
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(photo) && !/^https:\/\//.test(photo)) {
    return { ok: false, error: "Photo must be a JPG, PNG or WEBP image." };
  }
  if (photo.length > 2_000_000) return { ok: false, error: "Photo is too large. Please choose a smaller image." };

  return {
    ok: true,
    value: { name, village, phone, aadhaar, email, age, jersey_size: jersey, role, photo },
  };
}
