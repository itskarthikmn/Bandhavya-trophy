import { useCallback, useState, type FormEvent } from "react";
import { ExternalLink, Lock, LogOut } from "lucide-react";
import { Alert, Button, Card, Input, Spinner, cx } from "../../components/ui";
import { adminApi, adminSession } from "../../lib/api";
import { href } from "../../lib/router";
import { AdminDataProvider, useAdmin } from "./context";
import { Overview } from "./Overview";
import { PlayersAdmin } from "./PlayersAdmin";
import { TeamsAdmin } from "./TeamsAdmin";
import { OwnersAdmin } from "./OwnersAdmin";
import { MatchesAdmin } from "./MatchesAdmin";
import { SettingsAdmin } from "./SettingsAdmin";

const SECTIONS = [
  { id: "", label: "Overview" },
  { id: "players", label: "Registrations" },
  { id: "matches", label: "Matches & scores" },
  { id: "teams", label: "Teams" },
  { id: "owners", label: "Owners" },
  { id: "settings", label: "Season settings" },
];

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { token } = await adminApi.login(password.trim());
      adminSession.set(token);
      onDone();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-poster flex min-h-screen items-center justify-center px-4">
      <Card className="shadow-print w-full max-w-sm !border-2 !border-ink p-6">
        <div className="mb-5 flex items-center gap-3">
          <img src="/favicon.svg" alt="" className="size-11 rounded-lg" />
          <div>
            <h1 className="font-poster text-3xl leading-none uppercase text-ink">Organiser login</h1>
            <p className="text-sm text-muted">Bandhavya Trophy admin</p>
          </div>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <Input label="Admin password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus />
          {error && <Alert>{error}</Alert>}
          <Button type="submit" variant="gold" size="lg" className="w-full" loading={busy}><Lock className="size-4" /> Sign in</Button>
        </form>
        <a href={href("")} className="mt-4 block text-center text-sm font-semibold text-muted hover:text-ink">Back to the website</a>
      </Card>
    </div>
  );
}

function Shell({ section, onSignOut }: { section: string; onSignOut: () => void }) {
  const { config, loading, error, season, setSeason, status } = useAdmin();
  const current = SECTIONS.find((s) => s.id === (section || "")) ? section || "" : "";

  return (
    <div className="min-h-screen bg-canvas">
      <header className="bg-navy-900 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="size-8 rounded-md" />
            <div>
              <p className="text-sm font-bold">Bandhavya Trophy · Admin</p>
              <p className="text-xs text-navy-100">{status?.backend === "demo" ? "Demo data — not connected to Supabase" : "Live data"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {config && config.seasons.length > 0 && (
              <label className="flex items-center gap-2 text-sm">
                <span className="text-navy-100">Season</span>
                <select
                  value={season}
                  onChange={(e) => setSeason(Number(e.target.value))}
                  className="rounded-md border border-white/20 bg-navy-800 px-2 py-1.5 text-sm text-white"
                >
                  {config.seasons.map((s) => <option key={s.year} value={s.year}>{s.year}{s.is_current ? " (current)" : ""}</option>)}
                </select>
              </label>
            )}
            <a href={href("")} target="_blank" rel="noopener noreferrer" className="hidden items-center gap-1 rounded-md px-2 py-1.5 text-sm text-navy-100 hover:bg-white/10 sm:inline-flex">
              View site <ExternalLink className="size-3.5" />
            </a>
            <button onClick={onSignOut} className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-navy-100 hover:bg-white/10">
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        </div>
        <nav className="mx-auto max-w-6xl px-2 sm:px-4" aria-label="Admin sections">
          <ul className="no-scrollbar flex gap-1 overflow-x-auto pb-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={href(s.id ? `admin/${s.id}` : "admin")}
                  aria-current={current === s.id ? "page" : undefined}
                  className={cx("block whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium", current === s.id ? "bg-white text-navy-900" : "text-navy-100 hover:bg-white/10")}
                >
                  {s.label}
                  {s.id === "players" && status && status.counts.paid > 0 && (
                    <span className="ml-1.5 rounded-full bg-gold-500 px-1.5 text-xs font-bold text-navy-950">{status.counts.paid}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      {config && season !== config.currentSeason && (
        <div className="bg-gold-50 text-center text-sm text-gold-700 py-2">You are editing the {season} season, which is not the current season.</div>
      )}
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {loading && !config ? <Spinner /> : error && !config ? <Alert>{error}</Alert> : (
          <>
            {current === "" && <Overview />}
            {current === "players" && <PlayersAdmin />}
            {current === "matches" && <MatchesAdmin />}
            {current === "teams" && <TeamsAdmin />}
            {current === "owners" && <OwnersAdmin />}
            {current === "settings" && <SettingsAdmin />}
          </>
        )}
      </main>
    </div>
  );
}

export default function AdminApp({ section }: { section?: string }) {
  const [signedIn, setSignedIn] = useState(() => Boolean(adminSession.get()));
  const signOut = useCallback(() => { adminSession.clear(); setSignedIn(false); }, []);
  if (!signedIn) return <Login onDone={() => setSignedIn(true)} />;
  return (
    <AdminDataProvider onSignedOut={signOut}>
      <Shell section={section || ""} onSignOut={signOut} />
    </AdminDataProvider>
  );
}
