import { useEffect, useState, type FormEvent } from "react";
import QRCode from "qrcode";
import { Camera, CheckCircle2, Copy, CreditCard, Lock, ShieldCheck, Smartphone } from "lucide-react";
import { JERSEY_SIZES, PLAYER_ROLES, type PublicConfig } from "../../shared/types";
import { Alert, Button, Card, Input, LinkButton, PageHeader, Select, Toggle } from "../components/ui";
import { ApiError, api } from "../lib/api";
import { useSiteData } from "../lib/data";
import { rupees } from "../lib/format";
import { compressImage } from "../lib/image";
import { href } from "../lib/router";
import { openCheckout } from "../lib/razorpay";

interface Form {
  name: string; village: string; age: string; phone: string; aadhaar: string;
  jersey_size: string; role: string; photo: string; utr: string; consent: boolean;
}

const EMPTY: Form = { name: "", village: "", age: "", phone: "", aadhaar: "", jersey_size: "", role: "", photo: "", utr: "", consent: false };

type Done = { reference: string; code: string | null; status: "paid" | "awaiting_approval" | "pending_payment" };

export function RegisterPage() {
  const { config, players, refresh } = useSiteData();
  const [form, setForm] = useState<Form>(EMPTY);
  const [error, setError] = useState("");
  const [photoError, setPhotoError] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Done | null>(null);

  if (!config) return null;
  const s = config.settings;
  const mode = config.payment.mode;
  const isCurrent = config.season === config.currentSeason;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  if (!isCurrent || mode === "closed") {
    return (
      <div className="mx-auto max-w-xl">
        <PageHeader width="max-w-xl" title="Player registration" kn="ಆಟಗಾರರ ನೋಂದಣಿ" />
        <Card className="p-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-navy-50 text-navy-700"><Lock className="size-5" /></div>
          <p className="text-lg font-semibold text-ink">Registration is closed</p>
          <p className="mt-2 text-sm text-muted">
            Registration for {s.name_en} {config.currentSeason} is not open right now. Follow us for the announcement.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {s.instagram_url && <LinkButton variant="secondary" href={s.instagram_url} target="_blank" rel="noopener noreferrer">Follow {s.instagram_handle || "on Instagram"}</LinkButton>}
            <LinkButton variant="ghost" href={href("status")}>Check an existing registration</LinkButton>
          </div>
        </Card>
      </div>
    );
  }

  if (done) return <Success done={done} config={config} onAnother={() => { setDone(null); setForm(EMPTY); }} />;

  const full = players.length >= s.max_players;

  async function onPhoto(file?: File) {
    setPhotoError("");
    if (!file) return;
    try { set("photo", await compressImage(file)); } catch (e: any) { setPhotoError(e.message); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.photo) { setError("Please add a photo of the player."); return; }
    if (!form.consent) { setError("Please confirm the declaration at the bottom of the form."); return; }
    setBusy(true);
    try {
      const result = await api.register({ ...form, age: Number(form.age) });
      if (result.mode === "upi") {
        setDone({ reference: result.reference, code: null, status: "awaiting_approval" });
      } else {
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
      }
      refresh();
    } catch (err: any) {
      setError(err instanceof ApiError || err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader width="max-w-3xl"
        title="Player registration"
        kn="ಆಟಗಾರರ ನೋಂದಣಿ"
        description={`${s.name_en} ${config.season} · Entry fee ${rupees(config.payment.fee)} · ${Math.max(0, s.max_players - players.length)} places left`}
      />

      {full ? (
        <Alert tone="warn" title="All places are filled">All {s.max_players} player places for this season have been taken.</Alert>
      ) : (
        <form onSubmit={submit} className="space-y-6" noValidate>
          <Card className="p-5 sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">1. Player details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Full name" required value={form.name} onChange={(e) => set("name", e.target.value)} autoComplete="name" placeholder="As on Aadhaar" />
              <Input label="Village" required value={form.village} onChange={(e) => set("village", e.target.value)} placeholder="e.g. Managondanahalli" />
              <Input label="Mobile number" required inputMode="numeric" maxLength={10} value={form.phone} onChange={(e) => set("phone", e.target.value.replace(/\D/g, ""))} autoComplete="tel-national" placeholder="10-digit number" hint="Used only by the organisers to contact you." />
              <Input label="Aadhaar number" required inputMode="numeric" maxLength={12} value={form.aadhaar} onChange={(e) => set("aadhaar", e.target.value.replace(/\D/g, ""))} placeholder="12 digits" hint="Checked once to prevent duplicate entries. Never shown publicly." />
              <Input label="Age" required inputMode="numeric" maxLength={2} value={form.age} onChange={(e) => set("age", e.target.value.replace(/\D/g, ""))} />
              <div className="grid grid-cols-2 gap-4">
                <Select label="Jersey size" required value={form.jersey_size} onChange={(e) => set("jersey_size", e.target.value)}>
                  <option value="">Select</option>
                  {JERSEY_SIZES.map((j) => <option key={j}>{j}</option>)}
                </Select>
                <Select label="Playing role" required value={form.role} onChange={(e) => set("role", e.target.value)}>
                  <option value="">Select</option>
                  {PLAYER_ROLES.map((r) => <option key={r}>{r}</option>)}
                </Select>
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="mb-1 text-base font-semibold text-navy-900">2. Photo</h2>
            <p className="mb-4 text-sm text-muted">A clear, front-facing photo. It is used on the team sheet and player card.</p>
            <div className="flex items-center gap-4">
              {form.photo ? (
                <img src={form.photo} alt="Player photo preview" className="size-24 rounded-xl border border-line object-cover" />
              ) : (
                <div className="flex size-24 items-center justify-center rounded-xl border border-dashed border-line bg-navy-50 text-subtle"><Camera className="size-7" aria-hidden /></div>
              )}
              <div>
                <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold hover:bg-navy-50">
                  <Camera className="size-4" aria-hidden /> {form.photo ? "Change photo" : "Take or choose photo"}
                  <input type="file" accept="image/*" className="sr-only" onChange={(e) => onPhoto(e.target.files?.[0])} />
                </label>
                {photoError && <p className="mt-1.5 text-xs text-danger">{photoError}</p>}
              </div>
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="mb-4 text-base font-semibold text-navy-900">3. Payment · {rupees(config.payment.fee)}</h2>
            {mode === "razorpay" ? (
              <div className="flex items-start gap-3 rounded-lg bg-navy-50 p-4 text-sm text-navy-800">
                <CreditCard className="mt-0.5 size-5 shrink-0" aria-hidden />
                <p>
                  Pay securely with UPI, card or net banking. Your player number is confirmed as soon as the payment succeeds.
                </p>
              </div>
            ) : (
              <UpiPayment config={config} utr={form.utr} onUtr={(v) => set("utr", v)} />
            )}
          </Card>

          <Card className="p-5 sm:p-6">
            <Toggle
              checked={form.consent}
              onChange={(v) => set("consent", v)}
              label="I confirm these details are correct"
              hint="My phone and Aadhaar number are used only by the organisers to verify my registration for this tournament."
            />
          </Card>

          {error && <Alert>{error}</Alert>}

          <Button type="submit" size="lg" variant={mode === "razorpay" ? "gold" : "primary"} loading={busy} className="w-full">
            {mode === "razorpay" ? `Continue to pay ${rupees(config.payment.fee)}` : "Submit registration"}
          </Button>
          <p className="flex items-center justify-center gap-1.5 text-xs text-subtle">
            <ShieldCheck className="size-3.5" aria-hidden /> Your Aadhaar and phone number are never shown on this website.
          </p>
        </form>
      )}
    </div>
  );
}

function UpiPayment({ config, utr, onUtr }: { config: PublicConfig; utr: string; onUtr: (v: string) => void }) {
  const { upiId, upiPayee, fee } = config.payment;
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const note = `${config.settings.name_en} ${config.season} registration`;
  const link = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiPayee)}&am=${fee}&cu=INR&tn=${encodeURIComponent(note)}`;

  useEffect(() => {
    QRCode.toDataURL(link, { width: 240, margin: 1, color: { dark: "#0b1f3a" } }).then(setQr).catch(() => setQr(""));
  }, [link]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        {qr && <img src={qr} alt={`UPI QR code to pay ${rupees(fee)} to ${upiPayee}`} className="size-44 rounded-lg border border-line" />}
        <div className="space-y-3 text-sm">
          <p className="text-muted">Scan with any UPI app (PhonePe, Google Pay, Paytm, BHIM) or pay to:</p>
          <div className="flex items-center gap-2">
            <code className="rounded-md bg-navy-50 px-2.5 py-1.5 font-semibold text-navy-900">{upiId}</code>
            <Button
              type="button" size="sm" variant="secondary"
              onClick={() => { navigator.clipboard?.writeText(upiId); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
            >
              <Copy className="size-3.5" /> {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <p className="text-muted">Name: <span className="font-semibold text-ink">{upiPayee}</span> · Amount: <span className="font-semibold text-ink">{rupees(fee)}</span></p>
          <LinkButton href={link} variant="secondary" className="sm:hidden"><Smartphone className="size-4" /> Open UPI app</LinkButton>
        </div>
      </div>
      <Input
        label="UPI transaction ID (UTR)"
        required
        inputMode="numeric"
        maxLength={12}
        value={utr}
        onChange={(e) => onUtr(e.target.value.replace(/\D/g, ""))}
        placeholder="12-digit number from your payment app"
        hint="After paying, open the payment in your UPI app and copy the 12-digit UTR / UPI reference number. The organisers check it before confirming your place."
      />
    </div>
  );
}

function Success({ done, config, onAnother }: { done: Done; config: PublicConfig; onAnother: () => void }) {
  const paid = done.status === "paid";
  return (
    <div className="mx-auto max-w-xl">
      <Card className="p-8 text-center">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-success-bg text-success"><CheckCircle2 className="size-7" /></div>
        <h1 className="text-xl font-bold text-navy-900">{paid ? "Registration confirmed" : "Registration received"}</h1>
        {paid && done.code ? (
          <p className="mt-2 text-muted">Your player number is <span className="text-2xl font-bold text-gold-700">#{done.code}</span></p>
        ) : (
          <p className="mt-2 text-sm text-muted">
            {done.status === "awaiting_approval"
              ? "The organisers will check your UPI payment and confirm your place, usually within a day."
              : "We are confirming your payment. This usually takes a minute."}
          </p>
        )}
        <div className="mt-5 rounded-lg bg-navy-50 px-4 py-3 text-sm">
          <p className="text-subtle">Your reference number</p>
          <p className="font-mono text-base font-semibold text-navy-900">{done.reference}</p>
          <p className="mt-1 text-xs text-subtle">Save this (take a screenshot) to check your status later.</p>
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <LinkButton href={href(`status/${encodeURIComponent(done.reference)}`)} variant="primary">Check status</LinkButton>
          <Button variant="secondary" onClick={onAnother}>Register another player</Button>
        </div>
        <p className="mt-4 text-xs text-subtle">{config.settings.name_en} {config.season} · {config.settings.organiser_en}</p>
      </Card>
    </div>
  );
}
