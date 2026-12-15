import type { ReactNode } from "react";
import { Instagram, Mail, MapPin, Phone } from "lucide-react";
import { contactOf } from "../../shared/contact";
import { formatDateRange, rupees } from "../lib/format";
import { useSiteData } from "../lib/data";
import { href } from "../lib/router";
import { Card, PageHeader } from "../components/ui";

export type PolicyKind = "contact" | "terms" | "refunds" | "privacy";

export const POLICY_TITLES: Record<PolicyKind, string> = {
  contact: "Contact us",
  terms: "Terms & conditions",
  refunds: "Refund & cancellation policy",
  privacy: "Privacy policy",
};

const UPDATED = "15 December 2026";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      <div className="space-y-3 text-[15px] leading-relaxed text-ink-soft">{children}</div>
    </section>
  );
}

function List({ items }: { items: ReactNode[] }) {
  return <ul className="list-disc space-y-1.5 pl-5">{items.map((x, i) => <li key={i}>{x}</li>)}</ul>;
}

export function PolicyPage({ kind }: { kind: PolicyKind }) {
  const { config } = useSiteData();
  if (!config) return null;
  const s = config.settings;
  const c = contactOf(s);
  const event = `${s.name_en || "Bandhavya Trophy"} ${config.season}`;
  const fee = s.entry_fee ? rupees(s.entry_fee) : "the entry fee shown on the registration page";
  const mail = <a href={`mailto:${c.contact_email}`} className="font-semibold text-brand-600 underline underline-offset-2">{c.contact_email}</a>;
  const tel = <a href={`tel:+91${c.contact_phone.replace(/\D/g, "").slice(-10)}`} className="font-semibold text-brand-600 underline underline-offset-2">+91 {c.contact_phone}</a>;
  const link = (path: string, text: string) => <a href={href(path)} className="font-semibold text-brand-600 underline underline-offset-2">{text}</a>;

  let body: ReactNode;
  switch (kind) {
    case "contact":
      body = (
        <>
          <p className="text-[15px] leading-relaxed text-ink-soft">
            The {s.name_en || "Bandhavya Trophy"} is organised by <strong className="text-ink">{c.contact_name}</strong>. For questions about registration, payments, refunds or the tournament, reach us here. We usually reply within 1–2 days.
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            <li className="flex gap-3 rounded-xl border border-line bg-white p-4"><Phone className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden /><div><p className="text-xs font-semibold uppercase tracking-wide text-muted">Phone / WhatsApp</p>{tel}</div></li>
            <li className="flex gap-3 rounded-xl border border-line bg-white p-4"><Mail className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden /><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Email</p><span className="break-all">{mail}</span></div></li>
            <li className="flex gap-3 rounded-xl border border-line bg-white p-4 sm:col-span-2"><MapPin className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden /><div><p className="text-xs font-semibold uppercase tracking-wide text-muted">Address</p><p className="text-ink">{c.contact_address}</p></div></li>
            {s.instagram_url && (
              <li className="flex gap-3 rounded-xl border border-line bg-white p-4 sm:col-span-2"><Instagram className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden /><div><p className="text-xs font-semibold uppercase tracking-wide text-muted">Updates</p><a href={s.instagram_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-600 underline underline-offset-2">{s.instagram_handle || "Instagram"}</a></div></li>
            )}
          </ul>
          <p className="text-sm text-muted">
            For a payment question, please include your registration reference (it starts with <code>order_</code> and is on your confirmation email and {link("status", "status page")}).
          </p>
        </>
      );
      break;

    case "terms":
      body = (
        <>
          <p className="text-[15px] leading-relaxed text-ink-soft">
            These terms apply to anyone who uses this website or registers as a player for the {event}, a local cricket tournament organised by {c.contact_name} ("the organisers", "we"). By registering you agree to them.
          </p>
          <Section title="1. Registration">
            <List items={[
              "Each player may register only once per season, with their own mobile number and Aadhaar number.",
              "You must give correct details and a clear photo of your face. Registrations with false or someone else's details may be cancelled without a refund.",
              `The entry fee for this season is ${fee}, paid online through Razorpay. Your place is confirmed and your player number is given only when the payment succeeds.`,
              "Places are limited. A payment in progress holds a place for 15 minutes; after that the place is released.",
              "If you are under 18, a parent or guardian must agree to your registration.",
            ]} />
          </Section>
          <Section title="2. Teams and the auction">
            <List items={[
              "Confirmed players are picked into teams at the owners' auction. Registration does not guarantee a place in a particular team or a minimum number of matches.",
              "Jerseys, where provided, are handed out at the ground. Nothing is shipped or delivered.",
            ]} />
          </Section>
          <Section title="3. The tournament">
            <List items={[
              <>The tournament is planned for {formatDateRange(s)}{s.venue ? ` at ${s.venue}` : ""}. Dates, venue, format and schedule may change because of weather, ground availability or other reasons, and will be announced on this website and {s.instagram_handle || "our Instagram"}.</>,
              "Players must follow the rules of play and the decisions of the umpires and organisers. The organisers' decision is final in any dispute.",
              "Misconduct, abuse, playing under the influence of alcohol or drugs, or fielding an unregistered player can lead to disqualification without a refund.",
              "Cricket is a physical sport. You take part at your own risk and confirm you are fit to play. The organisers are not responsible for injury, loss or damage to personal belongings, beyond what the law requires.",
              "Matches may be photographed, filmed, scored online and live-streamed. By playing you agree that your name, photo and match performances may appear on this website, the live stream and our social media.",
            ]} />
          </Section>
          <Section title="4. Payments and refunds">
            <p>Payments are processed securely by Razorpay. Refunds follow our {link("refunds", "refund & cancellation policy")}.</p>
          </Section>
          <Section title="5. Your information">
            <p>How we collect and use your details is explained in our {link("privacy", "privacy policy")}.</p>
          </Section>
          <Section title="6. Changes and law">
            <p>We may update these terms; the date at the top shows the latest version. These terms are governed by the laws of India, and any dispute is subject to the courts of Bengaluru, Karnataka.</p>
          </Section>
          <Section title="7. Contact">
            <p>{c.contact_name} · {tel} · {mail}</p>
          </Section>
        </>
      );
      break;

    case "refunds":
      body = (
        <>
          <p className="text-[15px] leading-relaxed text-ink-soft">
            This policy covers the player entry fee ({fee}) for the {event}. It is paid online through Razorpay. No physical goods are sold or shipped through this website.
          </p>
          <Section title="When you get a full refund">
            <List items={[
              "The organisers cancel the tournament and do not reschedule it.",
              "You were charged but your registration was not confirmed (for example, the season was already full, or a technical problem stopped your player number being issued).",
              "You were charged more than once for the same registration. The extra payment is refunded.",
              "The organisers cancel your registration for a reason that is not your fault.",
            ]} />
          </Section>
          <Section title="When the fee is not refunded">
            <List items={[
              "You change your mind or can't play after your place is confirmed. Places are limited and teams are planned around the confirmed players.",
              "The tournament is postponed or rescheduled (for example because of rain). Your registration moves to the new dates.",
              "Your registration is cancelled because you gave false details, registered twice, or broke the tournament rules.",
            ]} />
          </Section>
          <Section title="How to ask for a refund">
            <p>
              Contact us at {tel} or {mail} within 7 days of the payment (or of the cancellation announcement), with your name, mobile number and registration reference (starts with <code>order_</code>).
            </p>
            <p>
              Approved refunds are made through Razorpay to the same account, card or UPI ID you paid from, within 5–7 working days of approval. Your bank may take a few more days to show it.
            </p>
          </Section>
          <Section title="Cancelling a registration">
            <p>
              A registration can't be cancelled from the website. If you started a payment but didn't finish it, nothing was charged and you don't need to do anything. The held place is released after 15 minutes.
            </p>
          </Section>
        </>
      );
      break;

    case "privacy":
      body = (
        <>
          <p className="text-[15px] leading-relaxed text-ink-soft">
            This policy explains what information {c.contact_name} collects through this website, why, and how it is protected.
          </p>
          <Section title="What we collect">
            <List items={[
              "When you register: your name, age, village or town, mobile number, email address, Aadhaar number, playing role, jersey size and photo.",
              "When you pay: the Razorpay order and payment reference, amount and time. Your card, bank or UPI details are handled by Razorpay. We never see or store them.",
              "Basic technical logs (such as errors) needed to keep the website working. We don't use advertising or tracking cookies.",
            ]} />
          </Section>
          <Section title="Why we use it">
            <List items={[
              "To confirm your registration, issue your player number and email your confirmation.",
              "To check that each player registers only once (mobile and Aadhaar numbers).",
              "To contact you about the tournament, payments or refunds.",
              "To run the auction, teams, fixtures and results.",
            ]} />
          </Section>
          <Section title="What is public">
            <p>
              Your name, village, age, playing role, photo, player number, team and match performances may appear on this website, the live stream and our social media. Your <strong className="text-ink">mobile number, email, Aadhaar number and payment details are never shown publicly</strong>; only the organisers can see them.
            </p>
          </Section>
          <Section title="Who we share it with">
            <p>
              We don't sell or rent your information. It is stored with our service providers only to run this website: Supabase (database and photos), Vercel (website hosting), Razorpay (payments) and Google Gmail (confirmation emails). We may share information if the law requires it.
            </p>
          </Section>
          <Section title="How long we keep it">
            <p>
              Registration details are kept for the season and as season history. You can ask us to delete your mobile number, email, Aadhaar number and photo once the season is over. Payment records may be kept as long as the law requires.
            </p>
          </Section>
          <Section title="Your choices">
            <p>
              To see, correct or delete your information, contact us at {tel} or {mail}. We may ask you to confirm who you are first.
            </p>
          </Section>
          <Section title="Security">
            <p>
              The website uses HTTPS, the database can be reached only by our server, and the organisers' panel is password-protected. No system is perfectly secure, but we take reasonable care to protect your information.
            </p>
          </Section>
        </>
      );
      break;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title={POLICY_TITLES[kind]} width="max-w-3xl" description={<>{s.name_en || "Bandhavya Trophy"} · {c.contact_name}<br /><span className="text-xs">Last updated {UPDATED}</span></>} />
      <Card className="space-y-7 p-5 sm:p-8">{body}</Card>
      <nav aria-label="Policies" className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
        {(Object.keys(POLICY_TITLES) as PolicyKind[]).filter((k) => k !== kind).map((k) => (
          <a key={k} href={href(k)} className="font-semibold text-ink underline decoration-line underline-offset-4 hover:text-brand-600">{POLICY_TITLES[k]}</a>
        ))}
      </nav>
    </div>
  );
}
