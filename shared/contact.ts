import type { TournamentSettings } from "./types.js";

/**
 * Organiser contact details shown on the Contact, Terms, Refund and Privacy pages
 * (Razorpay checks these before activating live payments). Editable in
 * Admin → Season settings; these are used until a season sets its own.
 */
export const CONTACT_DEFAULTS = {
  contact_name: "MCC Juniors, Managondanahalli",
  contact_phone: "8088810027",
  contact_email: "managondanahalliboys@gmail.com",
  contact_address: "Managondanahalli, Devanahalli Taluk, Bengaluru Rural District, Karnataka, India",
};

export type Contact = typeof CONTACT_DEFAULTS;

export function contactOf(s?: Partial<TournamentSettings> | null): Contact {
  return {
    contact_name: s?.contact_name || s?.organiser_en || CONTACT_DEFAULTS.contact_name,
    contact_phone: s?.contact_phone || CONTACT_DEFAULTS.contact_phone,
    contact_email: s?.contact_email || CONTACT_DEFAULTS.contact_email,
    contact_address: s?.contact_address || CONTACT_DEFAULTS.contact_address,
  };
}
