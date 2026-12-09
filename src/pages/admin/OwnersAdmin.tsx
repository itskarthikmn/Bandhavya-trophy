import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import type { Owner } from "../../../shared/types";
import { Button, Card, EmptyState, Input, Modal, Select, Textarea } from "../../components/ui";
import { Avatar } from "../../components/Media";
import { adminApi } from "../../lib/api";
import { compressImage } from "../../lib/image";
import { useAdmin } from "./context";

export function ImagePicker({ label, value, name, onChange, rounded = "full" }: { label: string; value: string; name: string; onChange: (v: string) => void; rounded?: "full" | "lg" }) {
  const [err, setErr] = useState("");
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-ink">{label}</span>
      <div className="flex items-center gap-3">
        <Avatar src={value || null} name={name || "?"} size={56} rounded={rounded} />
        <div className="flex flex-col gap-1">
          <input type="file" accept="image/*" className="text-sm" onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            setErr("");
            try { onChange(await compressImage(file, 512)); } catch { setErr("Couldn't read that image."); }
          }} />
          {value && <button type="button" className="self-start text-xs text-danger hover:underline" onClick={() => onChange("")}>Remove image</button>}
        </div>
      </div>
      {err && <p className="mt-1 text-sm text-danger">{err}</p>}
    </div>
  );
}

function OwnerForm({ owner, onClose }: { owner: Owner | null; onClose: () => void }) {
  const { run, season, teams } = useAdmin();
  const [f, setF] = useState({
    name: owner?.name ?? "", team_name: owner?.team_name ?? "", contact_info: owner?.contact_info ?? "",
    bio: owner?.bio ?? "", photo_url: owner?.photo_url ?? "", logo_url: owner?.logo_url ?? "",
  });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await run(() => (owner ? adminApi.updateOwner(season, owner.id, f) : adminApi.addOwner(season, f)), owner ? "Owner updated." : "Owner added.");
    setBusy(false);
    if (ok) onClose();
  }

  const teamNames = teams.map((t) => t.name);
  return (
    <Modal open onClose={onClose} wide title={owner ? `Edit ${owner.name}` : "Add an owner"}
      footer={<>
        <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="owner-form" loading={busy}>Save</Button>
      </>}>
      <form id="owner-form" onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Input label="Owner name" value={f.name} onChange={set("name")} required />
        {teamNames.length > 0 && !(f.team_name && !teamNames.includes(f.team_name)) ? (
          <Select label="Team" value={f.team_name} onChange={set("team_name")} required hint="Create the team first under Teams if it is missing.">
            <option value="">Choose a team…</option>
            {teamNames.map((n) => <option key={n}>{n}</option>)}
          </Select>
        ) : (
          <Input label="Team name" value={f.team_name} onChange={set("team_name")} required />
        )}
        <Input label="Contact (private)" value={f.contact_info} onChange={set("contact_info")} hint="Only visible to admins." />
        <div className="sm:col-span-2"><Textarea label="Short bio" rows={2} value={f.bio} onChange={set("bio")} maxLength={300} /></div>
        <ImagePicker label="Owner photo" value={f.photo_url} name={f.name} onChange={(v) => setF((s) => ({ ...s, photo_url: v }))} />
        <ImagePicker label="Team logo" rounded="lg" value={f.logo_url} name={f.team_name} onChange={(v) => setF((s) => ({ ...s, logo_url: v }))} />
      </form>
    </Modal>
  );
}

export function OwnersAdmin() {
  const { owners, run, season } = useAdmin();
  const [editing, setEditing] = useState<Owner | null | "new">(null);
  const [del, setDel] = useState<Owner | null>(null);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-navy-900">Team owners — {season}</h1>
          <p className="text-sm text-muted">Contact details stay private; the website shows name, photo, team and bio.</p>
        </div>
        <Button onClick={() => setEditing("new")}><Plus className="size-4" /> Add owner</Button>
      </div>
      {owners.length === 0 ? <Card><EmptyState title="No owners yet." /></Card> : (
        <div className="grid gap-3 sm:grid-cols-2">
          {owners.map((o) => (
            <Card key={o.id} className="flex items-center gap-3 p-3">
              <Avatar src={o.photo_url} name={o.name} size={52} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink">{o.name}</p>
                <p className="truncate text-sm text-muted">{o.team_name}{o.contact_info && ` · ${o.contact_info}`}</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => setEditing(o)}><Pencil className="size-4" /> Edit</Button>
              <Button size="sm" variant="ghost" onClick={() => setDel(o)} aria-label={`Delete ${o.name}`}><Trash2 className="size-4" /></Button>
            </Card>
          ))}
        </div>
      )}
      {editing && <OwnerForm owner={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
      <Modal open={!!del} onClose={() => setDel(null)} title="Delete this owner?"
        footer={<>
          <Button variant="secondary" onClick={() => setDel(null)}>Cancel</Button>
          <Button variant="danger" onClick={async () => { const o = del!; setDel(null); await run(() => adminApi.deleteOwner(o.id), "Owner deleted."); }}>Delete</Button>
        </>}>
        <p className="text-sm">{del?.name} ({del?.team_name}) will be removed. The team itself is not deleted.</p>
      </Modal>
    </div>
  );
}
