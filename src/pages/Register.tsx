import { useState, type FormEvent, type ReactNode } from "react";
import { BadgeCheck, Camera, CheckCircle2, Clock, CreditCard, Landmark, Lock, ShieldCheck, Shirt, Smartphone, Trophy, Wallet } from "lucide-react";
import { isValidAadhaar } from "../../shared/aadhaar";
import { JERSEY_SIZES, PLAYER_ROLES, type PublicConfig } from "../../shared/types";
import { Alert, Button, Card, Input, LinkButton, PageHeader, Select, Toggle } from "../components/ui";
import { ApiError, api } from "../lib/api";
import { useSiteData } from "../lib/data";
import { formatDateRange, rupees } from "../lib/format";
import { compressImage } from "../lib/image";
import { href } from "../lib/router";
import { openCheckout } from "../lib/razorpay";

interface Form {
  name: string; village: string; age: string; phone: string; aadhaar: string; email: string;
  jersey_size: string; role: string; photo: string; consent: boolean;
}

const EMPTY: Form = { name: "", village: "", age: "", phone: "", aadhaar: "", email: "", jersey_size: "", role: "", photo: "", consent: false };

type Done = { reference: string; code: string | null; status: "paid" | "pending_payment" };
type Errors = Partial<Record<keyof Form, string>>;

/** Same rules as the server (server/validation.ts), checked up front so every problem shows at once. */
function validate(f: Form): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = "Enter the player's full name.";
  if (f.village.trim().length < 2) e.village = "Enter the player's village.";
  if (!/^[6-9]\d{9}$/.test(f.phone)) e.phone = "Enter a valid 10-digit mobile number.";
  if (!/^\d{12}$/.test(f.aadhaar)) e.aadhaar = "Aadhaar number must be exactly 12 digits.";
  else if (!isValidAadhaar(f.aadhaar)) e.aadhaar = "This Aadhaar number isn't valid. Please check it against the card.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Enter a valid email address.";
  const age = Number(f.age);
  if (!Number.isInteger(age) || age < 8 || age > 70) e.age = "Enter a valid age (8–70).";
  if (!f.jersey_size) e.jersey_size = "Choose a size.";
  if (!f.role) e.role = "Choose a role.";
  if (!f.photo) e.photo = "Add a clear photo of the player.";
  if (!f.consent) e.consent = "Please tick to confirm your details.";
  return e;
}

function Step({ n, title, kn, children }: { n: number; title: string; kn: string; children: ReactNode }) {
  return (
    <Card className="shadow-print-sm overflow-hidden !border-2 !border-ink">
      <div className="flex items-center gap-3 border-b-2 border-ink bg-sun-400 px-5 py-3 sm:px-6">
        <span className="font-poster flex size-9 items-center justify-center rounded-full border-2 border-ink bg-[#fffdf8] text-xl text-brand-600">{n}</span>
        <div>
          <h2 className="font-poster text-xl leading-none uppercase text-ink">{title}</h2>
          <p className="font-kn text-xs font-bold text-brand-700">{kn}</p>
        </div>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </Card>
  );
}

export function RegisterPage() {
  const { config, players, refresh } = useSiteData();
  const [form, setForm] = useState<Form>(EMPTY);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  if (!config) return null;
  const s = config.settings;
  const isCurrent = config.season === config.currentSeason;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => (e[k] ? { ...e, [k]: undefined } : e));
  };

  if (!isCurrent || config.payment.mode !== "razorpay") {
    const soon = isCurrent && config.payment.closedReason === "payments_not_ready";
    return (
      <div className="mx-auto max-w-xl">
        <PageHeader width="max-w-xl" title="Player registration" kn="ಆಟಗಾರರ ನೋಂದಣಿ" />
        <Card className="shadow-print !border-2 !border-ink p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full border-2 border-ink bg-sun-400 text-ink">{soon ? <Clock className="size-6" /> : <Lock className="size-6" />}</div>
          <p className="font-poster text-3xl uppercase text-ink">{soon ? "Registration opens soon" : "Registration is closed"}</p>
          <p className="mt-2 text-sm text-muted">
            {soon
              ? `Online registration with payment for ${s.name_en} ${config.currentSeason} is being set up. Please check back shortly.`
              : `Registration for ${s.name_en} ${config.currentSeason} is not open right now. Follow us for the announcement.`}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {s.instagram_url && <LinkButton variant="primary" href={s.instagram_url} target="_blank" rel="noopener noreferrer">Follow {s.instagram_handle || "on Instagram"}</LinkButton>}
            <LinkButton variant="secondary" href={href("status")}>Check an existing registration</LinkButton>
          </div>
        </Card>
      </div>
    );
  }

  if (done) return <Success done={done} config={config} onAnother={() => { setDone(null); setForm(EMPTY); }} />;

  const left = Math.max(0, s.max_players - players.length);
  const full = left === 0;

  async function onPhoto(file?: File) {
    setPhotoError("");
    if (!file) return;
    try { set("photo", await compressImage(file)); } catch (e: any) { setPhotoError(e.message); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      setError(`Please fix ${Object.keys(found).length === 1 ? "the highlighted field" : `the ${Object.keys(found).length} highlighted fields`} above.`);
      // Bring the first problem into view (the form is long on phones).
      requestAnimationFrame(() => {
        const el = document.querySelector<HTMLElement>("[aria-invalid=true], [data-invalid=true]");
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
        el?.focus({ preventScroll: true });
      });
      return;
    }
    setBusy(true);
    try {
      const result = await api.register({ ...form, email: form.email.trim(), age: Number(form.age) });
      try {
        const paid = await openCheckout({ ...result, logo: s.logo_url });
        const status = await api.verifyPayment(paid);
        setDone({ reference: result.reference, code: status.player_code, status: status.status === "paid" ? "paid" : "pending_payment" });
      } catch (err: any) {
        if (err.message === "dismissed") {
          setError("Payment was not completed. Your details are saved — press the button again to pay.");
        } else {
          throw err;
        }
      }
      refresh();
    } catch (err: any) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Player registration"
        kn="ಆಟಗಾರರ ನೋಂದಣಿ"
        eyebrow={`${s.name_en} ${config.season} · Registration open`}
        description="Fill in your details, pay the entry fee online, and get your official player number instantly."
      />

      {full ? (
        <div className="mx-auto max-w-xl"><Alert tone="warn" title="All places are filled">All {s.max_players} player places for this season have been taken.</Alert></div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
          <form onSubmit={submit} className="space-y-5" noValidate>
            <Step n={1} title="Player details" kn="ಆಟಗಾರರ ವಿವರ">
              <div className="grid gap-4 sm:grid-cols-2">
                <Input label="Full name" required error={errors.name} value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" placeholder="As on Aadhaar" />
                <Input label="Village" required error={errors.village} value={form.village} onChange={(e) => set("village", e.target.value)} placeholder="e.g. Managondanahalli" />
                <Input label="Mobile number" required error={errors.phone} type="tel" inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} autoComplete="tel-national" placeholder="10-digit number" hint="Used only by the organisers to contact you." />
                <Input label="Aadhaar number" required error={errors.aadhaar} inputMode="numeric" maxLength={12} value={form.aadhaar} onChange={(e) => set("aadhaar", e.target.value.replace(/\D/g, ""))} placeholder="12 digits" hint="Checked once to prevent duplicate entries. Never shown publicly." />
                <Input label="Email" required error={errors.email} type="email" inputMode="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="you@gmail.com" hint="Your confirmation and player number are emailed here." />
                <Input label="Age" required error={errors.age} inputMode="numeric" maxLength={2} value={form.age} onChange={(e) => set("age", e.target.value.replace(/\D/g, ""))} />
                <div className="grid grid-cols-2 gap-4">
                  <Select label="Jersey size" required error={errors.jersey_size} value={form.jersey_size} onChange={(e) => set("jersey_size", e.target.value)}>
                    <option value="">Select</option>
                    {JERSEY_SIZES.map((j) => <option key={j}>{j}</option>)}
                  </Select>
                  <Select label="Playing role" required error={errors.role} value={form.role} onChange={(e) => set("role", e.target.value)}>
                    <option value="">Select</option>
                    {PLAYER_ROLES.map((r) => <option key={r}>{r}</option>)}
                  </Select>
                </div>
              </div>
            </Step>

            <Step n={2} title="Player photo" kn="ಭಾವಚಿತ್ರ">
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                {form.photo ? (
                  <img src={form.photo} alt="Player photo preview" className="size-28 rounded-2xl border-4 border-white object-cover shadow-md ring-2 ring-brand-600" />
                ) : (
                  <div data-invalid={errors.photo ? true : undefined} tabIndex={-1} className={`flex size-28 items-center justify-center rounded-2xl border-2 border-dashed bg-navy-50 text-subtle ${errors.photo ? "border-danger" : "border-navy-100"}`}><Camera className="size-8" aria-hidden /></div>
                )}
                <div>
                  <p className="mb-3 text-sm text-muted">A clear, front-facing photo. It appears on your player card and team sheet.</p>
                  <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-ink px-4 text-sm font-semibold text-white hover:bg-navy-800">
                    <Camera className="size-4" aria-hidden /> {form.photo ? "Change photo" : "Take or choose photo"}
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
                  </label>
                  {(photoError || errors.photo) && <p className="mt-1.5 text-xs text-danger">{photoError || errors.photo}</p>}
                </div>
              </div>
            </Step>

            <Step n={3} title={`Pay ${rupees(config.payment.fee)} online`} kn="ಆನ್‌ಲೈನ್ ಪಾವತಿ">
              <div className="rounded-xl border border-line bg-gradient-to-br from-white to-navy-50 p-4">
                <p className="flex items-center gap-2 text-sm font-semibold text-ink"><ShieldCheck className="size-4 text-success" aria-hidden /> Secure payment by Razorpay</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-ink">
                  {[[Smartphone, "UPI · PhonePe · Google Pay · Paytm"], [CreditCard, "Debit / credit card"], [Landmark, "Net banking"], [Wallet, "Wallets"]].map(([Icon, label]) => {
                    const I = Icon as typeof Smartphone;
                    return <span key={label as string} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5"><I className="size-3.5 text-brand-600" aria-hidden />{label as string}</span>;
                  })}
                </div>
                <p className="mt-3 text-xs text-muted">Your player number is given automatically as soon as the payment succeeds. No screenshots or manual checks needed.</p>
              </div>
              <div className="mt-4" data-invalid={errors.consent ? true : undefined} tabIndex={-1}>
                <Toggle
                  checked={form.consent}
                  onChange={(v) => set("consent", v)}
                  label="I confirm these details are correct"
                  hint="My phone and Aadhaar number are used only by the organisers to verify my registration for this tournament. The entry fee is not refundable once my place is confirmed."
                />
                <p className="mt-1.5 pl-7 text-xs text-muted">
                  By paying you agree to the <a href={href("terms")} target="_blank" rel="noopener" className="font-semibold text-ink underline underline-offset-2">terms</a>,{" "}
                  <a href={href("refunds")} target="_blank" rel="noopener" className="font-semibold text-ink underline underline-offset-2">refund policy</a> and{" "}
                  <a href={href("privacy")} target="_blank" rel="noopener" className="font-semibold text-ink underline underline-offset-2">privacy policy</a>.
                </p>
                {errors.consent && <p className="mt-1.5 pl-7 text-xs text-danger">{errors.consent}</p>}
              </div>
            </Step>

            {error && <Alert>{error}</Alert>}

            <Button type="submit" size="lg" variant="gold" loading={busy} className="font-display h-14 w-full text-base uppercase tracking-wide shadow-lg">
              <Lock className="size-4" /> Pay {rupees(config.payment.fee)} & register
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-subtle">
              <ShieldCheck className="size-3.5" aria-hidden /> Your Aadhaar and phone number are never shown on this website.
            </p>
          </form>

          <aside className="lg:sticky lg:top-24">
            <div className="ticket overflow-hidden">
              <div className="p-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">Entry fee</p>
                <p className="font-poster mt-1 text-6xl text-ink">{rupees(config.payment.fee)}</p>
                <p className="mt-1 text-sm text-muted">per player · {s.name_en} {config.season}</p>
              </div>
              <div className="border-t border-line px-5 py-4">
                <div className="flex items-center justify-between text-sm"><span className="text-muted">Places left</span><span className="font-bold text-ink">{left} / {s.max_players}</span></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-soft">
                  <div className="h-full rounded-full bg-brand-600" style={{ width: `${Math.min(100, (players.length / Math.max(1, s.max_players)) * 100)}%` }} />
                </div>
              </div>
              <ul className="space-y-3 border-t border-line px-5 py-4 text-sm">
                <li className="flex gap-2.5"><BadgeCheck className="size-4 shrink-0 text-brand-600" aria-hidden />Official player number on payment</li>
                <li className="flex gap-2.5"><Shirt className="size-4 shrink-0 text-brand-600" aria-hidden />Team jersey in your size</li>
                <li className="flex gap-2.5"><Trophy className="size-4 shrink-0 text-brand-600" aria-hidden />Play for one of {s.team_count} franchise teams</li>
                <li className="flex gap-2.5"><Clock className="size-4 shrink-0 text-brand-600" aria-hidden />{formatDateRange(s)}</li>
              </ul>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

function Success({ done, config, onAnother }: { done: Done; config: PublicConfig; onAnother: () => void }) {
  const paid = done.status === "paid";
  return (
    <div className="mx-auto max-w-xl pt-4">
      <Card className="overflow-hidden text-center">
        <div className="bg-hero border-b border-line px-8 py-8">
          <div className="mx-auto mb-3 flex size-16 items-center justify-center rounded-full bg-success text-white shadow-lg"><CheckCircle2 className="size-8" /></div>
          <h1 className="font-display text-2xl font-extrabold">{paid ? "You're in!" : "Payment received"}</h1>
          <p className="font-kn text-sm text-brand-600">{paid ? "ನೋಂದಣಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ" : "ಪಾವತಿ ಸ್ವೀಕರಿಸಲಾಗಿದೆ"}</p>
          {paid && done.code ? (
            <div className="mx-auto mt-5 w-fit rounded-2xl border-2 border-brand-600 bg-white px-8 py-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">Your player number</p>
              <p className="font-display text-6xl font-black text-ink">#{done.code}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-muted">We are confirming your payment with the bank. This usually takes a minute — check your status below.</p>
          )}
        </div>
        <div className="p-6">
          <div className="rounded-lg bg-navy-50 px-4 py-3 text-sm">
            <p className="text-subtle">Payment reference</p>
            <p className="font-mono text-base font-semibold text-ink">{done.reference}</p>
            <p className="mt-1 text-xs text-subtle">Take a screenshot of this page for your records.</p>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <LinkButton href={href(`status/${encodeURIComponent(done.reference)}`)} variant="primary">Check status</LinkButton>
            <Button variant="secondary" onClick={onAnother}>Register another player</Button>
          </div>
          <p className="mt-4 text-xs text-subtle">{config.settings.name_en} {config.season} · {config.settings.organiser_en}</p>
        </div>
      </Card>
    </div>
  );
}
