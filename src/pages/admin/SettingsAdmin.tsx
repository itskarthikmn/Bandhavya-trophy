import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { TournamentSettings } from "../../../shared/types";
import { CONTACT_DEFAULTS } from "../../../shared/contact";
import { Alert, Button, Card, Input, Modal, Select, Textarea, Toggle } from "../../components/ui";
import { adminApi } from "../../lib/api";
import { compressImage } from "../../lib/image";
import { useAdmin } from "./context";

function Section({ title, description, children }: { title: string; description?: ReactNode; children: ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="text-base font-bold text-navy-900">{title}</h2>
      {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{children}</div>
    </Card>
  );
}

function Seasons() {
  const { config, run, setSeason } = useAdmin();
  const [open, setOpen] = useState(false);
  const latest = Math.max(...(config?.seasons.map((s) => s.year) || [new Date().getFullYear()]));
  const [year, setYear] = useState(String(latest + 1));
  const [copyTeams, setCopyTeams] = useState(true);
  const [copyOwners, setCopyOwners] = useState(true);
  const [busy, setBusy] = useState(false);
  if (!config) return null;

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-navy-900">Seasons</h2>
          <p className="mt-0.5 text-sm text-muted">Each year keeps its own players, teams, fixtures and results. Past seasons stay on the website as an archive.</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="size-4" /> Start new season</Button>
      </div>
      <ul className="mt-4 divide-y divide-line">
        {config.seasons.map((s) => (
          <li key={s.year} className="flex items-center justify-between py-2.5">
            <span className="text-sm font-medium text-ink">{s.year} {s.is_current && <span className="ml-1 rounded-full bg-success-bg px-2 py-0.5 text-xs font-semibold text-success">Current — shown on the website</span>}</span>
            {!s.is_current && (
              <Button size="sm" variant="secondary" onClick={() => run(() => adminApi.makeCurrent(s.year), `${s.year} is now the current season.`).then((ok) => ok && setSeason(s.year))}>
                Make current
              </Button>
            )}
          </li>
        ))}
      </ul>
      <Modal open={open} onClose={() => setOpen(false)} title="Start a new season"
        footer={<>
          <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
          <Button loading={busy} onClick={async () => {
            setBusy(true);
            const y = Number(year);
            const ok = await run(() => adminApi.newSeason({ year: y, copyTeams, copyOwners }), `Season ${y} started.`);
            setBusy(false);
            if (ok) { setOpen(false); setSeason(y); }
          }}>Start season {year}</Button>
        </>}>
        <div className="space-y-4">
          <Input label="Year" type="number" min={2026} max={2100} value={year} onChange={(e) => setYear(e.target.value)} />
          <Toggle label="Copy team names, colours and logos" checked={copyTeams} onChange={setCopyTeams} hint="Squads start empty." />
          <Toggle label="Copy team owners" checked={copyOwners} onChange={setCopyOwners} />
          <Alert tone="info">
            The new season becomes the one shown on the website. Settings (fee, venue, prizes) are copied; winners are cleared and
            registration starts <strong>closed</strong> so you can check everything first. Player codes start again from 001.
          </Alert>
        </div>
      </Modal>
    </Card>
  );
}

export function SettingsAdmin() {
  const { config, run, season, status, teams } = useAdmin();
  const [s, setS] = useState<TournamentSettings | null>(config?.settings ?? null);
  const [logoUpload, setLogoUpload] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setS(config?.settings ?? null); setLogoUpload(""); }, [config]);
  if (!s || !config) return null;

  const set = <K extends keyof TournamentSettings>(k: K, v: TournamentSettings[K]) => setS((p) => (p ? { ...p, [k]: v } : p));
  const text = (k: keyof TournamentSettings) => ({
    value: String(s[k] ?? ""),
    onChange: (e: { target: { value: string } }) => set(k, e.target.value as never),
  });
  const num = (k: keyof TournamentSettings) => ({
    type: "number", min: 0, value: String(s[k] ?? ""),
    onChange: (e: { target: { value: string } }) => set(k, Number(e.target.value) as never),
  });
  const teamOptions = teams.map((t) => t.name);

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    await run(() => adminApi.saveSettings(season, { ...s, ...(logoUpload ? { logo_upload: logoUpload } : {}) }), "Settings saved.");
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-navy-900">Season settings — {season}</h1>
        <p className="text-sm text-muted">Changes show on the website after you press Save.</p>
      </div>

      <form onSubmit={save} className="space-y-5">
        <Section title="Registration & payment" description={
          status?.razorpay.keys
            ? "Razorpay is connected: players pay online and get their player number instantly."
            : "Razorpay keys are not set yet. Players can register only after you add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in Vercel and redeploy."
        }>
          <div className="sm:col-span-2"><Toggle label="Registration open" checked={s.registration_open} onChange={(v) => set("registration_open", v)} hint="Players can register only while this is on." /></div>
          <Input label="Entry fee (₹)" {...num("entry_fee")} />
          <Input label="Maximum players" {...num("max_players")} hint="Registration stops when this many are confirmed." />
        </Section>

        <Section title="Tournament">
          <Input label="Name (English)" {...text("name_en")} />
          <Input label="Name (Kannada)" {...text("name_kn")} />
          <Input label="Edition" {...text("edition_en")} placeholder="2nd Year · Season 2" />
          <Input label="Tagline (Kannada)" {...text("tagline_kn")} />
          <Input label="Organiser (English)" {...text("organiser_en")} />
          <Input label="Organiser (Kannada)" {...text("organiser_kn")} />
          <Input label="Start date" type="date" {...text("start_date")} />
          <Input label="End date" type="date" {...text("end_date")} />
          <Input label="Venue" {...text("venue")} />
          <Input label="Format" {...text("format")} placeholder="6 overs · Tennis ball" />
          <Input label="Number of teams" {...num("team_count")} />
          <Input label="Squad size" {...num("squad_size")} />
          <div className="sm:col-span-2">
            <span className="mb-1.5 block text-sm font-medium text-ink">Tournament logo</span>
            <div className="flex items-center gap-3">
              {(logoUpload || s.logo_url) && <img src={logoUpload || s.logo_url} alt="" className="size-14 rounded-lg border border-line object-contain" />}
              <input type="file" accept="image/*" className="text-sm" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setLogoUpload(await compressImage(f, 512));
              }} />
              {(logoUpload || s.logo_url) && <button type="button" className="text-xs text-danger hover:underline" onClick={() => { setLogoUpload(""); set("logo_url", ""); }}>Remove</button>}
            </div>
          </div>
          <div className="sm:col-span-2"><Textarea label="Notice on the home page (optional)" rows={2} {...text("notice")} hint="e.g. “Auction on 20 July at the community hall.” Leave empty to hide." /></div>
        </Section>

        <Section title="Prizes & results">
          <Input label="Total prize pool" {...text("prize_pool")} placeholder="₹1,00,000" />
          <div className="sm:col-span-2 space-y-2">
            <span className="block text-sm font-medium text-ink">Prizes</span>
            {s.prizes.map((p, i) => (
              <div key={i} className="flex gap-2">
                <input aria-label="Prize name" value={p.label} placeholder="Winners" onChange={(e) => set("prizes", s.prizes.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className="h-10 flex-1 rounded-lg border border-line px-3 text-sm" />
                <input aria-label="Prize amount" value={p.amount} placeholder="₹50,000 + Trophy" onChange={(e) => set("prizes", s.prizes.map((x, j) => (j === i ? { ...x, amount: e.target.value } : x)))} className="h-10 flex-1 rounded-lg border border-line px-3 text-sm" />
                <Button type="button" variant="ghost" aria-label="Remove prize" onClick={() => set("prizes", s.prizes.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
              </div>
            ))}
            <Button type="button" size="sm" variant="secondary" onClick={() => set("prizes", [...s.prizes, { label: "", amount: "" }])}><Plus className="size-4" /> Add prize</Button>
          </div>
          {(["champion", "runner_up", "third"] as const).map((k) => (
            <Select key={k} label={{ champion: "Champion", runner_up: "Runner-up", third: "Third place" }[k]} value={s.winners[k]}
              onChange={(e) => set("winners", { ...s.winners, [k]: e.target.value })}>
              <option value="">Not decided</option>
              {[...teamOptions, ...(s.winners[k] && !teamOptions.includes(s.winners[k]) ? [s.winners[k]] : [])].map((t) => <option key={t}>{t}</option>)}
            </Select>
          ))}
        </Section>

        <Section title="Contact details (public)">
          <div className="sm:col-span-2"><p className="text-sm text-muted">Shown on the Contact, Terms, Refund and Privacy pages. Razorpay checks these before turning on live payments.</p></div>
          <Input label="Organiser name" {...text("contact_name")} placeholder={CONTACT_DEFAULTS.contact_name} />
          <Input label="Contact phone" inputMode="tel" {...text("contact_phone")} placeholder={CONTACT_DEFAULTS.contact_phone} />
          <Input label="Contact email" type="email" {...text("contact_email")} placeholder={CONTACT_DEFAULTS.contact_email} />
          <Input label="Address" {...text("contact_address")} placeholder={CONTACT_DEFAULTS.contact_address} />
        </Section>

        <Section title="Live streams & social">
          <Input label="Instagram link" {...text("instagram_url")} placeholder="https://instagram.com/…" />
          <Input label="Instagram handle" {...text("instagram_handle")} placeholder="@bandhavya_trophy" />
          <Input label="Scoring partner" {...text("scoring_partner")} placeholder="CricHeroes" />
          <Input label="Live score link" {...text("scoring_url")} placeholder="https://…" />
          <Input label="Streaming partner" {...text("stream_partner")} />
          <div className="sm:col-span-2 space-y-2">
            <span className="block text-sm font-medium text-ink">Live stream links</span>
            {s.streams.map((l, i) => (
              <div key={i} className="flex gap-2">
                <input aria-label="Stream label" value={l.label} placeholder="Day 1 — YouTube" onChange={(e) => set("streams", s.streams.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))} className="h-10 w-1/3 rounded-lg border border-line px-3 text-sm" />
                <input aria-label="Stream link" value={l.url} placeholder="https://youtube.com/…" onChange={(e) => set("streams", s.streams.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} className="h-10 flex-1 rounded-lg border border-line px-3 text-sm" />
                <Button type="button" variant="ghost" aria-label="Remove link" onClick={() => set("streams", s.streams.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
              </div>
            ))}
            <Button type="button" size="sm" variant="secondary" onClick={() => set("streams", [...s.streams, { label: "", url: "" }])}><Plus className="size-4" /> Add link</Button>
            <p className="text-xs text-subtle">Links must start with https://</p>
          </div>
        </Section>

        <div className="sticky bottom-0 -mx-4 flex justify-end gap-2 border-t border-line bg-canvas/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-xl sm:border">
          <Button type="button" variant="secondary" onClick={() => { setS(config.settings); setLogoUpload(""); }}>Undo changes</Button>
          <Button type="submit" loading={busy}>Save settings</Button>
        </div>
      </form>

      <Seasons />
    </div>
  );
}
