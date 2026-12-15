import { CheckCircle2, CircleAlert, XCircle } from "lucide-react";
import type { ReactNode } from "react";
import { Card, LinkButton, SectionTitle, Stat } from "../../components/ui";
import { rupees } from "../../lib/format";
import { href } from "../../lib/router";
import { useAdmin } from "./context";

function Check({ ok, warn, label, detail }: { ok: boolean; warn?: boolean; label: string; detail: ReactNode }) {
  const icon = ok ? <CheckCircle2 className="size-5 text-success" /> : warn ? <CircleAlert className="size-5 text-warn" /> : <XCircle className="size-5 text-danger" />;
  return (
    <li className="flex items-start gap-3 py-3">
      <span className="mt-0.5 shrink-0" aria-hidden>{icon}</span>
      <div>
        <p className="text-sm font-semibold text-ink">{label}</p>
        <p className="text-sm text-muted">{detail}</p>
      </div>
    </li>
  );
}

export function Overview() {
  const { status, config, players, season } = useAdmin();
  if (!status || !config) return null;
  const s = config.settings;
  const isCurrent = season === config.currentSeason;
  const modeText = status.paymentMode === "razorpay"
    ? "Open — players pay online with Razorpay and get their player number instantly."
    : !s.registration_open
      ? "Closed. Turn on “Registration open” in Season settings."
      : "Waiting for Razorpay: registration is switched on, but players can't pay until the Razorpay keys are added in Vercel.";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Confirmed players" value={`${status.counts.paid} / ${s.max_players}`} />
        <Stat label="Places left" value={Math.max(0, s.max_players - status.counts.paid)} />
        <Stat label="Unfinished payments" value={status.counts.pendingPayment} />
        <Stat label="Fees collected" value={rupees(status.collected)} />
      </div>

      {status.counts.awaiting > 0 && isCurrent && (
        <Card className="flex flex-col gap-3 border-gold-500 bg-gold-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm font-medium text-navy-900">{status.counts.awaiting} older manual-UPI registration{status.counts.awaiting > 1 ? "s are" : " is"} still waiting for a decision.</p>
          <LinkButton href={href("admin/players")} variant="primary">Review now</LinkButton>
        </Card>
      )}

      <Card className="p-5">
        <SectionTitle>System check</SectionTitle>
        <ul className="divide-y divide-line">
          <Check ok={status.backend === "supabase" && status.database.ok} warn={status.backend === "demo"} label="Database"
            detail={status.backend === "demo" ? "Running on demo data. Set SUPABASE_URL and SUPABASE_SERVICE_KEY to use the real database." : status.database.message} />
          <Check ok={status.schemaVersion.ok} label="Database tables" detail={status.schemaVersion.message} />
          <Check ok={status.razorpay.keys} warn={!status.razorpay.keys} label="Razorpay keys"
            detail={status.razorpay.keys ? "RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set." : "Not set. Players can't register until you add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel."} />
          <Check ok={status.razorpay.webhook} warn={!status.razorpay.webhook} label="Razorpay webhook"
            detail={status.razorpay.webhook ? "Webhook secret is set (confirms payments even if a player closes the page)." : "Optional but recommended with Razorpay: set RAZORPAY_WEBHOOK_SECRET."} />
          <Check ok={status.paymentMode === "razorpay"} warn label="Registration" detail={modeText} />
          <Check ok={status.email.configured && status.email.column} warn={!status.email.configured || !status.email.column} label="Confirmation emails"
            detail={!status.email.column ? "Run supabase/migrations/003_player_email.sql in Supabase so player emails can be saved."
              : status.email.configured ? "Gmail is set up. Each confirmed player gets an email with their player number."
              : "Not set. Add GMAIL_USER and GMAIL_APP_PASSWORD in Vercel to email players when they're confirmed."} />
        </ul>
      </Card>

      <Card className="p-5">
        <SectionTitle>Latest registrations</SectionTitle>
        {players.length === 0 ? <p className="text-sm text-muted">None yet for {season}.</p> : (
          <ul className="divide-y divide-line text-sm">
            {[...players].reverse().slice(0, 6).map((p) => (
              <li key={p.id} className="flex items-center justify-between py-2">
                <span className="font-medium text-ink">{p.name} <span className="font-normal text-subtle">· {p.village}</span></span>
                <span className="text-xs text-muted">{p.payment_status.replace("_", " ")}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
