import { useEffect, useState, type FormEvent } from "react";
import { Search } from "lucide-react";
import type { RegistrationStatus } from "../../shared/types";
import { Alert, Badge, Button, Card, Input, PageHeader } from "../components/ui";
import { api } from "../lib/api";
import { navigate } from "../lib/router";

const LABELS: Record<string, { text: string; tone: "success" | "warn" | "danger" | "neutral"; help: string }> = {
  paid: { text: "Confirmed", tone: "success", help: "Your place is confirmed. See you at the ground!" },
  awaiting_approval: { text: "Waiting for approval", tone: "warn", help: "The organisers are checking your payment." },
  pending_payment: { text: "Payment not completed", tone: "warn", help: "Your online payment did not finish. Register again with the same phone number to retry." },
  rejected: { text: "Not approved", tone: "danger", help: "Your payment couldn't be verified. Please contact the organisers." },
  failed: { text: "Payment failed", tone: "danger", help: "Please register again or contact the organisers." },
  not_found: { text: "Not found", tone: "neutral", help: "No registration has this reference number. Check it and try again." },
};

export function StatusPage({ reference }: { reference?: string }) {
  const [value, setValue] = useState(reference || "");
  const [result, setResult] = useState<RegistrationStatus | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function lookup(ref: string) {
    setBusy(true);
    setError("");
    try { setResult(await api.registrationStatus(ref.trim())); } catch (e: any) { setError(e.message); } finally { setBusy(false); }
  }

  useEffect(() => { if (reference) lookup(reference); }, [reference]);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (value.trim()) navigate(`status/${encodeURIComponent(value.trim())}`);
  }

  const label = result ? LABELS[result.status] || LABELS.not_found : null;

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader width="max-w-xl" title="Check registration" kn="ನೋಂದಣಿ ಸ್ಥಿತಿ" description="Enter the reference number you received after registering." />
      <Card className="shadow-print !border-2 !border-ink p-5">
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1"><Input label="Reference number" required value={value} onChange={(e) => setValue(e.target.value)} placeholder="e.g. BT2027-1A2B3C4D or order_..." /></div>
          <Button type="submit" loading={busy}><Search className="size-4" /> Check</Button>
        </form>
      </Card>
      {error && <div className="mt-4"><Alert>{error}</Alert></div>}
      {result && label && (
        <Card className="ticket mt-5 !border-0 px-7 py-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-poster text-2xl uppercase text-ink">{result.name || "Registration"}</p>
            <Badge tone={label.tone}>{label.text}</Badge>
          </div>
          {result.player_code && <p className="mt-3 text-sm text-muted">Player number <span className="font-poster ml-1 text-4xl text-brand-600">#{result.player_code}</span></p>}
          <p className="mt-2 text-sm text-muted">{label.help}</p>
        </Card>
      )}
    </div>
  );
}
