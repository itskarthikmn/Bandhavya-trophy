import { useMemo, useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Team } from "../../../shared/types";
import { Alert, Button, Card, EmptyState, Input, Modal, Toggle } from "../../components/ui";
import { TeamLogo } from "../../components/Media";
import { adminApi } from "../../lib/api";
import { code } from "../../lib/format";
import { ownerForTeam, playerForSlot, slotValueFor, teamColors } from "../../lib/teams";
import { ImagePicker } from "./OwnersAdmin";
import { useAdmin } from "./context";

function TeamForm({ team, onClose }: { team: Team | null; onClose: () => void }) {
  const { run, season, players, teams, config } = useAdmin();
  const squad = config?.settings.squad_size || 15;
  const [name, setName] = useState(team?.name ?? "");
  const [initials, setInitials] = useState(team?.customInitials ?? "");
  const auto = teamColors(undefined, team?.name || name || "Team");
  const [primary, setPrimary] = useState(team?.customColorPrimary ?? "");
  const [secondary, setSecondary] = useState(team?.customColorSecondary ?? "");
  const [logo, setLogo] = useState(team?.logoUrl ?? "");
  const [ownerNotPlaying, setOwnerNotPlaying] = useState(Boolean(team?.ownerNotPlaying));
  const [roster, setRoster] = useState<number[]>(() => {
    const r = [...(team?.roster ?? [])];
    while (r.length < squad) r.push(0);
    return r;
  });
  const [busy, setBusy] = useState(false);

  const confirmed = useMemo(() => players.filter((p) => p.payment_status === "paid")
    .sort((a, b) => parseInt(a.player_code || "0") - parseInt(b.player_code || "0")), [players]);
  // Which team each player is already in (other teams only).
  const takenBy = useMemo(() => {
    const m = new Map<number, string>();
    for (const t of teams) if (t.name !== team?.name) for (const v of t.roster) if (v) m.set(v, t.name);
    return m;
  }, [teams, team]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const body = {
      name: name.trim(), originalName: team?.name, roster, ownerNotPlaying, logoUrl: logo || null,
      customInitials: initials || null, customColorPrimary: primary || null, customColorSecondary: secondary || null,
    };
    const ok = await run(() => adminApi.saveTeam(season, body), "Team saved.");
    setBusy(false);
    if (ok) onClose();
  }

  const preview: Team = { season, name: name || "Team", roster, logoUrl: logo || null, customInitials: initials || null, customColorPrimary: primary || null, customColorSecondary: secondary || null };
  const dupes = roster.filter((v, i) => v && roster.indexOf(v) !== i);

  return (
    <Modal open onClose={onClose} wide title={team ? `Edit ${team.name}` : "New team"}
      footer={<>
        <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="team-form" loading={busy} disabled={dupes.length > 0}>Save team</Button>
      </>}>
      <form id="team-form" onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Team name" value={name} onChange={(e) => setName(e.target.value)} required maxLength={100}
            hint={team && name !== team.name ? "Renaming: remember to update match fixtures that use the old name." : undefined} />
          <Input label="Short initials (optional)" value={initials} onChange={(e) => setInitials(e.target.value.toUpperCase())} maxLength={4} hint="Shown when there is no logo, e.g. RM" />
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Main colour</span>
            <span className="flex items-center gap-2">
              <input type="color" value={primary || auto.bg} onChange={(e) => setPrimary(e.target.value)} className="h-10 w-14 cursor-pointer rounded border border-line" />
              {primary && <button type="button" className="text-xs text-muted hover:underline" onClick={() => setPrimary("")}>Use automatic</button>}
            </span>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">Text colour</span>
            <span className="flex items-center gap-2">
              <input type="color" value={secondary || auto.fg} onChange={(e) => setSecondary(e.target.value)} className="h-10 w-14 cursor-pointer rounded border border-line" />
              {secondary && <button type="button" className="text-xs text-muted hover:underline" onClick={() => setSecondary("")}>Use automatic</button>}
            </span>
          </label>
          <ImagePicker label="Team logo (optional — otherwise the owner's logo is used)" rounded="lg" value={logo} name={name} onChange={setLogo} />
          <div className="flex items-end gap-3">
            <TeamLogo name={preview.name} team={preview} size={56} />
            <span className="pb-4 text-sm text-muted">Preview</span>
          </div>
        </div>

        <Toggle label="Owner is not playing" checked={ownerNotPlaying} onChange={setOwnerNotPlaying} hint="Turn on if the owner is not one of the squad players." />

        <div>
          <h3 className="mb-1 text-sm font-semibold text-ink">Squad ({roster.filter(Boolean).length} / {roster.length})</h3>
          <p className="mb-3 text-sm text-muted">Pick a confirmed player for each slot. Players already in another team are marked.</p>
          {confirmed.length === 0 && <Alert tone="info">No confirmed players in {season} yet. Approve registrations first.</Alert>}
          {dupes.length > 0 && <Alert>The same player is picked twice.</Alert>}
          <ol className="mt-2 grid gap-2 sm:grid-cols-2">
            {roster.map((v, i) => {
              const current = playerForSlot(v, players);
              return (
                <li key={i} className="flex items-center gap-2">
                  <span className="w-6 text-right text-xs font-semibold text-subtle">{i + 1}</span>
                  <select value={v} aria-label={`Slot ${i + 1}`}
                    onChange={(e) => setRoster((r) => r.map((x, j) => (j === i ? Number(e.target.value) : x)))}
                    className="h-9 min-w-0 flex-1 rounded-lg border border-line bg-white px-2 text-sm">
                    <option value={0}>— Empty —</option>
                    {v !== 0 && !current && <option value={v}>Unknown player ({v})</option>}
                    {confirmed.map((p) => {
                      const val = slotValueFor(p);
                      const other = takenBy.get(val);
                      return <option key={p.id} value={val}>{code(p.player_code)} · {p.name}{other ? ` (in ${other})` : ""}</option>;
                    })}
                  </select>
                </li>
              );
            })}
          </ol>
          <div className="mt-2 flex gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={() => setRoster((r) => [...r, 0])} disabled={roster.length >= 30}>Add slot</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setRoster((r) => (r.length > 1 && r[r.length - 1] === 0 ? r.slice(0, -1) : r))}>Remove last empty slot</Button>
          </div>
        </div>
      </form>
    </Modal>
  );
}

export function TeamsAdmin() {
  const { teams, owners, players, run, season } = useAdmin();
  const [editing, setEditing] = useState<Team | null | "new">(null);
  const [del, setDel] = useState<Team | null>(null);

  const assigned = new Set(teams.flatMap((t) => t.roster.filter(Boolean)));
  const unassigned = players.filter((p) => p.payment_status === "paid" && !assigned.has(slotValueFor(p)));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-navy-900">Teams — {season}</h1>
          <p className="text-sm text-muted">{teams.length} teams · {unassigned.length} confirmed player{unassigned.length === 1 ? "" : "s"} not in any team yet</p>
        </div>
        <Button onClick={() => setEditing("new")}><Plus className="size-4" /> New team</Button>
      </div>
      {teams.length === 0 ? <Card><EmptyState title="No teams yet.">Create teams before the auction, then fill squads after it.</EmptyState></Card> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {teams.map((t) => {
            const owner = ownerForTeam(owners, t.name);
            const filled = t.roster.filter(Boolean).length;
            return (
              <Card key={t.name} className="flex items-center gap-3 p-3">
                <TeamLogo name={t.name} team={t} owner={owner} size={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{t.name}</p>
                  <p className="truncate text-sm text-muted">{owner?.name || "No owner"} · {filled}/{t.roster.length} players</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setEditing(t)} aria-label={`Edit ${t.name}`}><Pencil className="size-4" /></Button>
                <Button size="sm" variant="ghost" onClick={() => setDel(t)} aria-label={`Delete ${t.name}`}><Trash2 className="size-4" /></Button>
              </Card>
            );
          })}
        </div>
      )}
      {editing && <TeamForm team={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      <Modal open={!!del} onClose={() => setDel(null)} title="Delete this team?"
        footer={<>
          <Button variant="secondary" onClick={() => setDel(null)}>Cancel</Button>
          <Button variant="danger" onClick={async () => { const t = del!; setDel(null); await run(() => adminApi.deleteTeam(season, t.name), "Team deleted."); }}>Delete</Button>
        </>}>
        <p className="text-sm">{del?.name} and its squad list will be removed. Players stay registered.</p>
      </Modal>
    </div>
  );
}
