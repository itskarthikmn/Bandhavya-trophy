import { waitUntil } from "@vercel/functions";
import nodemailer, { type Transporter } from "nodemailer";
import type { Player, TournamentSettings } from "../shared/types.js";

// Registration emails through a free Gmail account with an app password (same approach as the
// FreshFruits site). Optional: without GMAIL_USER and GMAIL_APP_PASSWORD the site works normally
// and simply sends no email.

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const env = (name: string) => (process.env[name] || "").trim();

export function isEmailConfigured(): boolean {
  return Boolean(env("GMAIL_USER") && env("GMAIL_APP_PASSWORD"));
}

let transporter: Transporter | null = null;
let testSink: ((mail: Mail) => void) | null = null;

/** Tests only: capture emails instead of sending them. */
export function captureEmailsForTests(sink: ((mail: Mail) => void) | null): void {
  testSink = sink;
}

async function deliver(mail: Mail, fromName: string): Promise<void> {
  if (testSink) {
    testSink(mail);
    return;
  }
  if (!isEmailConfigured()) return;
  transporter ??= nodemailer.createTransport({
    service: "gmail",
    // Google shows app passwords in groups of four; spaces are not part of the password.
    auth: { user: env("GMAIL_USER"), pass: env("GMAIL_APP_PASSWORD").replace(/\s+/g, "") },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
  await transporter.sendMail({ from: { name: fromName, address: env("GMAIL_USER") }, ...mail });
}

const esc = (value: unknown) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function siteUrl(): string {
  const host = env("SITE_URL") || env("VERCEL_PROJECT_PRODUCTION_URL");
  if (!host) return "";
  return (/^https?:\/\//.test(host) ? host : `https://${host}`).replace(/\/+$/, "");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function dates(s: TournamentSettings): string {
  const f = (iso: string) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : iso;
  };
  if (!s.start_date) return "Dates to be announced";
  return s.end_date && s.end_date !== s.start_date ? `${f(s.start_date)} – ${f(s.end_date)}` : f(s.start_date);
}

/** "You're in" email with the player number, sent once when a registration becomes paid. */
export function buildRegistrationEmail(player: Player, s: TournamentSettings): Mail {
  const event = `${s.name_en} ${player.season}`;
  const site = siteUrl();
  const statusLink = site ? `${site}/#/status/${encodeURIComponent(player.razorpay_order_id)}` : "";
  const teamsLink = site ? `${site}/#/teams` : "";
  const rows: [string, string][] = [
    ["Player number", `#${player.player_code}`],
    ["Name", player.name],
    ["Village", player.village],
    ["Playing role", player.role || "—"],
    ["Jersey size", player.jersey_size],
    ["Dates", dates(s)],
    ...(s.venue ? [["Venue", s.venue] as [string, string]] : []),
    ...(player.amount_paid ? [["Entry fee paid", `₹${player.amount_paid}`] as [string, string]] : []),
    ["Reference", player.razorpay_order_id],
  ];

  const text = [
    `Hello ${player.name},`,
    "",
    `Your registration for the ${event} is confirmed. Welcome to the tournament!`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Keep this email. Show your player number at the ground.",
    "Teams are made at the owners' auction; your squad will appear on the website.",
    ...(statusLink ? ["", `Your registration: ${statusLink}`] : []),
    ...(s.instagram_handle ? ["", `Follow ${s.instagram_handle} for updates.`] : []),
    "",
    s.organiser_en,
  ].join("\n");

  const html = `<div style="background:#fbf4e6;padding:24px 12px;font-family:Arial,Helvetica,sans-serif;color:#1c1410">
<div style="max-width:520px;margin:auto;background:#fffdf8;border:2px solid #1c1410;border-radius:16px;overflow:hidden">
  <div style="background:#ffcc1a;padding:22px 24px;border-bottom:2px solid #1c1410">
    <div style="font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#d7141a">${esc(s.organiser_en)} presents</div>
    <div style="font-size:26px;font-weight:900;text-transform:uppercase;margin-top:4px">${esc(event)}</div>
    ${s.name_kn ? `<div style="font-size:15px;font-weight:bold;margin-top:2px">${esc(s.name_kn)}</div>` : ""}
  </div>
  <div style="padding:24px">
    <div style="font-size:22px;font-weight:900">You're in, ${esc(player.name)}!</div>
    <p style="margin:8px 0 18px;line-height:1.5">Your registration is confirmed. Welcome to the tournament.</p>
    <div style="text-align:center;border:2px dashed #d7141a;border-radius:14px;padding:14px;margin-bottom:18px">
      <div style="font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#d7141a">Your player number</div>
      <div style="font-size:52px;font-weight:900;line-height:1.1">#${esc(player.player_code)}</div>
    </div>
    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px">
      ${rows.slice(1).map(([k, v]) => `<tr><td style="padding:7px 0;border-bottom:1px solid #e6d9c2;color:#5b4d42">${esc(k)}</td><td align="right" style="padding:7px 0;border-bottom:1px solid #e6d9c2;font-weight:bold">${esc(v)}</td></tr>`).join("")}
    </table>
    <p style="margin:18px 0 0;line-height:1.5;font-size:14px">Keep this email and show your player number at the ground. Teams are made at the owners' auction; your squad will appear on the website.</p>
    ${statusLink ? `<p style="margin:20px 0 0"><a href="${esc(statusLink)}" style="display:inline-block;background:#1c1410;color:#ffcc1a;text-decoration:none;font-weight:bold;padding:12px 18px;border-radius:10px">View my registration</a>${teamsLink ? ` &nbsp;<a href="${esc(teamsLink)}" style="color:#d7141a;font-weight:bold">See the teams</a>` : ""}</p>` : ""}
  </div>
  <div style="padding:14px 24px;background:#1c1410;color:#fbf4e6;font-size:12px">
    ${esc(s.organiser_en)}${s.instagram_handle ? ` · Follow ${esc(s.instagram_handle)} for updates` : ""}
  </div>
</div>
<p style="text-align:center;font-size:11px;color:#7d6e62;margin-top:12px">You received this because you registered for the ${esc(event)}.</p>
</div>`;

  return { to: player.email || "", subject: `You're in! Player #${player.player_code} · ${event}`, text, html };
}

/**
 * Sends in the background: an email problem must never fail or slow down a payment. waitUntil
 * keeps the Vercel function alive until the message has gone out.
 */
export function sendRegistrationEmail(player: Player, settings: TournamentSettings): void {
  if (!player.email || !player.player_code) return;
  waitUntil(
    (async () => deliver(buildRegistrationEmail(player, settings), settings.name_en || "Bandhavya Trophy"))().catch((err: any) => {
      console.error("[email] not sent", { player: player.id, code: err?.code, message: err?.message });
    }),
  );
}
