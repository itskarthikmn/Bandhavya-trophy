import { useMemo, useState, type FormEvent } from "react";
import { Check, Download, Mail, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { JERSEY_SIZES, PLAYER_ROLES, type PaymentStatus, type Player } from "../../../shared/types";
import { Alert, Badge, Button, Card, EmptyState, Input, Modal, Select, cx } from "../../components/ui";
import { Avatar } from "../../components/Media";
import { adminApi } from "../../lib/api";
import { code, rupees } from "../../lib/format";
import { compressImage } from "../../lib/image";
import { useAdmin } from "./context";

type Filter = "awaiting_approval" | "paid" | "pending_payment" | "rejected" | "all";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "paid", label: "Confirmed" },
  { id: "awaiting_approval", label: "Old UPI to check" },
  { id: "pending_payment", label: "Payment not finished" },
  { id: "rejected", label: "Rejected / failed" },
  { id: "all", label: "All" },
];

const STATUS_BADGE: Record<PaymentStatus, { tone: "success" | "warn" | "danger" | "neutral"; text: string }> = {
  paid: { tone: "success", text: "Confirmed" },
  awaiting_approval: { tone: "warn", text: "To approve" },
  pending_payment: { tone: "neutral", text: "Payment not finished" },
  rejected: { tone: "danger", text: "Rejected" },
  failed: { tone: "danger", text: "Failed" },
};

const METHOD: Record<string, string> = { razorpay: "Online (Razorpay)", upi: "UPI", cash: "Cash", admin: "Added by admin" };

function matches(p: Player, f: Filter) {
  if (f === "all") return true;
  if (f === "rejected") return p.payment_status === "rejected" || p.payment_status === "failed";
  return p.payment_status === f;
}

function toCsv(rows: Player[]): string {
  const head = ["Code", "Name", "Age", "Village", "Phone", "Email", "Aadhaar", "Role", "Jersey", "Status", "Method", "Amount", "Reference", "Payment ID / UTR", "Registered"];
  const esc = (v: unknown) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = rows.map((p) => [
    p.player_code ?? "", p.name, p.age, p.village, p.phone, p.email ?? "", p.aadhaar, p.role ?? "", p.jersey_size, p.payment_status,
    p.payment_method ?? "", p.amount_paid ?? "", p.razorpay_order_id, p.razorpay_payment_id ?? "", p.created_at,
  ].map(esc).join(","));
  // BOM so Excel opens Kannada / ₹ correctly.
  return "﻿" + [head.join(","), ...lines].join("\r\n");
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

interface FormState {
  name: string; age: string; village: string; phone: string; email: string; aadhaar: string;
  role: string; jersey_size: string; player_code: string; photo: string;
  payment_method: string; amount_paid: string;
}

function PlayerForm({ player, onClose }: { player: Player | null; onClose: () => void }) {
  const { run, config } = useAdmin();
  const isNew = !player;
  const [f, setF] = useState<FormState>(() => ({
    name: player?.name ?? "", age: String(player?.age ?? ""), village: player?.village ?? "",
    phone: player?.phone ?? "", email: player?.email ?? "", aadhaar: player?.aadhaar ?? "", role: player?.role ?? "Allrounder",
    jersey_size: player?.jersey_size ?? "M", player_code: player?.player_code ?? "", photo: "",
    payment_method: "cash", amount_paid: String(config?.settings.entry_fee ?? ""),
  }));
  const [busy, setBusy] = useState(false);
  const [photoErr, setPhotoErr] = useState("");
  const set = (k: keyof FormState) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function pickPhoto(file?: File) {
    if (!file) return;
    setPhotoErr("");
    try { setF((s) => ({ ...s, photo: "" })); const url = await compressImage(file); setF((s) => ({ ...s, photo: url })); }
    catch { setPhotoErr("Couldn't read that image. Try a JPG or PNG photo."); }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const body: Record<string, unknown> = { ...f, age: Number(f.age) || "" };
    if (!f.photo) delete body.photo;
    if (isNew) {
      body.amount_paid = Number(f.amount_paid) || 0;
      delete body.player_code;
    } else if (player.payment_status !== "paid") {
      delete body.player_code;
    }
    const ok = await run(() => (isNew ? adminApi.addPlayer(body) : adminApi.updatePlayer(player.id, body)),
      isNew ? "Player added and confirmed." : "Player updated.");
    setBusy(false);
    if (ok) onClose();
  }

  return (
    <Modal open onClose={onClose} wide title={isNew ? "Add a player (paid at the ground)" : `Edit ${player.name}`}
      footer={<>
        <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="player-form" loading={busy}>{isNew ? "Add & confirm" : "Save changes"}</Button>
      </>}>
      <form id="player-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {isNew && <div className="sm:col-span-2"><Alert tone="info">Use this when someone pays in cash or directly to you. The player is confirmed straight away and gets the next player code.</Alert></div>}
        <Input label="Full name" value={f.name} onChange={set("name")} required minLength={2} />
        <Input label="Village / town" value={f.village} onChange={set("village")} />
        <Input label="Age" type="number" min={10} max={70} value={f.age} onChange={set("age")} />
        <Input label="Mobile number" inputMode="numeric" value={f.phone} onChange={set("phone")} hint="10 digits" />
        <Input label="Email (optional)" type="email" inputMode="email" value={f.email} onChange={set("email")} hint={isNew ? "We'll email the confirmation and player code." : "Used for the confirmation email."} />
        <Input label="Aadhaar number" inputMode="numeric" value={f.aadhaar} onChange={set("aadhaar")} hint="12 digits — kept private" />
        <Select label="Playing role" value={f.role} onChange={set("role")}>
          {PLAYER_ROLES.map((r) => <option key={r}>{r}</option>)}
        </Select>
        <Select label="Jersey size" value={f.jersey_size} onChange={set("jersey_size")}>
          {JERSEY_SIZES.map((r) => <option key={r}>{r}</option>)}
        </Select>
        {!isNew && player.payment_status === "paid" && (
          <Input label="Player code" inputMode="numeric" value={f.player_code} onChange={set("player_code")} hint="Change only to fix a mistake. Team rosters use this code." />
        )}
        {isNew && (
          <>
            <Input label="Amount received (₹)" type="number" min={0} value={f.amount_paid} onChange={set("amount_paid")} />
          </>
        )}
        <div className="sm:col-span-2">
          <span className="mb-1.5 block text-sm font-medium text-ink">Photo {isNew ? "(optional)" : "(leave empty to keep the current one)"}</span>
          <div className="flex items-center gap-3">
            <Avatar src={f.photo || player?.photo_url} name={f.name || "?"} size={56} />
            <input type="file" accept="image/*" onChange={(e) => pickPhoto(e.target.files?.[0])} className="text-sm" />
          </div>
          {photoErr && <p className="mt-1 text-sm text-danger">{photoErr}</p>}
        </div>
      </form>
    </Modal>
  );
}

export function PlayersAdmin() {
  const { players, run, season, config } = useAdmin();
  const [filter, setFilter] = useState<Filter>("paid");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Player | null | "new">(null);
  const [confirmDelete, setConfirmDelete] = useState<Player | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const isCurrent = season === config?.currentSeason;

  const counts = useMemo(() => Object.fromEntries(FILTERS.map((f) => [f.id, players.filter((p) => matches(p, f.id)).length])), [players]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return players
      .filter((p) => matches(p, filter))
      .filter((p) => !q || [p.name, p.village, p.phone, p.email ?? undefined, p.player_code, p.razorpay_order_id, p.razorpay_payment_id].some((v) => v?.toLowerCase().includes(q)))
      .sort((a, b) => (filter === "paid"
        ? (parseInt(a.player_code || "0") - parseInt(b.player_code || "0"))
        : b.created_at.localeCompare(a.created_at)));
  }, [players, filter, query]);

  async function act(p: Player, fn: () => Promise<unknown>, msg: string) {
    setBusyId(p.id);
    await run(fn, msg);
    setBusyId(null);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-navy-900">Registrations — {season}</h1>
          <p className="text-sm text-muted">Players are confirmed automatically when their Razorpay payment succeeds. “Payment not finished” means they left before paying.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => download(`players-${season}.csv`, toCsv(rows))} disabled={rows.length === 0}>
            <Download className="size-4" /> Export CSV
          </Button>
          {isCurrent && <Button onClick={() => setEditing("new")}><Plus className="size-4" /> Add player</Button>}
        </div>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar flex gap-1 overflow-x-auto" role="tablist">
          {FILTERS.filter((f) => f.id !== "awaiting_approval" || counts[f.id] > 0).map((f) => (
            <button key={f.id} role="tab" aria-selected={filter === f.id} onClick={() => setFilter(f.id)}
              className={cx("whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium",
                filter === f.id ? "border-navy-900 bg-navy-900 text-white" : "border-line bg-white text-ink hover:bg-navy-50")}>
              {f.label} <span className="opacity-70">{counts[f.id]}</span>
            </button>
          ))}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">Search</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-subtle" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, phone, code or payment ID"
            className="h-10 w-full rounded-lg border border-line bg-white pl-9 pr-3 text-sm outline-none focus:border-navy-700 focus:ring-2 focus:ring-navy-100" />
        </label>
      </div>

      {rows.length === 0 ? (
        <Card><EmptyState title={query ? "No players match your search." : "Nothing here."}>{null}</EmptyState></Card>
      ) : (
        <ul className="space-y-2">
          {rows.map((p) => {
            const badge = STATUS_BADGE[p.payment_status];
            return (
              <li key={p.id}>
                <Card className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Avatar src={p.photo_url} name={p.name} size={52} rounded="lg" />
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                        {p.player_code && <span className="rounded bg-navy-900 px-1.5 text-xs font-bold text-gold-400">{code(p.player_code)}</span>}
                        <span className="truncate">{p.name}</span>
                        <Badge tone={badge.tone}>{badge.text}</Badge>
                      </p>
                      <p className="text-sm text-muted">{[p.village, p.age && `${p.age} yrs`, p.role, `Jersey ${p.jersey_size}`].filter(Boolean).join(" · ")}</p>
                      <p className="text-xs text-subtle">
                        <a href={`tel:${p.phone}`} className="hover:text-navy-900">{p.phone}</a>
                        {p.email && <>{" · "}<a href={`mailto:${p.email}`} className="hover:text-navy-900">{p.email}</a></>}
                        {" · "}{METHOD[p.payment_method || ""] || "—"}
                        {p.amount_paid != null && ` · ${rupees(p.amount_paid)}`}
                        {p.payment_method === "upi" && p.razorpay_payment_id && <> · UTR <span className="font-mono font-semibold text-ink">{p.razorpay_payment_id}</span></>}
                        {p.payment_method === "razorpay" && p.razorpay_payment_id && <> · <span className="font-mono">{p.razorpay_payment_id}</span></>}
                        {" · "}{new Date(p.created_at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    {(p.payment_status === "awaiting_approval" || p.payment_status === "rejected" || p.payment_status === "failed" || p.payment_status === "pending_payment") && (
                      <Button size="sm" variant="primary" loading={busyId === p.id} onClick={() => act(p, () => adminApi.approve(p.id), `${p.name} confirmed.`)}>
                        <Check className="size-4" /> Approve
                      </Button>
                    )}
                    {p.payment_status === "awaiting_approval" && (
                      <Button size="sm" variant="danger" disabled={busyId === p.id} onClick={() => act(p, () => adminApi.reject(p.id), `${p.name} rejected.`)}>
                        <X className="size-4" /> Reject
                      </Button>
                    )}
                    {p.payment_status === "paid" && p.email && (
                      <Button size="sm" variant="ghost" disabled={busyId === p.id} onClick={() => act(p, () => adminApi.resendEmail(p.id), `Confirmation email sent to ${p.email}.`)} aria-label={`Resend confirmation email to ${p.name}`} title={`Resend email to ${p.email}`}>
                        <Mail className="size-4" />
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => setEditing(p)} aria-label={`Edit ${p.name}`}><Pencil className="size-4" /> Edit</Button>
                    <Button size="sm" variant="ghost" onClick={() => setConfirmDelete(p)} aria-label={`Delete ${p.name}`}><Trash2 className="size-4" /></Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}

      {editing && <PlayerForm player={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}

      <Modal open={!!confirmDelete} onClose={() => setConfirmDelete(null)} title="Delete this registration?"
        footer={<>
          <Button variant="secondary" onClick={() => setConfirmDelete(null)}>Cancel</Button>
          <Button variant="danger" loading={busyId === confirmDelete?.id} onClick={async () => {
            const p = confirmDelete!;
            await act(p, () => adminApi.deletePlayer(p.id), `${p.name} deleted.`);
            setConfirmDelete(null);
          }}>Delete permanently</Button>
        </>}>
        <p className="text-sm text-ink">
          <strong>{confirmDelete?.name}</strong> {confirmDelete?.player_code && <>({code(confirmDelete.player_code)}) </>}will be removed permanently.
          {confirmDelete?.payment_status === "paid" && " This player has paid — refund them first if needed, and remove them from their team roster."}
          {" "}To keep a record, use <em>Reject</em> instead.
        </p>
      </Modal>
    </div>
  );
}
