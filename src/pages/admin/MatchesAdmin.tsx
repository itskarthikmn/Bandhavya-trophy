import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Match, MatchStatus } from "../../../shared/types";
import { Badge, Button, Card, EmptyState, Input, Modal, Select, Textarea, Toggle } from "../../components/ui";
import { adminApi } from "../../lib/api";
import { dayLabel } from "../../lib/format";
import { statusBadge } from "../../components/MatchCard";
import { useAdmin } from "./context";

const STATUSES: MatchStatus[] = ["Upcoming", "Live", "Completed", "Abandoned"];
const STAGES = [
  { id: "league", en: "League", kn: "ಲೀಗ್" },
  { id: "quarter", en: "Quarter-final", kn: "ಕ್ವಾರ್ಟರ್ ಫೈನಲ್" },
  { id: "semi", en: "Semi-final", kn: "ಸೆಮಿ ಫೈನಲ್" },
  { id: "third", en: "Third place", kn: "ಮೂರನೇ ಸ್ಥಾನ" },
  { id: "final", en: "Final", kn: "ಫೈನಲ್" },
];

type Form = Omit<Match, "season" | "matchNumber"> & { matchNumber: string };

function blank(next: number, last?: Match): Form {
  return {
    matchNumber: String(next), day: last?.day || "day1", date: last?.date || "", stage: "league", stageNameEn: "League", stageNameKn: "ಲೀಗ್",
    timeSlot: "", team1: "", team2: "", team1Score: "", team1Overs: "", team2Score: "", team2Overs: "", resultSummary: "",
    status: "Upcoming", highlight: false, matchType: "", winner: "", notes: "",
  };
}

function MatchForm({ match, onClose }: { match: Match | null; onClose: () => void }) {
  const { run, season, teams, matches } = useAdmin();
  const nextNo = Math.max(0, ...matches.map((m) => m.matchNumber)) + 1;
  const [f, setF] = useState<Form>(() => (match
    ? { ...match, matchNumber: String(match.matchNumber), team1Score: match.team1Score ?? "", team1Overs: match.team1Overs ?? "", team2Score: match.team2Score ?? "", team2Overs: match.team2Overs ?? "", resultSummary: match.resultSummary ?? "", winner: match.winner ?? "", notes: match.notes ?? "", matchType: match.matchType ?? "" }
    : blank(nextNo, matches[matches.length - 1])));
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));
  const teamNames = teams.map((t) => t.name);
  const days = Array.from(new Set([...matches.map((m) => m.day), "day1", "day2", "day3", "day4"])).sort();

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const body = { ...f, matchNumber: Number(f.matchNumber), originalNumber: match?.matchNumber };
    const ok = await run(() => adminApi.saveMatch(season, body), "Match saved.");
    setBusy(false);
    if (ok) onClose();
  }

  const teamField = (k: "team1" | "team2", label: string) => (
    teamNames.length > 0 && (!f[k] || teamNames.includes(f[k]))
      ? <Select label={label} value={f[k]} onChange={set(k)} required>
          <option value="">Choose…</option>
          {teamNames.map((n) => <option key={n}>{n}</option>)}
        </Select>
      : <Input label={label} value={f[k]} onChange={set(k)} required hint="e.g. Winner of Match 3" />
  );

  return (
    <Modal open onClose={onClose} wide title={match ? `Match ${match.matchNumber}` : "Add a match"}
      footer={<>
        <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="match-form" loading={busy}>Save match</Button>
      </>}>
      <form id="match-form" onSubmit={submit} className="space-y-5">
        <fieldset className="grid gap-4 sm:grid-cols-3">
          <legend className="mb-2 text-sm font-semibold text-navy-900">Fixture</legend>
          <Input label="Match no." type="number" min={1} max={500} value={f.matchNumber} onChange={set("matchNumber")} required />
          <Select label="Day" value={f.day} onChange={set("day")}>
            {days.map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}
          </Select>
          <Input label="Date" value={f.date} onChange={set("date")} placeholder="08-Aug-27" />
          <Input label="Time" value={f.timeSlot} onChange={set("timeSlot")} placeholder="7:00 AM" />
          <Select label="Stage" value={f.stage} onChange={(e) => {
            const s = STAGES.find((x) => x.id === e.target.value);
            setF((p) => ({ ...p, stage: e.target.value, stageNameEn: s?.en ?? p.stageNameEn, stageNameKn: s?.kn ?? p.stageNameKn }));
          }}>
            {STAGES.map((s) => <option key={s.id} value={s.id}>{s.en}</option>)}
            {!STAGES.some((s) => s.id === f.stage) && <option value={f.stage}>{f.stageNameEn || f.stage}</option>}
          </Select>
          <Input label="Stage label" value={f.stageNameEn} onChange={set("stageNameEn")} />
          <div className="sm:col-span-3 grid gap-4 sm:grid-cols-2">
            {teamField("team1", "Team 1")}
            {teamField("team2", "Team 2")}
          </div>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-4">
          <legend className="mb-2 text-sm font-semibold text-navy-900">Score & result</legend>
          <Input label={`${f.team1 || "Team 1"} score`} value={f.team1Score ?? ""} onChange={set("team1Score")} placeholder="78/4" />
          <Input label="Overs" value={f.team1Overs ?? ""} onChange={set("team1Overs")} placeholder="6.0" />
          <Input label={`${f.team2 || "Team 2"} score`} value={f.team2Score ?? ""} onChange={set("team2Score")} placeholder="74/6" />
          <Input label="Overs" value={f.team2Overs ?? ""} onChange={set("team2Overs")} placeholder="6.0" />
          <Select label="Status" value={f.status} onChange={set("status")}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <Select label="Winner" value={f.winner ?? ""} onChange={set("winner")}>
            <option value="">—</option>
            {[f.team1, f.team2].filter(Boolean).map((t) => <option key={t}>{t}</option>)}
          </Select>
          <div className="sm:col-span-2"><Input label="Result" value={f.resultSummary ?? ""} onChange={set("resultSummary")} placeholder="Royal Mirage won by 4 runs" /></div>
          <div className="sm:col-span-4"><Textarea label="Notes (optional)" rows={2} value={f.notes ?? ""} onChange={set("notes")} /></div>
          <div className="sm:col-span-4"><Toggle label="Highlight this match" checked={Boolean(f.highlight)} onChange={(v) => setF((s) => ({ ...s, highlight: v }))} hint="Shows it prominently on the home page." /></div>
        </fieldset>
      </form>
    </Modal>
  );
}

export function MatchesAdmin() {
  const { matches, run, season } = useAdmin();
  const [editing, setEditing] = useState<Match | null | "new">(null);
  const [del, setDel] = useState<Match | null>(null);

  const byDay = useMemo(() => {
    const m = new Map<string, Match[]>();
    for (const x of [...matches].sort((a, b) => a.matchNumber - b.matchNumber)) {
      m.set(x.day, [...(m.get(x.day) || []), x]);
    }
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [matches]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-navy-900">Matches & scores — {season}</h1>
          <p className="text-sm text-muted">Update the score after each match. The website refreshes for everyone within about 30 seconds.</p>
        </div>
        <Button onClick={() => setEditing("new")}><Plus className="size-4" /> Add match</Button>
      </div>

      {matches.length === 0 ? <Card><EmptyState title="No fixtures yet.">Add the schedule once teams are ready.</EmptyState></Card> : byDay.map(([day, list]) => (
        <section key={day}>
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted">{dayLabel(day)} {list[0]?.date && `· ${list[0].date}`}</h2>
          <Card className="divide-y divide-line">
            {list.map((m) => (
              <div key={m.matchNumber} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span className="mt-0.5 w-9 shrink-0 text-center text-xs font-bold text-subtle">M{m.matchNumber}</span>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">
                      {m.team1} <span className="font-normal text-muted">{m.team1Score && `${m.team1Score}${m.team1Overs ? ` (${m.team1Overs})` : ""}`}</span>
                      <span className="mx-1.5 text-subtle">vs</span>
                      {m.team2} <span className="font-normal text-muted">{m.team2Score && `${m.team2Score}${m.team2Overs ? ` (${m.team2Overs})` : ""}`}</span>
                    </p>
                    <p className="text-sm text-muted">{[m.stageNameEn, m.timeSlot, m.resultSummary].filter(Boolean).join(" · ")}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {statusBadge(m)}
                  {m.highlight && <Badge tone="gold">Highlighted</Badge>}
                  <Button size="sm" variant="secondary" onClick={() => setEditing(m)}><Pencil className="size-4" /> Update</Button>
                  <Button size="sm" variant="ghost" onClick={() => setDel(m)} aria-label={`Delete match ${m.matchNumber}`}><Trash2 className="size-4" /></Button>
                </div>
              </div>
            ))}
          </Card>
        </section>
      ))}

      {editing && <MatchForm match={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      <Modal open={!!del} onClose={() => setDel(null)} title={`Delete match ${del?.matchNumber}?`}
        footer={<>
          <Button variant="secondary" onClick={() => setDel(null)}>Cancel</Button>
          <Button variant="danger" onClick={async () => { const m = del!; setDel(null); await run(() => adminApi.deleteMatch(season, m.matchNumber), "Match deleted."); }}>Delete</Button>
        </>}>
        <p className="text-sm">{del?.team1} vs {del?.team2} will be removed from the schedule.</p>
      </Modal>
    </div>
  );
}
