import type { TournamentSettings } from "../../shared/types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return iso || "";
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

export function formatDateRange(s: TournamentSettings): string {
  if (!s.start_date) return "Dates to be announced";
  if (!s.end_date || s.end_date === s.start_date) return formatDate(s.start_date);
  const a = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.start_date);
  const b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.end_date);
  if (a && b && a[1] === b[1] && a[2] === b[2]) return `${Number(a[3])}–${Number(b[3])} ${MONTHS[Number(a[2]) - 1]} ${a[1]}`;
  return `${formatDate(s.start_date)} – ${formatDate(s.end_date)}`;
}

export function rupees(n: number): string {
  return `₹${n.toLocaleString("en-IN")}`;
}

export function dayLabel(day: string): string {
  const n = /^day(\d+)$/.exec(day);
  return n ? `Day ${n[1]}` : day;
}

export function initials(name: string, max = 3): string {
  const words = name.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words.slice(0, max).map((w) => w[0]).join("").toUpperCase();
}

export function code(c: string | null | undefined): string {
  return c ? `#${c}` : "—";
}
